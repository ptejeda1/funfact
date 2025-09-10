
export default function FactCard({ kind, fact, permalink }) {
  return (
    <div className="card">
      <div className="badge">{kind === 'today' ? 'Fact of the Day' : 'Random Fact'}</div>
      <h2 className="title">Useless Fact</h2>
      <p className="subtitle">Because your brain deserves delightful clutter.</p>
      <div className="fact">{fact || '...'}</div>
      {permalink ? <div className="hr" /> : null}
      {permalink ? <a className="small" href={permalink} target="_blank" rel="noreferrer">Source</a> : null}
    </div>
  );
}
