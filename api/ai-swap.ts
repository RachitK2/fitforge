import type { VercelRequest, VercelResponse } from '@vercel/node';

const cache = new Map<string, { recipe: unknown; at: number }>();
const allowedMeals = new Set(['breakfast', 'lunch', 'snack', 'dinner']);
const allergenTerms: Record<string, string[]> = {
  nuts: ['nut', 'peanut', 'almond', 'cashew', 'walnut', 'pistachio', 'hazelnut'],
  dairy: ['milk', 'cheese', 'yogurt', 'yoghurt', 'butter', 'cream', 'whey', 'paneer'],
  gluten: ['wheat', 'barley', 'rye', 'bread', 'pasta', 'flour', 'seitan'],
  eggs: ['egg', 'mayonnaise'],
  soy: ['soy', 'soya', 'tofu', 'tempeh', 'edamame']
};
const schema = {
  type: 'OBJECT',
  properties: {
    name: { type: 'STRING' }, emoji: { type: 'STRING' }, kcal: { type: 'NUMBER' },
    protein: { type: 'NUMBER' }, carbs: { type: 'NUMBER' }, fat: { type: 'NUMBER' },
    prepMinutes: { type: 'NUMBER' },
    ingredients: { type: 'ARRAY', items: { type: 'OBJECT', properties: { name: { type: 'STRING' }, quantity: { type: 'STRING' } }, required: ['name', 'quantity'] } },
    steps: { type: 'ARRAY', items: { type: 'STRING' } }, whyItFits: { type: 'STRING' }
  },
  required: ['name', 'emoji', 'kcal', 'protein', 'carbs', 'fat', 'prepMinutes', 'ingredients', 'steps', 'whyItFits']
};
function validRecipe(value: any, target: any, allergies: string[]) {
  if (!value || typeof value.name !== 'string' || typeof value.emoji !== 'string' || typeof value.whyItFits !== 'string') return false;
  for (const key of ['kcal', 'protein', 'carbs', 'fat', 'prepMinutes']) if (!Number.isFinite(value[key]) || value[key] < 0) return false;
  if (Math.abs(value.kcal - target.calories) > target.calories * 0.15) return false;
  if (!Array.isArray(value.ingredients) || value.ingredients.length < 2 || !Array.isArray(value.steps) || value.steps.length < 2) return false;
  const names = value.ingredients.map((x: any) => String(x?.name ?? '').toLowerCase()).join(' ');
  for (const allergy of allergies) for (const term of allergenTerms[allergy] ?? []) if (names.includes(term)) return false;
  return value.ingredients.every((x: any) => typeof x.name === 'string' && typeof x.quantity === 'string') && value.steps.every((x: unknown) => typeof x === 'string');
}
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI is not configured' });
  const body = req.body ?? {};
  const { mealType, target, diet, allergies = [], userText = '', avoidRecipes = [] } = body;
  if (!allowedMeals.has(mealType) || !target || !Number.isFinite(target.calories) || target.calories < 80 || target.calories > 2000 || !['veg', 'non-veg', 'vegan', 'eggetarian'].includes(diet) || !Array.isArray(allergies) || !allergies.every((x: string) => Object.prototype.hasOwnProperty.call(allergenTerms, x))) return res.status(400).json({ error: 'Invalid request' });
  const safeBody = { mealType, target, diet, allergies, userText: String(userText).slice(0, 400), avoidRecipes: Array.isArray(avoidRecipes) ? avoidRecipes.slice(0, 40) : [] };
  const hash = JSON.stringify(safeBody);
  const cached = cache.get(hash);
  if (cached && Date.now() - cached.at < 60 * 60 * 1000) return res.status(200).json({ recipe: cached.recipe, cached: true });
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
  const system = 'You are a nutrition assistant. Respond ONLY with JSON in the given schema. Respect diet and allergies. Keep calories within the target. Use common ingredients. Return a practical single-serving recipe. Do not include any ingredient containing a listed allergen. For vegan, use no animal products. For vegetarian, use no meat or fish. For eggetarian, eggs and dairy are allowed but no meat or fish. For non-veg, animal protein is allowed unless excluded by allergies.';
  let lastError = 'Could not generate a valid recipe';
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const prompt = `${system}\nMeal type: ${mealType}\nDiet: ${diet}\nAllergies to avoid: ${allergies.join(', ') || 'none'}\nTarget: ${JSON.stringify(target)} (calories must be within 10%)\nAvoid these recipes: ${safeBody.avoidRecipes.join(', ')}\nUser preference: ${safeBody.userText}\n${attempt ? 'Previous attempt failed validation. Return a corrected recipe.' : ''}`;
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', responseSchema: schema, temperature: 0.6 } }), signal: AbortSignal.timeout(20000) });
      if (!response.ok) { lastError = `Gemini request failed (${response.status})`; if (response.status === 429) break; continue; }
      const payload: any = await response.json();
      const text = payload.candidates?.[0]?.content?.parts?.map((p: any) => p.text ?? '').join('');
      const recipe = JSON.parse(text);
      if (!validRecipe(recipe, target, allergies)) { lastError = 'Generated recipe failed nutrition or allergen validation'; continue; }
      cache.set(hash, { recipe, at: Date.now() });
      if (cache.size > 100) cache.delete(cache.keys().next().value as string);
      return res.status(200).json({ recipe });
    } catch (error) { lastError = error instanceof Error ? error.message : 'AI request failed'; }
  }
  return res.status(502).json({ error: lastError });
}
