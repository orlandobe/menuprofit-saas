import AppNav from '@/components/AppNav';
import IngredientManager from '@/components/IngredientManager';
import { createClient } from '@/lib/supabase/server';

export default async function IngredientsPage() {
  const supabase = await createClient();
  const { data: restaurants } = await supabase.from('restaurants').select('id,name').limit(1);
  const restaurant = restaurants?.[0];

  return (
    <>
      <AppNav />
      <main className="container grid">
        <section className="card"><h1>Ingredienti</h1><p className="small">Qui aggiorni i prezzi una volta sola e tutti i food cost si aggiornano.</p></section>
        {restaurant ? <IngredientManager restaurantId={restaurant.id} /> : <div className="card">Nessun locale trovato.</div>}
      </main>
    </>
  );
}
