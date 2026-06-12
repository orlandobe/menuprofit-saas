'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function signUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      const slug = restaurantName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      await supabase.from('restaurants').insert({ name: restaurantName, slug, owner_id: data.user.id });
    }

    setMessage('Account creato. Se hai attivato la conferma email in Supabase, controlla la posta. Altrimenti puoi accedere subito.');
    setLoading(false);
    setTimeout(() => router.push('/login'), 1200);
  }

  return (
    <main className="container hero">
      <form onSubmit={signUp} className="card" style={{ maxWidth: 520, margin: '0 auto', width: '100%' }}>
        <h1>Crea account</h1>
        <div className="grid">
          <div><label>Nome locale</label><input value={restaurantName} onChange={e => setRestaurantName(e.target.value)} placeholder="Trattoria Da Mario" required /></div>
          <div><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
          <div><label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={8} required /></div>
          {error && <p className="error">{error}</p>}
          {message && <p className="success">{message}</p>}
          <button disabled={loading}>{loading ? 'Creazione...' : 'Crea account'}</button>
          <p className="small">Hai già account? <Link href="/login">Accedi</Link></p>
        </div>
      </form>
    </main>
  );
}
