'use client';

import { useActionState } from 'react';
import { loginAction } from '../actions';

export default function AdminLoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, undefined);

  return (
    <main className="flex justify-center px-4">
      <form
        action={formAction}
        className="w-full max-w-sm bg-white rounded-xl shadow-lg p-8 space-y-5"
      >
        <h1 className="text-2xl font-bold text-pccs-primary text-center">Panel de pagos</h1>
        <p className="text-sm text-gray-500 text-center">Acceso restringido</p>

        <label className="block">
          <span className="text-sm font-medium text-gray-700">Usuario</span>
          <input
            name="user"
            autoComplete="username"
            required
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-gray-700">Contraseña</span>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
          />
        </label>

        {state?.error && <p className="text-sm text-red-600">{state.error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-pccs-primary py-2.5 font-semibold text-white disabled:opacity-60"
        >
          {pending ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}
