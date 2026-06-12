import AppNav from '@/components/AppNav';
import DishManager from '@/components/DishManager';
import { createClient } from '@/lib/supabase/server';

export default async function DishesPage() {
  const supabase = await createClient();
  const { data: restaurants } = await supabase.from('restaurants').select('id,name').limit(1);
  const restaurant = restaurants?.[0];

  return (
    <>
      <AppNav />
      <main className="container grid">
        <section className="card"><h1>Piatti e food cost</h1><p className="small">Collega ogni piatto agli ingredienti globali.</p></section>
        {restaurant ? <DishManager restaurantId={restaurant.id} /> : <div className="card">Nessun locale trovato.</div>}
      </main>
    </>
  );
}
