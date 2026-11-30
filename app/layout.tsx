import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartProvider } from '@/components/CartProvider';
import { getSessionUser } from '@/lib/auth';
export const metadata: Metadata = { title: { default: 'ИДЕЯ — модульная мебель', template: '%s — ИДЕЯ' }, description: 'Проектируйте и заказывайте модульную мебель для дома.' };
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getSessionUser();
  return <html lang="ru"><body><CartProvider><Header user={user ? { name: user.name, email: user.email, role: user.role } : null} />{children}<Footer /></CartProvider></body></html>;
}
