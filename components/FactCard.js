export default function FactCard({ kind, fact, permalink, randomClicks }) {
  return (
    <>
      <div className="badge" title="Manual random clicks">
        <span className="retro">Score:00{randomClicks ?? 0}</span>
      </div>
      
      <div className="card">
        <div className="badge">{kind === 'today' ? 'Fact of the Day' : 'Random Fact'}</div>
        <h2 className="title">Useless Fact</h2>
        <p className="subtitle">Because your brain deserves delightful clutter.</p>

        <div className="fact">{fact || '...'}</div>

        {permalink ? <div className="hr" /> : <div className="hr" style={{ opacity:.4 }} />}

        {permalink ? (
          <a className="small" href={permalink} target="_blank" rel="noreferrer">Source</a>
        ) : (
          <span className="small" aria-hidden="true"> </span>
        )}      
      </div>
    </>
  );
}
