import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const execFileAsync = promisify(execFile);

export async function runtimeMemory(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return null;
  try {
    if (process.platform === 'darwin' || process.platform === 'linux') {
      const { stdout } = await execFileAsync('ps', ['-o', 'rss=', '-p', String(pid)], { timeout: 5000 });
      const kb = Number(stdout.trim());
      return kb > 0 ? kb * 1024 : null;
    }
    if (process.platform !== 'win32') return null;
    const { stdout } = await execFileAsync('tasklist', ['/FI', 'PID eq ' + pid, '/FO', 'CSV', '/NH'], { windowsHide: true, timeout: 5000 });
    const row = stdout.split(/\r?\n/).find(line => line.includes('"' + pid + '"'));
    const kb = row?.match(/"([^"]+)"\s*$/)?.[1].replace(/[^0-9]/g, '');
    return kb ? Number(kb) * 1024 : null;
  } catch { return null; }
}

export function labInput(input = {}, team, models) {
  const { kind, task, ids } = input;
  if (!['workshop', 'benchmark'].includes(kind) || typeof task !== 'string' || !task.trim() || task.length > 4000) throw new Error('Enter a task of up to 4,000 characters.');
  if (!Array.isArray(ids) || ids.length < 2 || ids.length > 4 || new Set(ids).size !== ids.length) throw new Error('Select two to four different entries.');
  const list = kind === 'workshop' ? team.bots : models;
  if (ids.some(id => !list.some(x => (kind === 'workshop' ? x.id : x.key) === id))) throw new Error('A selected entry is unavailable.');
  return { kind, task: task.trim(), ids: [...ids] };
}
export async function runComparison(input, { team, models, selectedModel, load, complete, signal, memory = async () => null }) {
  const { kind, task, ids } = labInput(input, team, models);
  const results = [];
  for (const id of ids) {
    signal.throwIfAborted();
    const bot = kind === 'workshop' ? team.bots.find(b => b.id === id) : team.bots.find(b => b.id === 'lead');
    const model = kind === 'benchmark' ? id : selectedModel;
    const label = kind === 'workshop' ? bot.name : models.find(m => m.key === id).display_name;
    try {
      await load(model); signal.throwIfAborted();
      const start = performance.now();
      const response = await complete({ model, stream: false, temperature: 0.2, max_tokens: 2048, reasoning: { enabled: false },
        messages: [{ role: 'system', content: bot?.instructions || 'Answer the task clearly.' }, { role: 'user', content: task }] }, signal);
      const ms = Math.round(performance.now() - start), text = response?.choices?.[0]?.message?.content;
      if (typeof text !== 'string' || !text.trim()) throw new Error('Model returned an empty response.');
      const tokens = response.usage?.completion_tokens || null;
      results.push({ id, label, model, text: text.slice(0, 16000), ms, tokens, memoryBytes: await memory(), tokensPerSecond: tokens && ms ? Math.round(tokens * 10000 / ms) / 10 : null, finishReason: response.choices[0].finish_reason });
    } catch (error) {
      signal.throwIfAborted();
      results.push({ id, label, model, error: String(error.message).slice(0, 500) });
    }
  }
  return { id: randomUUID(), kind, task, createdAt: new Date().toISOString(), results };
}
