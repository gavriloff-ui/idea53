'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Banner } from '@/data/catalog';
export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  useEffect(() => { if (banners.length < 2) return; const timer = setInterval(() => setIndex(i => (i + 1) % banners.length), 5000); return () => clearInterval(timer); }, [banners.length]);
  const active = banners[index] || banners[0];
  if (!active) return null;
  const [line1, line2] = active.title.split('|');
  return <section className="hero"><Image key={active.image} src={active.image} alt={active.title} fill priority sizes="100vw" /><div className="heroShade" /><div className="heroContent"><p className="eyebrow">ИДЕЯ · модульная мебель</p><h1>{line1}{line2 && <><br /><i>{line2}</i></>}</h1><p>{active.subtitle}</p><div className="heroButtons"><Link className="button buttonLight" href="/catalog">Смотреть каталог</Link><Link className="button buttonOutline" href="/constructor">Открыть конструктор →</Link></div></div><div className="heroDots">{banners.map((b, i) => <button aria-label={`Баннер ${i + 1}`} className={i === index ? 'active' : ''} key={b.image} onClick={() => setIndex(i)} />)}</div><div className="heroNote">{String(index + 1).padStart(2, '0')} / {String(banners.length).padStart(2, '0')}</div></section>;
}
