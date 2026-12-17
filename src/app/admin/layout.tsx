import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Administración | PCCS',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-gray-50 py-10">{children}</div>;
}
