'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push('/dashboard');
    router.refresh();
  }

  return (
    <main className="container hero">
      <form onSubmit={signIn} className="card" style={{ maxWidth: 460, margin: '0 auto', width: '100%' }}>
        <h1>Accedi</h1>
        <p className="small">Login reale tramite Supabase Auth.</p>
        <div className="grid">
          <div><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
          <div><label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></div>
          {error && <p className="error">{error}</p>}
          <button disabled={loading}>{loading ? 'Accesso...' : 'Accedi'}</button>
          <p className="small">Non hai account? <Link href="/signup">Registrati</Link></p>
        </div>
      </form>
    </main>
  );
}
