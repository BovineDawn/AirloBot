import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { AgentRunner, makeTask } from '../electron/agents.mjs';

test('continuation keeps tool metadata out of visible replies and retries leaked summaries', async t => {
  const root = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'airlo-summary-')));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.writeFile(path.join(root, 'cityride.py'), 'print("updated")\n');
  const prior = makeTask('Edit cityride.py', { path: root }, 'local', { maxTurns: 20, maxMinutes: 5 });
  prior.proposals.push({ path: 'cityride.py', operation: 'edit', status: 'applied' });
  const task = makeTask('Continue the previous task', { path: root }, 'local', { maxTurns: 20, maxMinutes: 5 });
  task.runs = [prior];
  let calls = 0;
  const runner = new AgentRunner(task, { changed: async () => {}, signal: new AbortController().signal, request: async ({ messages }) => {
    assert.ok(!messages.some(m => m.role === 'assistant' && m.content?.startsWith('Recorded tool outcomes only:')));
    const content = ++calls < 3 ? 'Recorded tool outcomes only: {"changes":[]}' : 'The edit was applied to cityride.py.';
    return { choices: [{ finish_reason: 'stop', message: { role: 'assistant', content } }] };
  } });
  await runner.run();
  assert.equal(calls, 3, task.error || task.result);
  assert.equal(task.result, 'The edit was applied to cityride.py.');
});
