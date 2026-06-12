-- Dati esempio opzionali.
-- Da usare solo dopo aver creato un account e un ristorante dall'app.
-- Sostituisci RESTAURANT_ID con l'id del tuo ristorante.

insert into public.ingredients (restaurant_id, name, unit, cost_per_unit, supplier, allergens)
values
('RESTAURANT_ID', 'Farina 00', 'kg', 1.20, 'Fornitore locale', '{glutine}'),
('RESTAURANT_ID', 'Uova', 'pezzo', 0.28, 'Fornitore locale', '{uova}'),
('RESTAURANT_ID', 'Pecorino', 'kg', 14.00, 'Caseificio', '{latte}'),
('RESTAURANT_ID', 'Guanciale', 'kg', 18.00, 'Salumeria', '{}')
on conflict do nothing;
