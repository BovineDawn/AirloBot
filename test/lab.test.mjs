import test from 'node:test';
import assert from 'node:assert/strict';
import { labInput, runComparison } from '../electron/lab.mjs';

const team = { bots: [{ id: 'lead', name: 'AirloBot', instructions: 'Coordinate' }, { id: 'review', name: 'Reviewer', instructions: 'Review' }] };
const models = [{ key: 'a', display_name: 'A' }, { key: 'b', display_name: 'B' }];
test('comparison validates selections and runs locally in sequence', async () => {
  assert.throws(() => labInput({ kind: 'benchmark', task: 'x', ids: ['a', 'a'] }, team, models));
  const loads = [], prompts = [];
  const result = await runComparison({ kind: 'workshop', task: 'Review code', ids: ['lead', 'review'] }, {
    team, models, selectedModel: 'a', signal: new AbortController().signal,
    load: async key => loads.push(key), complete: async body => { prompts.push(body.messages[0].content); return { choices: [{ message: { content: 'Result' } }], usage: { completion_tokens: 10 } }; }
  });
  assert.deepEqual(loads, ['a', 'a']);
  assert.deepEqual(prompts, ['Coordinate', 'Review']);
  assert.equal(result.results.length, 2);
  assert.equal(result.results[0].text, 'Result');
});
test('benchmark records individual failures and respects cancellation', async () => {
  const input = { kind: 'benchmark', task: 'Test', ids: ['a', 'b'] };
  const result = await runComparison(input, { team, models, selectedModel: 'a', signal: new AbortController().signal,
    load: async key => { if (key === 'a') throw new Error('Unavailable'); },
    complete: async () => ({ choices: [{ message: { content: 'OK' } }] }) });
  assert.equal(result.results[0].error, 'Unavailable');
  assert.equal(result.results[1].text, 'OK');
  const controller = new AbortController(); controller.abort();
  await assert.rejects(runComparison(input, { team, models, selectedModel: 'a', signal: controller.signal }));
});
