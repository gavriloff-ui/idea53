import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
export const metadata: Metadata = { title: { default: 'ИДЕЯ — модульная мебель', template: '%s — ИДЕЯ' }, description: 'Проектируйте и заказывайте модульную мебель для дома.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="ru"><body><Header />{children}<Footer /></body></html>; }
