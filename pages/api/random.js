import { supabaseServer } from '@/lib/supabaseServer';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  try {
    const raw = (req.query.exclude || '').trim();
    const exclude = new Set(
      raw ? raw.split(',').map(s => s.trim()).filter(Boolean) : []
    );

    const fetchRandomOnce = async () => {
      const r = await fetch('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en', { cache: 'no-store' });
      if (!r.ok) throw new Error('Failed fetching random fact');
      return r.json(); // { id?, text, source, permalink, language }
    };

    let json = null;
    const MAX_TRIES = 6; // generous, but prevents loops
    for (let i = 0; i < MAX_TRIES; i++) {
      const candidate = await fetchRandomOnce();
      const text = (candidate?.text || '').trim();
      if (!exclude.has(text)) {
        json = candidate;
        break;
      }
    }
    // Fallback: if we somehow never got a new one, just use the last candidate
    if (!json) json = await fetchRandomOnce();

    // async log insert (don’t block the response)
    (async () => {
      try {
        const supabase = supabaseServer();
        await supabase.from('facts').insert({
          kind: 'random',
          fact: json.text,
          source: json.source || null,
          permalink: json.permalink || null,
          language: json.language || 'en'
        });
      } catch (e) {
        console.error('Insert random fact failed', e);
      }
    })();

    return res.setHeader('Cache-Control', 'no-store')
      .status(200).json({
        kind: 'random',
        fact: json.text,
        source: json.source,
        permalink: json.permalink,
        language: json.language
      });

  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Failed to load random fact' });
  }
}
