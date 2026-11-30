'use client';
import { useActionState } from 'react';
import { loginAction, type AuthState } from '@/app/auth-actions';
export function LoginForm({ next }: { next?: string }) { const [state, action, pending] = useActionState<AuthState, FormData>(loginAction, {}); return <form action={action} className="authForm"><input type="hidden" name="next" value={next ?? ''} /><label>E-mail<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label><label>Пароль<input name="password" type="password" autoComplete="current-password" required placeholder="••••••••" /></label>{state.error && <p className="formError">{state.error}</p>}<button className="button buttonDark wide" disabled={pending}>{pending ? 'Входим…' : 'Войти'}</button></form>; }
