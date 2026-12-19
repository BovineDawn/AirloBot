import React, { useState } from 'react';
import { Bot, Plus, Play, Trash2 } from 'lucide-react';
import { api } from './ui.jsx';
import { BotAvatar, BotEditor } from './BotAppearance.jsx';

export default function TeamPanel({ state, attempt, onBot, onRun, onClose, createBot, botId, onRemoveBot, onLab }) {
  const [tab, setTab] = useState('bots'), [name, setName] = useState(''), [text, setText] = useState(''), [minutes, setMinutes] = useState(60);
  const team = state.team || { bots: [], memories: [], workflows: [], schedules: [] };
  const update = (action, item) => attempt('team', () => api.teamUpdate({ action, item }));
  const add = async e => {
    e.preventDefault();
    const action = { bots: 'bot', memories: 'memory', workflows: 'workflow', schedules: 'schedule' }[tab];
    const item = tab === 'bots' ? { name, instructions: text } : tab === 'memories' ? { text } : tab === 'workflows' ? { name, goal: text, botId } : { workflowId: name, minutes: Number(minutes), enabled: true };
    if (tab === 'bots') { await createBot(item); } else await update(action, item);
    setName(''); setText('');
  };
  return <section className="team-page"><header><div><p className="eyebrow">Local workspace</p><h1>Team & workspace</h1></div><button className="button secondary" onClick={onLab}>Bot Workshop & Model Arena</button><button className="button secondary" onClick={onClose}>Back to work</button></header>
    <div className="team-tabs">{['bots','memories','workflows','schedules','outputs'].map(t => <button key={t} aria-pressed={tab === t} onClick={() => { setTab(t); setName(''); setText(''); }}>{t[0].toUpperCase() + t.slice(1)}</button>)}</div>
    <p className="muted">{{bots:'Named teammates share your local model.',memories:'Only the preferences you save are included in project tasks.',workflows:'Teach a task by saving its steps and goal here. Run it again from this list.',schedules:'Enabled schedules run while AirloBot is open, with a project and model loaded.',outputs:'Prepared and applied files from your saved tasks.'}[tab]}</p>
    {tab === 'workflows' && <p className="small muted">Describe the inputs, steps, and expected result in the task goal. The workflow runs against the selected project.</p>}
    <div className="team-list">{tab === 'bots' && team.bots.map(b => <article key={b.id}><BotAvatar bot={b}/><div><strong>{b.name}</strong><p>{b.instructions}</p></div>{b.id !== 'lead' && <button title="Remove bot" aria-label={'Remove ' + b.name} onClick={() => onRemoveBot(b)}><Trash2 size={16}/></button>}</article>)}
    {tab === 'memories' && team.memories.map(m => <article key={m.id}><p>{m.text}</p><button aria-label="Remove memory" onClick={() => update('memory',{id:m.id,remove:true})}><Trash2 size={16}/></button></article>)}
    {tab === 'workflows' && team.workflows.map(w => <article key={w.id}><div><strong>{w.name}</strong><p>{w.goal}</p></div><button title="Run workflow" onClick={() => onRun(w.id)}><Play size={16}/></button><button aria-label="Remove workflow" onClick={() => update('workflow',{id:w.id,remove:true})}><Trash2 size={16}/></button></article>)}
    {tab === 'schedules' && team.schedules.map(s => <article key={s.id}><div><strong>{team.workflows.find(w => w.id === s.workflowId)?.name || 'Missing workflow'}</strong><p>Every {s.minutes} minutes</p></div><button onClick={() => update('schedule',{...s,enabled:!s.enabled})}>{s.enabled ? 'Pause' : 'Enable'}</button><button aria-label="Remove schedule" onClick={() => update('schedule',{id:s.id,remove:true})}><Trash2 size={16}/></button></article>)}
    {tab === 'outputs' && <select aria-label="Filter outputs by bot" value={name} onChange={e => setName(e.target.value)}><option value="">All bots</option>{team.bots.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select>}
    {tab === 'outputs' && state.tasks.filter(t => !name || (t.botId || 'lead') === name).flatMap(t => [...t.runs || [],t].flatMap(r => r.proposals.map(p => <article key={p.id}><div><strong>{p.path}</strong><p>{t.project.name} · {p.status}</p></div><button onClick={() => onBot('task:' + t.id)}>Open task</button></article>)))}</div>
    {tab === 'bots' && <BotEditor submitLabel="Create bot" onSave={item => createBot(item)}/>}
    {tab !== 'outputs' && tab !== 'bots' && <form className="team-form" onSubmit={add}>{tab === 'schedules' ? <><select required value={name} onChange={e => setName(e.target.value)}><option value="">Choose workflow</option>{team.workflows.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select><input aria-label="Interval in minutes" type="number" min="15" max="10080" value={minutes} onChange={e => setMinutes(e.target.value)}/></> : <>{tab !== 'memories' && <input required maxLength={60} placeholder="Name" value={name} onChange={e => setName(e.target.value)}/>}<textarea required placeholder={tab === 'memories' ? 'Preference or project decision' : 'Task goal'} value={text} onChange={e => setText(e.target.value)}/></>}<button className="button primary" type="submit"><Plus size={16}/>Add</button></form>}
  </section>;
}
