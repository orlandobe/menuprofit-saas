'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function AppNav() {
  const router = useRouter();
  const supabase = createClient();

  async function logout() {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <nav className="nav">
      <strong>MenuProfit AI</strong>
      <div className="nav-links">
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/ingredients">Ingredienti</Link>
        <Link href="/dishes">Piatti</Link>
        <button className="button-secondary" onClick={logout}>Esci</button>
      </div>
    </nav>
  );
}
