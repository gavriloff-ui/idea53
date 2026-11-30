import Link from 'next/link';
import { RegisterForm } from '@/components/RegisterForm';
export const metadata = { title: 'Регистрация' };
export default function RegisterPage() {
  return <main className="authPage"><div className="authAside"><p className="eyebrow">Личный кабинет</p><h1>Начните<br /><i>проектировать</i></h1><p>Сохраняйте конфигурации и следите за заказами в одном месте.</p></div><div className="authCard"><h2>Регистрация</h2><p>Создайте аккаунт покупателя.</p><RegisterForm /><span className="authSwitch">Уже с нами? <Link href="/login">Войти</Link></span></div></main>;
}
