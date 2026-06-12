import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect('/dashboard');

  return (
    <main className="container hero">
      <section className="card grid grid-2">
        <div>
          <span className="badge">MVP SaaS</span>
          <h1>MenuProfit AI</h1>
          <p className="small">Il gestionale semplice per sapere quanto guadagni da ogni piatto, creare il menu digitale e comunicare meglio ai clienti italiani e stranieri.</p>
          <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
            <Link className="button" href="/signup">Crea account</Link>
            <Link className="button button-secondary" href="/login">Accedi</Link>
          </div>
        </div>
        <div className="card" style={{ background: 'white' }}>
          <h3>Cosa include questa base</h3>
          <p>Login reale, database Supabase, RLS, ingredienti, piatti, menu pubblico, AI lato server e predisposizione Stripe.</p>
        </div>
      </section>
    </main>
  );
}
