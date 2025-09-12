import { useCallback, useEffect, useRef, useState } from 'react';
import FactCard from '@/components/FactCard';
import Controls from '@/components/Controls';

const LS_KEY = 'random_click_count';

export default function Home() {
  const [mode, setMode] = useState('today');
  const [fact, setFact] = useState({ kind: 'today', fact: '...', permalink: null });
  const [randomClicks, setRandomClicks] = useState(0);

  // Load saved count on first mount
  useEffect(() => {
    const v = Number(localStorage.getItem(LS_KEY) || 0);
    if (!Number.isNaN(v)) setRandomClicks(v);
  }, []);

  // Save count whenever it changes
  useEffect(() => {
    localStorage.setItem(LS_KEY, String(randomClicks));
  }, [randomClicks]);

  const recentFactsRef = useRef(new Set());
  const MAX_RECENT = 20;
  const remember = (text) => {
    const set = recentFactsRef.current;
    set.add(text);
    if (set.size > MAX_RECENT) {
      const arr = Array.from(set).slice(-MAX_RECENT);
      recentFactsRef.current = new Set(arr);
    }
  };

  const fetchToday = useCallback(async () => {
    try {
      const r = await fetch('/api/today');
      const json = await r.json();
      if (json.error) throw new Error(json.error);
      setFact(json);
      if (json.fact) remember(json.fact);
    } catch {
      setFact({ kind: 'today', fact: 'Failed to load today fact.', permalink: null });
    }
  }, []);

  const fetchRandom = useCallback(async () => {
    try {
      const ex = encodeURIComponent(Array.from(recentFactsRef.current).slice(-3).join(','));
      const r = await fetch(`/api/random${ex ? `?exclude=${ex}` : ''}`, { cache: 'no-store' });
      const json = await r.json();
      if (json.error) throw new Error(json.error);

      if (json.fact && recentFactsRef.current.has(json.fact)) {
        const r2 = await fetch(`/api/random${ex ? `?exclude=${ex}` : ''}`, { cache: 'no-store' });
        const json2 = await r2.json();
        if (!json2.error && json2.fact) {
          setFact(json2);
          remember(json2.fact);
          return;
        }
      }
      setFact(json);
      if (json.fact) remember(json.fact);
    } catch {
      setFact({ kind: 'random', fact: 'Failed to load random fact.', permalink: null });
    }
  }, []);

  // Manual click handler: increments counter, then fetches a random fact
  const handleManualRandom = useCallback(() => {
    setRandomClicks((n) => n + 1);
    fetchRandom();
  }, [fetchRandom]);

  useEffect(() => { fetchToday(); }, [fetchToday]);

  useEffect(() => {
    if (mode === 'today') fetchToday();
    else fetchRandom();
  }, [mode, fetchToday, fetchRandom]);

  return (
    <div className="wrapper">
      <FactCard
        kind={fact.kind}
        fact={fact.fact}
        permalink={fact.permalink}
        randomClicks={randomClicks}
      />

      <Controls
        mode={mode}
        setMode={setMode}
        onFetchRandom={fetchRandom}
        onManualRandom={handleManualRandom}
        randomClicks={randomClicks}
      />
    </div>
  );
}
