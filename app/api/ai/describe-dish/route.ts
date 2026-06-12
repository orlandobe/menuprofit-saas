import OpenAI from 'openai';
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Non autorizzato' }, { status: 401 });

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: 'OPENAI_API_KEY non configurata' }, { status: 500 });
  }

  const body = await request.json();
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const response = await client.responses.create({
    model: 'gpt-5.4-mini',
    input: [
      {
        role: 'system',
        content: 'Sei un gastronomo che scrive descrizioni menu brevi, eleganti e concrete per ristoranti italiani. Non inventare ingredienti non forniti.'
      },
      {
        role: 'user',
        content: `Scrivi una descrizione in italiano e una in inglese per questo piatto. Nome: ${body.name}. Categoria: ${body.category}. Ingredienti: ${(body.ingredients || []).join(', ')}. Formato: Italiano: ...\nEnglish: ...`
      }
    ]
  });

  return NextResponse.json({ description: response.output_text });
}
