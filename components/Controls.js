import { useEffect, useRef, useState } from 'react';

const PRESETS = [
  { label: 'Every 3s', ms: 3000 },
  { label: 'Every 5s', ms: 5000 },
  { label: 'Every 10s', ms: 10000 },
  { label: 'Every 30s', ms: 30000 },
  { label: 'Every 60s', ms: 60000 },
];

export default function Controls({
  mode,             // <-- accept mode here
  setMode,
  onFetchRandom,
  onManualRandom,
  randomClicks
}) {
  const [running, setRunning] = useState(false);
  const [preset, setPreset] = useState(PRESETS[1].ms);  
  const timerRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    onFetchRandom(); // auto mode (doesn't increment counter)
    timerRef.current = setInterval(onFetchRandom, Number(preset));
    return () => clearInterval(timerRef.current);
  }, [running, preset, onFetchRandom]);

  const start = () => setRunning(true);
  const stop = () => { setRunning(false); clearInterval(timerRef.current); };

  // if user switches back to "today", stop auto-random
  useEffect(() => { if (mode === 'today' && running) stop(); }, [mode]);

  return (
    <div className="row" style={{ marginTop: 12 }}>
      <button className="btn" onClick={() => setMode(mode === 'today' ? 'random' : 'today')}>
        {mode === 'today' ? 'Switch to Random' : 'Show Fact of the Day'}
      </button>

      {mode === 'random' && (
        <>          

          <select
            className="select"
            value={preset}
            onChange={(e) => setPreset(Number(e.target.value))}
            title="Auto-interval preset"
          >
            {PRESETS.map(p => <option key={p.ms} value={p.ms}>{p.label}</option>)}
          </select>


          {!running ? (
            <button className="btn" onClick={start}>Start Auto</button>
          ) : (
            <button className="btn secondary" onClick={stop}>Stop</button>
          )}
          
          <button className="pushable" onClick={onManualRandom}>
            <span className="front">
              {/* <p>Press</p> */}
              <span className="fronttop">
              </span>
            </span>
            <span className="backtop">
            </span>
            <span className="backbottom">
            </span>
          </button>
        </>
      )}
    </div>
  );
}
