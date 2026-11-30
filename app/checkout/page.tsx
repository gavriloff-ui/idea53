import { getSessionUser } from '@/lib/auth';
import { CheckoutForm } from '@/components/CheckoutForm';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Оформление заказа' };
export default async function CheckoutPage() { const user = await getSessionUser(); return <main className="cartPage"><div className="pageIntro smallIntro"><p className="eyebrow">Оформление</p><h1>Почти <i>готово</i></h1></div><CheckoutForm defaultName={user?.name || ''} defaultEmail={user?.email || ''} /></main>; }
