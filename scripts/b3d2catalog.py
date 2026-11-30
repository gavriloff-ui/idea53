#!/usr/bin/env python3
"""
b3d2catalog.py — конвертер файлов «Базис-Мебельщик» (.b3d) в каталог для 3D-конструктора.

Использование:
    python3 b3d2catalog.py  <папка_с_b3d>  [-o catalog.json] [--meta catalog_meta.csv] [--embed constructor.html]

Что делает:
  * читает каждый .b3d (контейнер BZ85 + zlib), достаёт дерево модели;
  * собирает детали корпуса (боковины, дно/верх, полки, задняя стенка, царги) —
    контур, толщина, положение и поворот — и ножки;
  * пишет catalog.json (геометрия в мм, ось Y вверх, задняя стенка при z=0);
  * если задан --embed, вставляет каталог прямо в HTML конструктора
    (между маркерами /*CATALOG_START*/ и /*CATALOG_END*/).

Названия, категории и цены берутся из CSV (--meta), колонки:
    article;name;cat;series;price
Если файла нет — пишется шаблон catalog_meta.csv, который можно заполнить.
"""
import argparse, csv, glob, json, math, os, re, struct, sys, zlib

# ───────────────────────── контейнер и поток записей ─────────────────────────

def load_main_block(path):
    """Самый большой zlib-блок файла — это дерево модели."""
    d = open(path, 'rb').read()
    if d[:4] != b'BZ85':
        raise ValueError('не похоже на файл Базиса (нет сигнатуры BZ85)')
    best, pos = None, 0
    for m in re.finditer(rb'\x78[\x01\x5e\x9c\xda]', d):
        if m.start() < pos:
            continue
        try:
            do = zlib.decompressobj()
            o = do.decompress(d[m.start():])
            used = len(d) - m.start() - len(do.unused_data)
        except Exception:
            continue
        if len(o) > 1000:
            pos = m.start() + used
            if best is None or len(o) > len(best):
                best = o
    if best is None:
        raise ValueError('не найден блок с данными модели')
    return best


def parse_runs(a):
    """Цепочки записей «ключ(u64) тип(u8) значение». Имена ключей в файле
    условные, поэтому роли полей определяются по порядку внутри записи."""
    n = struct.unpack_from('<I', a, 0)[0]
    q = 8
    for _ in range(n - 1):
        q += 4 + struct.unpack_from('<I', a, q)[0]
    nk = n - 1
    q += 9

    def ent(p):
        if p + 9 > len(a):
            return None
        k = struct.unpack_from('<Q', a, p)[0]
        if k >= nk:
            return None
        t = a[p + 8]
        e = p + 9
        try:
            if t == 3:
                v = a[e]; e += 1
            elif t == 4:
                v = struct.unpack_from('<i', a, e)[0]; e += 4
            elif t == 5:
                v = struct.unpack_from('<d', a, e)[0]; e += 8
            elif t == 7:
                l = struct.unpack_from('<I', a, e)[0]
                if l > 20000:
                    return None
                v = a[e + 4:e + 4 + l]; e += 4 + l
            elif t == 6:
                l = struct.unpack_from('<I', a, e)[0]
                if l > 5000:
                    return None
                v = a[e + 4:e + 4 + 2 * l].decode('utf-16le'); e += 4 + 2 * l
            else:
                return None
        except Exception:
            return None
        return t, v, e

    i, runs, cur = q, [], []
    while i < len(a):
        r = ent(i)
        if r:
            cur.append((i, r[0], r[1])); i = r[2]
        else:
            if cur:
                runs.append(cur)
            cur = []; i += 1
    return runs


def scene_nodes(runs):
    """Узлы дерева: Undo-код (тип), имя, transform (x,y,z + кватернион x,y,z,w), материал+контур."""
    nodes, cur = [], None
    for r in runs:
        # узел: (u32 Undo)(строка имя)... — первые две записи: число и строка
        if len(r) >= 2 and r[0][1] == 4 and r[1][1] == 6 and r[0][2] in (1001, 1002, 1005, 3001, 4001, 4002, 6000, 8001, 9000):
            cur = {'pos': r[0][0], 'undo': r[0][2], 'name': r[1][2], 'tf': None, 'mat': None}
            nodes.append(cur)
            continue
        if cur is None:
            continue
        dv = [x[2] for x in r if x[1] == 5]
        if len(r) == 7 and len(dv) == 7 and cur['tf'] is None:
            cur['tf'] = dv
        elif (cur['mat'] is None and cur['undo'] in (4001, 4002) and r[0][1] == 6 and len(r) >= 3
              and r[1][1] == 5 and any(x[1] == 7 and len(x[2]) >= 4 for x in r)):
            blob = [x[2] for x in r if x[1] == 7][0]
            cur['mat'] = {'name': r[0][2], 't': r[1][2], 'blob': blob}
    return nodes

# ───────────────────────────── контуры деталей ───────────────────────────────

def parse_contour(blob):
    """0x10 — отрезок(x1,y1,x2,y2), 0x11 — окружность(cx,cy,r), 0x12 — дуга. None если формат не распознан."""
    cnt = struct.unpack_from('<I', blob, 0)[0]
    body = blob[4:]
    i, items = 0, []
    for _ in range(cnt):
        if i >= len(body):
            return None
        f = body[i]
        if f == 0x10 and i + 33 <= len(body):
            items.append(('L',) + struct.unpack_from('<4d', body, i + 1)); i += 33
        elif f == 0x11 and i + 25 <= len(body):
            items.append(('C',) + struct.unpack_from('<3d', body, i + 1)); i += 25
        elif f == 0x12 and i + 50 <= len(body):
            items.append(('A',) + struct.unpack_from('<6d', body, i + 1)); i += 50
        else:
            return None
    return items if i == len(body) else None


def arc_points(x1, y1, x2, y2, cx, cy, steps=10):
    r = math.hypot(x1 - cx, y1 - cy)
    a1 = math.atan2(y1 - cy, x1 - cx)
    a2 = math.atan2(y2 - cy, x2 - cx)
    d = (a2 - a1) % (2 * math.pi)
    if d > math.pi:
        d -= 2 * math.pi                       # берём меньшую дугу
    return [(cx + r * math.cos(a1 + d * k / steps), cy + r * math.sin(a1 + d * k / steps))
            for k in range(1, steps + 1)]


def to_loops(items, eps=0.05):
    """Склеивает отрезки/дуги в замкнутые контуры. Возвращает (outer, [holes])."""
    segs = []                                   # каждый сегмент — список точек от начала к концу
    holes = []
    for it in items:
        if it[0] == 'L':
            segs.append([(it[1], it[2]), (it[3], it[4])])
        elif it[0] == 'A':
            segs.append([(it[1], it[2])] + arc_points(*it[1:7]))
        else:
            cx, cy, r = it[1:4]
            holes.append([(cx + r * math.cos(2 * math.pi * k / 14), cy + r * math.sin(2 * math.pi * k / 14)) for k in range(14)])
    used = [False] * len(segs)
    loops = []
    close = lambda p, q: abs(p[0] - q[0]) < eps and abs(p[1] - q[1]) < eps
    for i in range(len(segs)):
        if used[i]:
            continue
        used[i] = True
        pts = list(segs[i])
        while True:
            if len(pts) > 2 and close(pts[-1], pts[0]):
                pts.pop(); break
            nxt = None
            for j in range(len(segs)):
                if used[j]:
                    continue
                s = segs[j]
                if close(s[0], pts[-1]):
                    nxt = (j, s[1:]); break
                if close(s[-1], pts[-1]):
                    nxt = (j, list(reversed(s))[1:]); break
            if not nxt:
                break
            used[nxt[0]] = True
            pts.extend(nxt[1])
        if len(pts) >= 3:
            loops.append(pts)
    area = lambda p: abs(sum(p[k][0] * p[(k + 1) % len(p)][1] - p[(k + 1) % len(p)][0] * p[k][1] for k in range(len(p)))) / 2
    if not loops:
        return None, holes
    loops.sort(key=area, reverse=True)
    return loops[0], loops[1:] + holes

# ───────────────────────────── геометрия сцены ───────────────────────────────

def qmul(a, b):
    ax, ay, az, aw = a; bx, by, bz, bw = b
    return (aw * bx + ax * bw + ay * bz - az * by,
            aw * by - ax * bz + ay * bw + az * bx,
            aw * bz + ax * by - ay * bx + az * bw,
            aw * bw - ax * bx - ay * by - az * bz)


def qrot(q, v):
    x, y, z, w = q; vx, vy, vz = v
    cx, cy, cz = y * vz - z * vy, z * vx - x * vz, x * vy - y * vx
    dx, dy, dz = y * cz - z * cy, z * cx - x * cz, x * cy - y * cx
    return (vx + 2 * (w * cx + dx), vy + 2 * (w * cy + dy), vz + 2 * (w * cz + dz))


def compose(chain):
    """chain — список (pos, quat) от внешнего к внутреннему. Возвращает (pos, quat) в мировых координатах."""
    P, Q = (0.0, 0.0, 0.0), (0.0, 0.0, 0.0, 1.0)
    for p, q in chain:
        r = qrot(Q, p)
        P = (P[0] + r[0], P[1] + r[1], P[2] + r[2])
        Q = qmul(Q, q)
    return P, Q


SKIP = ('Вертикальная', 'Уголок', 'уголок')       # алюминиевые профили царги — мелкие, не рисуем
LEG_H = 100.0


def extract(path):
    nodes = scene_nodes(parse_runs(load_main_block(path)))
    root = parent = prev = None
    parts, legs, legs2, warn = [], [], [], []
    in_kit, kits = False, 0
    for n in nodes:
        u, nm = n['undo'], n['name']
        if u == 1002 and nm != 'Модель':
            break                                # дальше слои «Фасад»/«Слой» — двери и копии, в миниатюре их нет
        if u == 1005 and nm == 'Корпус':
            if root is not None:
                break                            # в файле хранятся копии модели (история) — берём только первую
            root, parent, prev = n, None, n; continue
        if u == 4001:
            parent, prev = n, n; continue
        if u == 1005 and not nm.startswith('Царга'):
            parent = None
        if u == 1005 and nm.startswith('Комплект ножек'):
            kits += 1
            in_kit = (kits == 1)
        elif u != 3001:
            in_kit = False
        if u == 1005 and nm.startswith('Опора мебельная') and n['tf']:
            legs.append((n['tf'][0], n['tf'][2]))
        if u == 3001 and in_kit and nm.startswith(('Ножка', 'Опора')) and n['tf']:
            legs2.append((n['tf'][0], n['tf'][2] - 115))
        if u == 4002 and n['mat'] and n['tf'] and not nm.startswith(SKIP):
            items = parse_contour(n['mat']['blob'])
            outer, holes = to_loops(items) if items else (None, [])
            if outer is None:
                warn.append('деталь «%s»: контур не распознан' % nm[:40])
            else:
                att = None
                if parent is not None:
                    if parent['name'].startswith('Царга'):
                        att = parent if nm.startswith('Царга') else None
                    elif prev is parent:
                        att = parent
                chain = [(x['tf'][:3], tuple(x['tf'][3:])) for x in (root, att, n) if x is not None and x['tf']]
                P, Q = compose(chain)
                t = n['mat']['t']
                role = 'carcass' if t >= 10 else ('back' if t >= 2 else 'rail')
                parts.append({'name': re.sub(r'[A-Z0-9]{6,}$', '', nm).strip(), 'role': role, 't': round(t, 2),
                              'pos': [round(v, 2) for v in P], 'quat': [round(v, 5) for v in Q],
                              'outer': [[round(x, 2), round(y, 2)] for x, y in outer],
                              'holes': [[[round(x, 2), round(y, 2)] for x, y in h] for h in holes]})
        prev = n
    uniq = []
    for l in (legs2 or legs):
        if not any(abs(l[0] - m[0]) < 1 and abs(l[1] - m[1]) < 1 for m in uniq):
            uniq.append(l)
    return parts, [[round(x, 1), round(z, 1)] for x, z in uniq], warn


def world_bbox(part):
    P, Q = part['pos'], tuple(part['quat'])
    pts = [qrot(Q, (x, y, z)) for x, y in part['outer'] for z in (0, part['t'])]
    return [[min(p[i] for p in pts) + P[i] for i in range(3)], [max(p[i] for p in pts) + P[i] for i in range(3)]]


def build_module(path, meta):
    art = re.search(r'(?<!\d)(\d{3}-\d{4})(?!\d)', os.path.basename(path))
    art = art.group(1) if art else os.path.splitext(os.path.basename(path))[0]
    parts, legs, warn = extract(path)
    car = [p for p in parts if p['role'] == 'carcass'] or parts
    if not car:
        raise ValueError('не найдено ни одной детали')
    bb = [world_bbox(p) for p in car]
    mn = [min(b[0][i] for b in bb) for i in range(3)]
    mx = [max(b[1][i] for b in bb) for i in range(3)]
    for p in parts:                                 # сдвиг: передняя левая точка корпуса -> (0,0,0)
        p['pos'] = [round(p['pos'][i] - mn[i], 2) for i in range(3)]
    legs = [[round(x - mn[0], 1), round(z - mn[2], 1)] for x, z in legs
            if mn[0] - 5 <= x <= mx[0] + 5 and mn[2] - 150 <= z <= mx[2] + 5]
    bw, bh, bd = mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]
    w, h, d = int(round(bw / 10.0) * 10), int(round(bh)), int(round(bd))     # 599 -> 600 (в файлах зазор 1 мм)
    m = meta.get(art, {})
    leg_h = LEG_H if legs else 0
    if h >= 1000:
        cat, nm = 'tall', 'Пенал %dмм (h%d)' % (w, h)
    elif legs:
        cat, nm = 'base', 'Нижний %dмм' % w
    else:
        cat, nm = 'wall', 'Верхний %dмм' % w
    name = m.get('name') or '%s · %s' % (nm, art)
    return {'id': 'b3d-' + art, 'article': art, 'cat': m.get('cat') or cat, 'series': m.get('series') or 'Каркас 16 мм',
            'name': name, 'w': w, 'h': h + int(leg_h), 'd': d, 'bodyH': h, 'legH': int(leg_h), 'bw': round(bw, 1), 'bd': round(bd, 1),
            'price': int(float(m.get('price') or 0)), 'legs': legs, 'parts': parts}, warn

# ──────────────────────────────────── main ───────────────────────────────────

def read_meta(path):
    meta = {}
    if path and os.path.exists(path):
        with open(path, encoding='utf-8-sig', newline='') as f:
            for row in csv.DictReader(f, delimiter=';'):
                if row.get('article'):
                    meta[row['article'].strip()] = {k: (v or '').strip() for k, v in row.items()}
    return meta


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('folder')
    ap.add_argument('-o', '--out', default='catalog.json')
    ap.add_argument('--meta', default='catalog_meta.csv')
    ap.add_argument('--embed', help='HTML конструктора: вставить каталог между /*CATALOG_START*/ и /*CATALOG_END*/')
    a = ap.parse_args()
    meta = read_meta(a.meta)
    files = sorted(glob.glob(os.path.join(a.folder, '**', '*.b3d'), recursive=True))
    mods, bad = [], []
    for f in files:
        try:
            m, warn = build_module(f, meta)
            mods.append(m)
            print('OK  %-10s %4dx%4dx%3d  деталей %2d, ножек %d' % (m['article'], m['w'], m['h'], m['d'], len(m['parts']), len(m['legs'])))
            for w in warn:
                print('      ! ' + w)
        except Exception as e:
            bad.append((f, e)); print('ERR %s: %s' % (os.path.basename(f), e))
    json.dump(mods, open(a.out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('\nкаталог: %s (%d модулей, %d КБ)' % (a.out, len(mods), os.path.getsize(a.out) // 1024))
    if not os.path.exists(a.meta):
        with open(a.meta, 'w', encoding='utf-8-sig', newline='') as f:
            wr = csv.writer(f, delimiter=';')
            wr.writerow(['article', 'name', 'cat', 'series', 'price'])
            for m in mods:
                wr.writerow([m['article'], m['name'], m['cat'], m['series'], m['price']])
        print('создан шаблон %s — впишите названия и цены, запустите скрипт ещё раз' % a.meta)
    if a.embed:
        h = open(a.embed, encoding='utf-8').read()
        blk = '/*CATALOG_START*/\nconst REAL_MODULES = ' + json.dumps(mods, ensure_ascii=False, separators=(',', ':')) + ';\n/*CATALOG_END*/'
        new, k = re.subn(r'/\*CATALOG_START\*/.*?/\*CATALOG_END\*/', lambda _: blk, h, flags=re.S)
        if not k:
            sys.exit('в %s нет маркеров /*CATALOG_START*/ … /*CATALOG_END*/' % a.embed)
        open(a.embed, 'w', encoding='utf-8').write(new)
        print('каталог вставлен в', a.embed)


if __name__ == '__main__':
    main()
