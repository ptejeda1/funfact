// scripts/import-djtech.mjs
// Run with: node scripts/import-djtech.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, '..', '.env.local') });

import { createClient } from '@supabase/supabase-js';
import * as cheerio from 'cheerio';

// Tiny helper to fail fast with a clear message
function must(name) {
  const val = process.env[name];
  if (!val) throw new Error(`Missing env: ${name} (checked .env.local in project root)`);
  return val;
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY   = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing Supabase env vars'); process.exit(1);
}
const supabase = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

// Source page (DJTech)
const PAGE_URL = 'https://www.djtech.net/humor/shorty_useless_facts.htm';

async function fetchHtml(url) {
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error(`Fetch failed: ${r.status} ${r.statusText}`);
  return await r.text();
}

function extractFacts(html) {
  const $ = cheerio.load(html);

  // Try ordered/unordered lists first
  const items = $('li').map((_, el) => $(el).text().trim()).get();

  // Fallback: split paragraphs/lines if the page isn’t well-structured
  let lines = items.length ? items : $('body').text().split('\n').map(s => s.trim());

  // Clean & filter: keep non-empty, remove obvious headers/dupes
  lines = lines
    .map(s => s.replace(/\s+/g, ' ').trim())
    .filter(s => s.length > 0)
    .filter(s => !/^600\s+More\s+Mostly\s+Useless\s+Facts/i.test(s)); // crude header filter

  // Optional: de-duplicate within the scrape session
  const seen = new Set();
  const unique = [];
  for (const s of lines) {
    const k = s.toLowerCase();
    if (!seen.has(k)) { seen.add(k); unique.push(s); }
  }
  return unique;
}

// Batch insert with dedupe via unique index on (kind, language, fact_hash)
async function upsertFacts(facts) {
  const CHUNK = 200; // keep chunks modest
  for (let i = 0; i < facts.length; i += CHUNK) {
    const slice = facts.slice(i, i + CHUNK).map(text => ({
      kind: 'random',        // conforms to your CHECK(kind in ('today','random'))
      fact: text,
      source: 'DJTech',
      permalink: PAGE_URL,
      language: 'en'
    }));

    const { error } = await supabase
      .from('facts')
      .insert(slice, { onConflict: 'kind,language,fact_hash', ignoreDuplicates: true });

    if (error) {
      console.error('Insert error at batch', i, error.message);
      throw error;
    }
    console.log(`Inserted batch ${i}-${i + slice.length - 1}`);
  }
}

(async () => {
  try {
    const html = await fetchHtml(PAGE_URL);
    const facts = extractFacts(html);
    console.log(`Extracted ${facts.length} lines. Inserting…`);
    await upsertFacts(facts);
    console.log('Done ✅');
  } catch (e) {
    console.error('Import failed:', e);
    process.exit(1);
  }
})();
