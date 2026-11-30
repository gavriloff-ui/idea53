'use client';
import { useEffect, useState } from 'react';
import { configPrice, type ConfigPayload } from '@/lib/pricing';
import { useCart } from './CartProvider';
type Toast = { text: string; href: string; label: string };
export function ConstructorFrame() {
  const { add } = useCart();
  const [toast, setToast] = useState<Toast | null>(null);
  const show = (toast: Toast) => { setToast(toast); setTimeout(() => setToast(null), 4200); };
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: string; payload?: ConfigPayload & { name?: string; items?: unknown[] } };
      if (data?.type === 'IDEA_CONFIG_CART' && data.payload?.modules?.length) {
        const payload = data.payload;
        const price = configPrice(payload.modules);
        add({ kind: 'config', slug: `config-${Date.now()}`, name: `Конфигурация ${payload.room.w}×${payload.room.d}`, price, image: '/images/banners/hero-4.jpg', config: payload });
        show({ text: 'Конфигурация добавлена в корзину', href: '/cart', label: 'Перейти в корзину →' });
        return;
      }
      if (data?.type === 'IDEA_PROJECT_SAVE' && Array.isArray(data.payload?.items)) {
        const payload = data.payload;
        fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: payload.name || 'Моя конфигурация', room: payload.room, items: payload.items, createdAt: new Date().toISOString() }) })
          .then(response => {
            if (response.status === 401) show({ text: 'Войдите, чтобы сохранить проект', href: '/login?next=/constructor', label: 'Войти →' });
            else if (response.ok) show({ text: 'Проект сохранён в кабинете', href: '/account', label: 'Открыть кабинет →' });
            else show({ text: 'Не удалось сохранить проект', href: '/account', label: 'Кабинет →' });
          })
          .catch(() => show({ text: 'Не удалось сохранить проект', href: '/account', label: 'Кабинет →' }));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [add]);
  return <div className="constructorWrap"><iframe className="plannerFrame" src="/planner/index.html?embed=1" title="Конструктор мебели ИДЕЯ" />{toast && <div className="constructorToast">{toast.text} <a href={toast.href}>{toast.label}</a></div>}</div>;
}
