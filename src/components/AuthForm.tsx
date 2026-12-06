'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import AuthFrame from './AuthFrame';
import { googleLogin, login, register, type FormState } from '@/app/actions';

export default function AuthForm({ kind, google, canRegister }: { kind: 'login' | 'register'; google: boolean; canRegister: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(kind === 'login' ? login : register, undefined);
  const isLogin = kind === 'login';

  return (
    <AuthFrame>
      <h1>{isLogin ? 'Masuk' : 'Buat akun'}</h1>
      {google ? (
        <>
          <form action={googleLogin}>
            <button type="submit" className="btn lg gbtn">
              <svg className="glogo" width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
                <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-2.9-.8-4.7s.3-3.3.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
                <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
              </svg>
              Lanjut dengan Google
            </button>
          </form>
          <div className="divider">atau pakai email</div>
        </>
      ) : null}
      <form action={action}>
        {!isLogin ? (
          <div className="fld">
            <label htmlFor="a-name">Nama</label>
            <input id="a-name" name="name" type="text" autoComplete="name" required maxLength={80} />
          </div>
        ) : null}
        <div className="fld">
          <label htmlFor="a-email">Email</label>
          <input id="a-email" name="email" type="email" autoComplete="email" required maxLength={120} />
        </div>
        <div className="fld">
          <label htmlFor="a-pass">Password</label>
          <input id="a-pass" name="password" type="password" autoComplete={isLogin ? 'current-password' : 'new-password'} required minLength={isLogin ? undefined : 8} maxLength={72} />
          {!isLogin ? <p className="note">Minimal 8 karakter.</p> : <p className="note"><Link href="/lupa">Lupa password?</Link></p>}
        </div>
        {state?.error ? <p className="err" role="alert">{state.error}</p> : null}
        {!isLogin ? <p className="note">Dengan mendaftar, kamu setuju dengan <Link href="/syarat">Syarat</Link> dan <Link href="/privasi">Kebijakan Privasi</Link>.</p> : null}
        <button type="submit" className="btn primary lg" disabled={pending}>
          {pending ? 'Memproses...' : isLogin ? 'Masuk' : 'Daftar'}
        </button>
      </form>
      <p className="note">
        {isLogin ? (
          canRegister ? (
            <>Belum punya akun? <Link href="/daftar">Daftar</Link></>
          ) : null
        ) : (
          <>Sudah punya akun? <Link href="/masuk">Masuk</Link></>
        )}
      </p>
    </AuthFrame>
  );
}
