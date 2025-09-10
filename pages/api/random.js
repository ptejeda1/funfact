import { supabaseServer } from '@/lib/supabaseServer';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  try {
    const r = await fetch('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en');
    if (!r.ok) throw new Error('Failed fetching random fact');
    const json = await r.json();

    // async log insert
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
