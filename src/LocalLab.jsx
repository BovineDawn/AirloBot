import React, { useState } from 'react';
import { api } from './ui.jsx';

export default function LocalLab({ state, onClose, onResume }) {
  const [kind, setKind] = useState('workshop'), [ids, setIds] = useState([]), [task, setTask] = useState('');
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [result, setResult] = useState(null);
  const entries = kind === 'workshop' ? state.team.bots.map(b => ({ id: b.id, label: b.name })) : state.models.map(m => ({ id: m.key, label: m.display_name }));
  async function run(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { setResult(await api.compareLab({ kind, ids, task })); } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return <section className="team-page"><header><div><p className="eyebrow">Local tools</p><h1>Bot Workshop & Model Arena</h1></div><button className="button secondary" onClick={onClose} disabled={busy}>Back to work</button></header>
    <div className="team-tabs">{['workshop','benchmark'].map(k => <button key={k} disabled={busy} aria-pressed={kind === k} onClick={() => { setKind(k); setIds([]); setResult(null); }}>{k === 'workshop' ? 'Bot Workshop' : 'Model Arena'}</button>)}</div>
    <p className="muted">Compare two to four entries on the same prompt. Runs are local, sequential, and cannot edit project files.</p>
    <form className="team-form" onSubmit={run}>
      <fieldset disabled={busy}><legend>Choose entries</legend>{entries.map(e => <label className="lab-choice" key={e.id}><input type="checkbox" checked={ids.includes(e.id)} disabled={!ids.includes(e.id) && ids.length >= 4} onChange={v => setIds(a => v.target.checked ? [...a, e.id] : a.filter(id => id !== e.id))}/>{e.label}</label>)}</fieldset>
      {entries.length < 2 && <p className="muted">Add at least two {kind === 'workshop' ? 'bots' : 'local models'} to compare.</p>}
      <label>Test task<textarea required maxLength={4000} rows={4} value={task} disabled={busy} onChange={e => setTask(e.target.value)}/></label>
      <div className="dialog-actions"><button className="button primary" disabled={busy || ids.length < 2 || !task.trim()}>{busy ? 'Running locally…' : 'Run comparison'}</button>{busy && <button type="button" className="button secondary" onClick={() => api.cancelLab()}>Cancel</button>}</div>
    </form>
    {error && <p role="alert" className="notice error">{error}</p>}
    {(result ? [result] : []).map(r => <div className="lab-results" key={r.id}>{r.results.map(x => <article key={x.id}><strong>{x.label}</strong><p className="muted">{x.ms ? (x.ms / 1000).toFixed(1) + ' s' : ''}{x.tokensPerSecond ? ' · ' + x.tokensPerSecond + ' tokens/s' : ''}{x.memoryBytes ? ' · ' + (x.memoryBytes / 1073741824).toFixed(2) + ' GiB process memory' : ''}</p><pre>{x.error || x.text}</pre>{x.finishReason === 'length' && <p className="muted">Response reached the comparison limit.</p>}</article>)}</div>)}
    {!result && (state.labRuns || []).length > 0 && <div className="team-list"><h2>Recent comparisons</h2>{state.labRuns.map(r => <article key={r.id}><div><strong>{r.kind}</strong><p>{r.task}</p></div><button onClick={() => setResult(r)}>Inspect</button></article>)}</div>}
    {result && <button className="text-button" onClick={() => setResult(null)}>Show recent comparisons</button>}
  </section>;
}
