import AppNav from '@/components/AppNav';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: restaurants } = await supabase.from('restaurants').select('*').limit(1);
  const restaurant = restaurants?.[0];

  if (!restaurant) {
    return <><AppNav /><main className="container"><div className="card"><h1>Nessun locale trovato</h1><p>Crea un locale dalla registrazione o inseriscilo nel database.</p></div></main></>;
  }

  const [{ count: ingredientCount }, { count: dishCount }, { data: dishes }] = await Promise.all([
    supabase.from('ingredients').select('id', { count: 'exact', head: true }).eq('restaurant_id', restaurant.id),
    supabase.from('dishes').select('id', { count: 'exact', head: true }).eq('restaurant_id', restaurant.id),
    supabase.from('dishes').select('*').eq('restaurant_id', restaurant.id).order('monthly_sales_estimate', { ascending: false }).limit(5)
  ]);

  return (
    <>
      <AppNav />
      <main className="container grid">
        <section className="card">
          <h1>{restaurant.name}</h1>
          <p className="small">Menu pubblico: <Link href={`/menu/${restaurant.slug}`}>/menu/{restaurant.slug}</Link></p>
        </section>
        <section className="grid grid-3">
          <div className="card"><p className="small">Ingredienti</p><p className="kpi">{ingredientCount ?? 0}</p></div>
          <div className="card"><p className="small">Piatti</p><p className="kpi">{dishCount ?? 0}</p></div>
          <div className="card"><p className="small">Stato</p><p className="kpi">MVP</p></div>
        </section>
        <section className="card">
          <h2>Piatti principali</h2>
          <table className="table"><thead><tr><th>Piatto</th><th>Prezzo</th><th>Vendite stimate/mese</th></tr></thead><tbody>
            {(dishes ?? []).map((dish: any) => <tr key={dish.id}><td>{dish.name}</td><td>€ {Number(dish.price).toFixed(2)}</td><td>{dish.monthly_sales_estimate}</td></tr>)}
          </tbody></table>
        </section>
      </main>
    </>
  );
}
