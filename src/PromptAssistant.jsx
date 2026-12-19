import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Star, Trash2 } from 'lucide-react';
import { api, Modal, Spinner } from './ui.jsx';

export function PromptAssistant({ draft, initialMode = 'polish', onUse, onClose, ensureModel }) {
  const [text, setText] = useState(draft || ''), [mode, setMode] = useState(initialMode);
  const [suggestion, setSuggestion] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; api.cancelPrompt().catch(() => {}); }, []);
  async function generate() {
    setBusy(true); setError('');
    try {
      await ensureModel();
      const result = await api.improvePrompt({ text, mode });
      if (mounted.current) setSuggestion(result);
    } catch (e) { if (mounted.current) setError(e.message); }
    finally { if (mounted.current) setBusy(false); }
  }
  return <Modal title="Prompt Assistant" onClose={onClose}><div className="prompt-assistant team-form">
    <p className="muted">Improve a draft with your selected local model. Review the suggestion before using it.</p>
    <label>Mode<select value={mode} disabled={busy} onChange={e => { setMode(e.target.value); setSuggestion(''); }}>
      <option value="polish">Polish</option><option value="detail">Add detail</option><option value="project">Project task</option><option value="bot">Bot instructions</option>
    </select></label>
    <label>Original draft<textarea rows={4} maxLength={12000} value={text} disabled={busy} onChange={e => { setText(e.target.value); setSuggestion(''); }}/></label>
    <div className="dialog-actions"><button className="button primary" disabled={busy || !text.trim()} onClick={generate}>{busy ? <Spinner/> : <Sparkles size={16}/>} {busy ? 'Generating locally…' : 'Generate suggestion'}</button>{busy && <button className="button secondary" onClick={() => api.cancelPrompt()}>Cancel</button>}</div>
    {error && <p className="notice error" role="alert">{error}</p>}
    {suggestion && <><label>Suggested prompt<textarea rows={7} maxLength={12000} value={suggestion} onChange={e => setSuggestion(e.target.value)}/></label>
      <div className="dialog-actions"><button className="button primary" disabled={!suggestion.trim()} onClick={() => onUse(suggestion)}>Use suggestion</button><button className="button secondary" onClick={onClose}>Keep original</button></div></>}
  </div></Modal>;
}

export function PromptLibrary({ prompts, onClose, onUse, onSave }) {
  const [name, setName] = useState(''), [text, setText] = useState(''), [error, setError] = useState('');
  const [template, setTemplate] = useState(''), [values, setValues] = useState({});
  const fields = [...new Set([...template.matchAll(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g)].map(m => m[1]))];
  function useTemplate(prompt) {
    if (/\{[a-zA-Z][a-zA-Z0-9_]*\}/.test(prompt)) { setTemplate(prompt); setValues({}); }
    else onUse(prompt);
  }
  async function update(item) {
    try { await onSave(item); setError(''); return true; } catch (e) { setError(e.message); return false; }
  }
  return <Modal title="Prompt Library" onClose={onClose}><div className="team-form">
    <p className="muted">Saved prompts stay on this device.</p>
    <div className="team-list">{prompts.map(p => <article key={p.id}><div><strong>{p.name}</strong><p>{p.text}</p></div>
      <button title="Favorite" aria-pressed={p.favorite} onClick={() => update({ ...p, favorite: !p.favorite })}><Star size={16} fill={p.favorite ? 'currentColor' : 'none'}/></button>
      <button onClick={() => useTemplate(p.text)}>Use</button><button aria-label={'Delete ' + p.name} onClick={() => update({ id: p.id, remove: true })}><Trash2 size={16}/></button>
    </article>)}</div>
    {template && <form className="team-form" onSubmit={e => { e.preventDefault(); onUse(template.replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g, (_, key) => values[key])); }}>
      <strong>Fill template fields</strong>{fields.map(key => <label key={key}>{key}<input required value={values[key] || ''} onChange={e => setValues(v => ({ ...v, [key]: e.target.value }))}/></label>)}
      <div className="dialog-actions"><button className="button primary">Use filled prompt</button><button type="button" className="button secondary" onClick={() => setTemplate('')}>Cancel</button></div>
    </form>}
    <form className="team-form" onSubmit={async e => { e.preventDefault(); if (await update({ name, text })) { setName(''); setText(''); } }}>
      <label>Template name<input required maxLength={60} value={name} onChange={e => setName(e.target.value)}/></label>
      <label>Prompt text<textarea required rows={4} maxLength={12000} value={text} onChange={e => setText(e.target.value)}/></label>
      <button className="button primary">Save prompt</button>
    </form>{error && <p role="alert" className="notice error">{error}</p>}
  </div></Modal>;
}
