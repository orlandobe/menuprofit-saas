import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';

export default async function PublicMenuPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: restaurant } = await supabase.from('restaurants').select('id,name,currency').eq('slug', slug).single();
  if (!restaurant) notFound();

  const { data: dishes } = await supabase.from('dishes').select('id,name,category,price,description_it,description_en').eq('restaurant_id', restaurant.id).order('category').order('name');

  const grouped = (dishes ?? []).reduce<Record<string, any[]>>((acc, dish: any) => {
    const key = dish.category || 'Menu';
    acc[key] = acc[key] || [];
    acc[key].push(dish);
    return acc;
  }, {});

  return (
    <main className="container">
      <section className="card">
        <span className="badge">Menu digitale</span>
        <h1>{restaurant.name}</h1>
        <p className="small">Prezzi e disponibilità possono variare. Chiedi sempre al personale per allergeni e contaminazioni.</p>
      </section>
      <div style={{ height: 18 }} />
      <section className="grid">
        {Object.entries(grouped).map(([category, items]) => (
          <div key={category} className="card">
            <h2>{category}</h2>
            <div className="grid">
              {items.map((dish: any) => <div key={dish.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 20, borderBottom: '1px solid var(--line)', paddingBottom: 12 }}>
                <div><strong>{dish.name}</strong><p className="small">{dish.description_it || dish.description_en || ''}</p></div>
                <strong>€ {Number(dish.price).toFixed(2)}</strong>
              </div>)}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
