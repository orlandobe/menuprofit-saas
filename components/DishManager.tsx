'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

type Ingredient = { id: string; name: string; unit: string; cost_per_unit: number; allergens: string[] | null; };
type Dish = { id: string; name: string; category: string | null; price: number; monthly_sales_estimate: number; description_it: string | null; description_en: string | null; };

type RecipeLine = { ingredient_id: string; quantity_per_portion: string; };

export default function DishManager({ restaurantId }: { restaurantId: string }) {
  const supabase = createClient();
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Antipasti');
  const [price, setPrice] = useState('');
  const [sales, setSales] = useState('0');
  const [lines, setLines] = useState<RecipeLine[]>([{ ingredient_id: '', quantity_per_portion: '' }]);
  const [message, setMessage] = useState('');
  const [aiText, setAiText] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  async function load() {
    const [{ data: ingredientData }, { data: dishData }] = await Promise.all([
      supabase.from('ingredients').select('id,name,unit,cost_per_unit,allergens').eq('restaurant_id', restaurantId).order('name'),
      supabase.from('dishes').select('*').eq('restaurant_id', restaurantId).order('name')
    ]);
    setIngredients((ingredientData ?? []) as Ingredient[]);
    setDishes((dishData ?? []) as Dish[]);
  }

  useEffect(() => { load(); }, []);

  const foodCostPreview = useMemo(() => {
    return lines.reduce((total, line) => {
      const ing = ingredients.find(x => x.id === line.ingredient_id);
      if (!ing) return total;
      return total + Number(line.quantity_per_portion || 0) * Number(ing.cost_per_unit || 0);
    }, 0);
  }, [lines, ingredients]);

  async function addDish(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const { data: dish, error } = await supabase.from('dishes').insert({ restaurant_id: restaurantId, name, category, price: Number(price), monthly_sales_estimate: Number(sales) }).select('id').single();
    if (error || !dish) return setMessage(error?.message ?? 'Errore creazione piatto');

    const recipeRows = lines.filter(l => l.ingredient_id && Number(l.quantity_per_portion) > 0).map(l => ({ dish_id: dish.id, ingredient_id: l.ingredient_id, quantity_per_portion: Number(l.quantity_per_portion) }));
    if (recipeRows.length) await supabase.from('dish_ingredients').insert(recipeRows);

    setName(''); setPrice(''); setSales('0'); setLines([{ ingredient_id: '', quantity_per_portion: '' }]);
    await load();
  }

  async function describeDish() {
    setLoadingAi(true);
    setAiText('');
    const selectedIngredients = lines.map(line => ingredients.find(x => x.id === line.ingredient_id)?.name).filter(Boolean);
    const res = await fetch('/api/ai/describe-dish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, category, ingredients: selectedIngredients })
    });
    const json = await res.json();
    setAiText(json.description ?? json.error ?? 'Nessuna risposta');
    setLoadingAi(false);
  }

  return (
    <div className="grid grid-2">
      <form onSubmit={addDish} className="card grid">
        <h2>Nuovo piatto</h2>
        <div><label>Nome</label><input value={name} onChange={e => setName(e.target.value)} required /></div>
        <div className="grid grid-3">
          <div><label>Categoria</label><input value={category} onChange={e => setCategory(e.target.value)} /></div>
          <div><label>Prezzo vendita</label><input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required /></div>
          <div><label>Vendite/mese</label><input type="number" value={sales} onChange={e => setSales(e.target.value)} /></div>
        </div>
        <h3>Ricetta per porzione</h3>
        {lines.map((line, index) => <div key={index} className="grid grid-2">
          <div><label>Ingrediente</label><select value={line.ingredient_id} onChange={e => setLines(prev => prev.map((l, i) => i === index ? { ...l, ingredient_id: e.target.value } : l))}><option value="">Seleziona</option>{ingredients.map(ing => <option key={ing.id} value={ing.id}>{ing.name} / {ing.unit}</option>)}</select></div>
          <div><label>Quantità per porzione</label><input type="number" step="0.001" value={line.quantity_per_portion} onChange={e => setLines(prev => prev.map((l, i) => i === index ? { ...l, quantity_per_portion: e.target.value } : l))} placeholder="es. 0.12 kg" /></div>
        </div>)}
        <button type="button" className="button-secondary" onClick={() => setLines([...lines, { ingredient_id: '', quantity_per_portion: '' }])}>Aggiungi ingrediente</button>
        <p className="small">Food cost stimato: <strong>€ {foodCostPreview.toFixed(2)}</strong> · Margine stimato: <strong>€ {(Number(price || 0) - foodCostPreview).toFixed(2)}</strong></p>
        {message && <p className="error">{message}</p>}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button>Salva piatto</button>
          <button type="button" className="button-secondary" onClick={describeDish} disabled={loadingAi || !name}>{loadingAi ? 'AI...' : 'Genera descrizione AI'}</button>
        </div>
        {aiText && <div className="card" style={{ background: 'white' }}><strong>Descrizione AI</strong><p>{aiText}</p></div>}
      </form>
      <section className="card">
        <h2>Piatti</h2>
        <table className="table"><thead><tr><th>Nome</th><th>Prezzo</th><th>Vendite/mese</th></tr></thead><tbody>
          {dishes.map(dish => <tr key={dish.id}><td>{dish.name}<br/><span className="small">{dish.category}</span></td><td>€ {Number(dish.price).toFixed(2)}</td><td>{dish.monthly_sales_estimate}</td></tr>)}
        </tbody></table>
      </section>
    </div>
  );
}
