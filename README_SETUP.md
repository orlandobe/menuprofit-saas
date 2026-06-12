# MenuProfit AI — Starter SaaS Next.js + Supabase

Questa cartella è una base tecnica per trasformare l'MVP statico in una webapp vera:

- Next.js App Router
- Supabase Auth
- Supabase PostgreSQL
- Row Level Security
- pagine protette: dashboard, ingredienti, piatti
- menu pubblico via `/menu/[slug]`
- route AI lato server
- predisposizione Stripe Checkout

## 1. Crea il progetto Supabase

1. Vai su Supabase e crea un nuovo progetto.
2. Apri **SQL Editor**.
3. Incolla ed esegui tutto il file:

```text
supabase/schema.sql
```

4. Vai su **Project Settings > API** e copia:
   - Project URL
   - Publishable/anon key

## 2. Configura Auth Supabase

In Supabase:

1. Vai su **Authentication > URL Configuration**.
2. Imposta:

```text
Site URL locale: http://localhost:3000
Site URL produzione: https://TUO-DOMINIO.it
```

3. Aggiungi Redirect URLs:

```text
http://localhost:3000/**
https://TUO-DOMINIO.it/**
https://NOME-PROGETTO.vercel.app/**
```

Per test rapido puoi disattivare temporaneamente la conferma email. Per produzione è meglio tenerla attiva.

## 3. Avvio locale

Nel terminale:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Poi apri:

```text
http://localhost:3000
```

Nel file `.env.local` inserisci:

```text
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
OPENAI_API_KEY=...
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...
STRIPE_PRICE_STARTER=...
STRIPE_PRICE_PRO=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 4. Deploy su Vercel

1. Crea una repo GitHub.
2. Carica questa cartella nella repo.
3. Vai su Vercel > Add New Project.
4. Importa la repo.
5. Aggiungi le stesse variabili ambiente del file `.env.local`.
6. Deploy.

Dopo il deploy, aggiorna in Supabase le Redirect URLs con il dominio Vercel o il dominio custom.

## 5. Dominio

In Vercel:

1. Project > Settings > Domains.
2. Aggiungi il tuo dominio o sottodominio, per esempio:

```text
app.menuprofit.it
```

3. Segui le istruzioni DNS di Vercel.

## 6. Stripe

Questa base include route per creare una sessione Checkout:

```text
POST /api/stripe/checkout
```

Passando un `priceId` Stripe.

Devi creare in Stripe:

- prodotto Starter
- prodotto Pro
- prezzi mensili
- webhook verso `/api/stripe/webhook`

Eventi da gestire dopo:

- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`

La route webhook contiene già il punto dove aggiornare la tabella `subscriptions`.

## 7. OpenAI

La route AI è:

```text
POST /api/ai/describe-dish
```

La chiave API resta lato server in `OPENAI_API_KEY`. Non inserirla mai in una variabile `NEXT_PUBLIC_`.

## 8. Cose ancora da completare

Questa è una base configurabile, non il prodotto finale. Mancano ancora:

- editing e cancellazione ingredienti/piatti;
- menu builder completo;
- QR code generato graficamente;
- calcolo food cost avanzato in dashboard;
- export PDF;
- integrazione Stripe completa con aggiornamento abbonamento;
- gestione ruoli staff;
- caricamento foto/PDF menu e listini;
- report menu engineering completo.

## 9. Ordine consigliato di sviluppo

1. Login + database + dashboard.
2. Ingredienti globali.
3. Piatti e ricette.
4. Calcolo food cost e margine.
5. Menu pubblico QR.
6. Export PDF.
7. Stripe.
8. AI avanzata.

