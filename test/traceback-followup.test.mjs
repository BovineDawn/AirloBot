import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { AgentRunner, makeTask } from '../electron/agents.mjs';
import { tracebackFrames, taskContext, missingCreation } from '../electron/task-context.mjs';

const goal = `Traceback (most recent call last):
  File "C:\\Users\\Fixture\\Desktop\\Test\\Uber Game\\cityride.py", line 480, in <module>
    App()
  File "C:\\Users\\Fixture\\Desktop\\Test\\Uber Game\\cityride.py", line 418, in __init__
    self.car = Car(game=self.game)
  File "C:\\Users\\Fixture\\Desktop\\Test\\Uber Game\\cityride.py", line 183, in __init__
    parent=self.game.scene
AttributeError: 'Game' object has no attribute 'scene'`;

test('tracebacks require a current target edit and supply the reported source lines', async t => {
  const root = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'airlo-trace-')));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  await fs.writeFile(path.join(root, 'cityride.py'), Array.from({ length: 480 }, (_, i) => `# line ${i + 1}`).join('\n'));
  const task = makeTask(goal, { path: root }, 'local', { maxTurns: 20, maxMinutes: 5 });
  const old = makeTask('Fix cityride.py', { path: root }, 'local', { maxTurns: 20, maxMinutes: 5 });
  old.proposals.push({ path: 'cityride.py', operation: 'edit', status: 'applied' });
  old.result = 'Previous turn used project tools. The current file state and review status are provided separately.';
  task.runs = [old];
  assert.equal(tracebackFrames(goal).at(-1).line, 183);
  assert.equal(missingCreation(task, taskContext(task)), true);
  let calls = 0;
  const runner = new AgentRunner(task, { changed: async () => {}, signal: new AbortController().signal, request: async ({ messages }) => {
    assert.ok(!messages.some(m => m.role === 'assistant' && m.content?.startsWith('Previous turn used project tools.')));
    assert.ok(messages.some(m => m.role === 'user' && m.content?.includes('183: # line 183')));
    calls++;
    return { choices: [{ finish_reason: 'stop', message: { role: 'assistant', content: 'Previous turn used project tools. The current file state and review status are provided separately.' } }] };
  } });
  await runner.run();
  assert.ok(calls >= 2, task.error || task.result);
  assert.equal(task.status, 'needs_attention');
  assert.ok(!task.result.startsWith('Previous turn used project tools.'));
});
