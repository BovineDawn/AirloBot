import React from 'react';
import { FileText } from 'lucide-react';
import { api, RichText } from './ui.jsx';
import { BotAvatar } from './BotAppearance.jsx';

function ChangePreview({ before, after }) {
  const oldLines = before === null ? [] : before.split('\n'), newLines = after.split('\n');
  let start = 0, end = 0;
  while (start < Math.min(oldLines.length, newLines.length) && oldLines[start] === newLines[start]) start++;
  while (end < Math.min(oldLines.length, newLines.length) - start && oldLines.at(-end - 1) === newLines.at(-end - 1)) end++;
  const removed = oldLines.slice(start, oldLines.length - end), added = newLines.slice(start, newLines.length - end);
  return <div className="change-preview"><p className="small muted">Changed section · {removed.length} removed, {added.length} added</p>
    <pre aria-label="Changed lines">{removed.slice(0, 40).map((line, i) => <span className="removed" key={'old' + i}>− {line}{'\n'}</span>)}{added.slice(0, 40).map((line, i) => <span className="added" key={'new' + i}>+ {line}{'\n'}</span>)}</pre>
    {(removed.length > 40 || added.length > 40) && <p className="small muted">Preview shortened. Expand the full file below to review everything.</p>}</div>;
}

const actionLabels = { list_files: 'Browsing', read_file: 'Reading', search_text: 'Searching', propose_file: 'Preparing file', propose_directory: 'Preparing folder', propose_edit: 'Preparing edit', spawn_agent: 'Delegating to a helper' };
export function TaskView({ task, continueTask, attempt, state, onResume }) {
  const runs = [...task.runs || [], task];
  return <div className="task-transcript">{runs.map((run, index) => {
    const pending = run.proposals.filter(p => p.status === 'pending').length, latest = index === runs.length - 1;
    return <React.Fragment key={run.runId || index}>
      <article className="user-entry"><span className="author">You <small>{task.project.name}</small></span><p>{run.goal}</p></article>
      <article className="assistant-entry"><div className="author"><BotAvatar bot={state?.team?.bots.find(b => b.id === (task.botId || 'lead'))}/><strong>{state?.team?.bots.find(b => b.id === (task.botId || 'lead'))?.name || 'AirloBot'}</strong></div>
        {run.status === 'running' && <div className="activity-summary" role="status"><span className="status-dot running"/>{run.currentAction ? `${actionLabels[run.currentAction.tool] || 'Working'} ${run.currentAction.path}` : 'Working on your project…'}</div>}
        {run.error && !(pending && run.status === 'cancelled') && <div className="notice error" role="status">{run.error}</div>}
        {run.result && !run.reviewPaused && <RichText>{run.result}</RichText>}{run.status === 'needs_attention' && <div className="notice error">{run.completionIssue || 'Some tool actions did not succeed. Review the errors before continuing.'}<ul>{Object.entries(run.unresolvedErrors || {}).map(([key, value]) => <li key={key}>{key}: {value}</li>)}</ul></div>}
        {pending > 0 && <p className="approval-caption">Ready for your review · {pending} {pending === 1 ? 'change' : 'changes'}</p>}
        {run.proposals.filter(p => p.status === 'pending').map(p => <section className="inline-change" key={p.id}>
          <strong><FileText size={16}/> {p.path}</strong><p>{p.reason}</p>
          {p.operation !== 'mkdir' && <details><summary>Preview changes</summary><ChangePreview before={p.before} after={p.after}/><details className="file-content"><summary>Full before and after</summary><h4>Before</h4><pre>{p.before ?? '(new file)'}</pre><h4>After</h4><pre>{p.after || '(empty file)'}</pre></details></details>}
          <div className="proposal-actions"><button className="button primary" disabled={!attempt || !!state?.reviewing} onClick={() => attempt('apply', () => api.reviewChange({ taskId: task.id, proposalId: p.id, decision: 'apply' }))}>Apply</button><button className="button secondary" disabled={!attempt} onClick={() => attempt('reject', () => api.reviewChange({ taskId: task.id, proposalId: p.id, decision: 'reject' }))}>Reject</button></div>
        </section>)}
        {pending > 1 && attempt && <button className="button primary" onClick={() => attempt('apply-all', async () => { const r = await api.applyPending({ taskId: task.id }); if (r.failures.length) throw new Error(r.failures.join('\n')); })}>Apply all</button>}
        {run.status === 'needs_input' && !run.result && <p className="context-note">AirloBot needs more information to continue. Specify a file or describe the next step.</p>}
        {!!Object.keys(run.filesRead || {}).length && <details className="sources"><summary>Read {Object.keys(run.filesRead).length} local {Object.keys(run.filesRead).length === 1 ? 'file' : 'files'}</summary>{Object.keys(run.filesRead).map(name => <code key={name}>{name}</code>)}</details>}
        {run.contextOmitted > 0 && <p className="context-note">{run.contextOmitted} earlier turns were left out of this reply’s context. Your saved history is still here.</p>}
        {latest && run.events?.length > 0 && <details className="sources"><summary>Inspect run · {run.events.length} recorded steps</summary>
          <p className="muted">Inspect a step or start a new task using it as context. Existing files stay unchanged.</p>
          {run.events.map(e => <div key={e.id} className="recorded-step"><strong>{e.type}</strong> <small>{new Date(e.at).toLocaleTimeString()}</small><pre>{e.detail}</pre>
            <button className="text-button" disabled={!!state?.activeTask || !!state?.activeChat} onClick={() => attempt('resume-step', async () => { await api.loadModel(state.settings.model); const id = await api.resumeRecorded({ taskId: task.id, eventId: e.id }); onResume?.(id); })}>Continue from this step</button>
          </div>)}
        </details>}
        <div className="result-actions">
          {latest && (['cancelled', 'interrupted', 'limited', 'failed', 'needs_attention'].includes(run.status) || (run.reviewPaused && !runs.some(r => r.proposals.some(p => p.status === 'pending')))) && <button className="text-button" onClick={continueTask}>Continue saved work</button>}
        </div>
      </article>
    </React.Fragment>;
  })}</div>;
}
