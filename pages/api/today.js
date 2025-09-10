import { supabaseServer } from '@/lib/supabaseServer';

function todayUTC() {
  const d = new Date();
  return d.toISOString().slice(0,10);
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  try {
    const supabase = supabaseServer();
    const today = todayUTC();

    // Check cache
    const { data: cached } = await supabase
      .from('facts')
      .select('*')
      .eq('kind', 'today')
      .eq('date_for', today)
      .limit(1)
      .maybeSingle();

    if (cached) {
      return res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=60')
        .status(200).json({
          kind: 'today',
          fact: cached.fact,
          source: cached.source,
          permalink: cached.permalink,
          language: cached.language || 'en',
          cached: true
        });
    }

    // Fetch from API
    const r = await fetch('https://uselessfacts.jsph.pl/api/v2/facts/today?language=en');
    if (!r.ok) throw new Error('Failed fetching fact of the day');
    const json = await r.json();

    // Store
    await supabase.from('facts').insert({
      kind: 'today',
      fact: json.text,
      source: json.source || null,
      permalink: json.permalink || null,
      language: json.language || 'en',
      date_for: today
    });

    return res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=60')
      .status(200).json({
        kind: 'today',
        fact: json.text,
        source: json.source,
        permalink: json.permalink,
        language: json.language,
        cached: false
      });

  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Failed to load today fact' });
  }
}
