import Link from 'next/link';
import { LoginForm } from '@/components/LoginForm';
export const metadata = { title: 'Вход' };
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <main className="authPage"><div className="authAside"><p className="eyebrow">Личный кабинет</p><h1>С возвращением<br /><i>домой</i></h1><p>Ваши заказы, проекты и избранные решения всегда под рукой.</p></div><div className="authCard"><h2>Вход</h2><p>Введите данные аккаунта.</p><LoginForm next={next} /><span className="authSwitch">Нет аккаунта? <Link href="/register">Зарегистрироваться</Link></span></div></main>;
}
