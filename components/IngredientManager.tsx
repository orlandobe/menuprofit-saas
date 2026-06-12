'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type Ingredient = {
  id: string;
  restaurant_id: string;
  name: string;
  unit: string;
  cost_per_unit: number;
  supplier: string | null;
  allergens: string[] | null;
};

export default function IngredientManager({ restaurantId }: { restaurantId: string }) {
  const supabase = createClient();
  const [items, setItems] = useState<Ingredient[]>([]);
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('kg');
  const [cost, setCost] = useState('');
  const [supplier, setSupplier] = useState('');
  const [allergens, setAllergens] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    const { data } = await supabase.from('ingredients').select('*').eq('restaurant_id', restaurantId).order('name');
    setItems((data ?? []) as Ingredient[]);
  }

  useEffect(() => { load(); }, []);

  async function addIngredient(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const parsedAllergens = allergens.split(',').map(x => x.trim()).filter(Boolean);
    const { error } = await supabase.from('ingredients').insert({
      restaurant_id: restaurantId,
      name,
      unit,
      cost_per_unit: Number(cost),
      supplier: supplier || null,
      allergens: parsedAllergens
    });
    if (error) return setMessage(error.message);
    setName(''); setCost(''); setSupplier(''); setAllergens('');
    await load();
  }

  return (
    <div className="grid grid-2">
      <form onSubmit={addIngredient} className="card grid">
        <h2>Nuovo ingrediente</h2>
        <div><label>Nome</label><input value={name} onChange={e => setName(e.target.value)} required /></div>
        <div className="grid grid-2">
          <div><label>Unità</label><select value={unit} onChange={e => setUnit(e.target.value)}><option>kg</option><option>g</option><option>l</option><option>ml</option><option>pezzo</option></select></div>
          <div><label>Costo per unità</label><input type="number" step="0.01" value={cost} onChange={e => setCost(e.target.value)} required /></div>
        </div>
        <div><label>Fornitore</label><input value={supplier} onChange={e => setSupplier(e.target.value)} /></div>
        <div><label>Allergeni separati da virgola</label><input value={allergens} onChange={e => setAllergens(e.target.value)} placeholder="glutine, latte, uova" /></div>
        {message && <p className="error">{message}</p>}
        <button>Salva ingrediente</button>
      </form>
      <section className="card">
        <h2>Ingredienti</h2>
        <table className="table"><thead><tr><th>Nome</th><th>Costo</th><th>Allergeni</th></tr></thead><tbody>
          {items.map(item => <tr key={item.id}><td>{item.name}<br/><span className="small">{item.supplier}</span></td><td>€ {Number(item.cost_per_unit).toFixed(2)} / {item.unit}</td><td>{item.allergens?.join(', ')}</td></tr>)}
        </tbody></table>
      </section>
    </div>
  );
}
