import { useCallback, useEffect, useState } from 'react';
import FactCard from '@/components/FactCard';
import Controls from '@/components/Controls';

export default function Home() {
  const [mode, setMode] = useState('today');
  const [fact, setFact] = useState({ kind: 'today', fact: '...', permalink: null });

  const fetchToday = useCallback(async () => {
    try {
      const r = await fetch('/api/today');
      const json = await r.json();
      if (json.error) throw new Error(json.error);
      setFact(json);
    } catch (e) {
      setFact({ kind: 'today', fact: 'Failed to load today fact.', permalink: null });
    }
  }, []);

  const fetchRandom = useCallback(async () => {
    try {
      const r = await fetch('/api/random');
      const json = await r.json();
      if (json.error) throw new Error(json.error);
      setFact(json);
    } catch (e) {
      setFact({ kind: 'random', fact: 'Failed to load random fact.', permalink: null });
    }
  }, []);

  useEffect(() => { fetchToday(); }, [fetchToday]);

  useEffect(() => {
    if (mode === 'today') fetchToday();
    else fetchRandom();
  }, [mode, fetchToday, fetchRandom]);

  return (
    <div className="wrapper">
      <FactCard kind={fact.kind} fact={fact.fact} permalink={fact.permalink} />
      <Controls mode={mode} setMode={setMode} onFetchRandom={fetchRandom} />
    </div>
  );
}
