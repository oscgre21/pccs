'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  ADMIN_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  checkCredentials,
  createSessionToken,
} from '@/lib/admin/session';

export async function loginAction(_prev: { error?: string } | undefined, formData: FormData) {
  const user = String(formData.get('user') ?? '');
  const password = String(formData.get('password') ?? '');

  if (!(await checkCredentials(user, password))) {
    // Small delay to slow down brute force attempts
    await new Promise((r) => setTimeout(r, 800));
    return { error: 'Usuario o contraseña incorrectos' };
  }

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/admin',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  redirect('/admin/pagos');
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, '', { path: '/admin', maxAge: 0 });
  redirect('/admin/login');
}
