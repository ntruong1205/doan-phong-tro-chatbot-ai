import { readFileSync } from 'node:fs';
import { parse } from 'dotenv';

function geminiKey() {
  if (process.env.NODE_ENV === 'test' || process.env.NODE_ENV === 'production') {
    return process.env.GEMINI_API_KEY?.trim();
  }
  try {
    return (parse(readFileSync('.env')).GEMINI_API_KEY ?? process.env.GEMINI_API_KEY)?.trim();
  } catch {
    return process.env.GEMINI_API_KEY?.trim();
  }
}

export function fold(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd').trim();
}

// Only allow generic rental vocabulary to leave the server.
export async function classify(text: string) {
  const gemini = geminiKey();
  const key = gemini || process.env.GROQ_API_KEY;
  const terms = text.match(/\b(?:phong|tro|tim|nha|re|nhat|moi|gia|cao|thap|studio|chung cu|can ho|o ghep|tiet kiem|vua dang|binh dan|cao cap|uu tien|giam dan|tang dan)\b/g);
  if (!key || !terms) return {};
  try {
    const instruction = 'Classify Vietnamese rental keywords. JSON only. Optional sort: price_asc, price_desc, newest. Optional roomType: studio, shared, apartment. Omit uncertain fields.';
    const keywords = terms.slice(0, 30).join(' ');
    const model = encodeURIComponent(process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite');
    const res = gemini ? await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
      method: 'POST', signal: AbortSignal.timeout(5000), redirect: 'error',
      headers: { 'x-goog-api-key': gemini, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instruction }] },
        contents: [{ role: 'user', parts: [{ text: keywords }] }],
        generationConfig: { temperature: 0, responseMimeType: 'application/json', maxOutputTokens: 512 },
      }),
    }) : await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST', signal: AbortSignal.timeout(5000),
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
        temperature: 0, max_tokens: 80, response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: instruction },
          { role: 'user', content: keywords },
        ],
      }),
    });
    if (!res.ok) return {};
    const result = await res.json();
    const parsed = JSON.parse(gemini ? result.candidates[0].content.parts[0].text : result.choices[0].message.content);
    const filters: Record<string, string> = {};
    if (['studio', 'shared', 'apartment'].includes(parsed.roomType)) filters.roomType = parsed.roomType;
    if (['price_asc', 'price_desc', 'newest'].includes(parsed.sort)) filters.sort = parsed.sort;
    return filters;
  } catch {
    return {};
  }
}

type Catalog = { id: string; name: string }[];
export function extract(text: string, areas: Catalog, amenities: Catalog) {
  const filters: Record<string, string> = {};
  const area = areas.find(a => text.includes(fold(a.name)));
  if (area) filters.areaId = area.id;
  const ids = amenities.filter(a => text.replace(/wi-fi/g, 'wifi').includes(fold(a.name).replace(/wi-fi/g, 'wifi')));
  if (ids.length) filters.amenityIds = ids.map(a => a.id).join(',');
  const price = text.match(/\b(tren|tu|duoi|toi da)?\s*(\d{1,3}(?:[.,]\d{1,3})?)\s*(?:trieu|tr)\b/);
  if (price) {
    const amount = Math.round(Number(price[2].replace(',', '.')) * 1000000);
    if (price[1] === 'tren' || price[1] === 'tu') filters.minRent = String(amount + Number(price[1] === 'tren'));
    else filters.maxRent = String(amount - Number(price[1] === 'duoi'));
  }
  const size = text.match(/\b(\d{1,4})\s*m[2²]/);
  if (size) filters.minSize = size[1];
  if (text.includes('studio')) filters.roomType = 'studio';
  if (text.includes('o ghep')) filters.roomType = 'shared';
  if (text.includes('chung cu')) filters.roomType = 'apartment';
  if (text.includes('moi nhat')) filters.sort = 'newest';
  return filters;
}
