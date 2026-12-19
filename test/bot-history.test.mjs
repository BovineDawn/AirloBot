import test from 'node:test';
import assert from 'node:assert/strict';
import { botForSelection, historyForBot } from '../shared/bot-history.mjs';

test('history follows the assigned bot across creation, selection and reload', () => {
  const state = {
    conversations: [{ id: 'old', botId: 'research', title: 'Research' }, { id: 'new', botId: 'writer', title: 'Writing' }, { id: 'legacy', title: 'Old chat' }],
    tasks: [{ id: 'task', botId: 'research', goal: 'Inspect' }]
  };
  assert.equal(botForSelection('chat:old', state, 'writer'), 'research');
  assert.equal(botForSelection('task:task', state, 'writer'), 'research');
  assert.equal(botForSelection('chat:legacy', state, 'writer'), 'lead');
  assert.deepEqual(historyForBot('research', state).map(x => x.key), ['chat:old', 'task:task']);
  assert.deepEqual(historyForBot('writer', state).map(x => x.key), ['chat:new']);
  assert.equal(botForSelection('new:chat', state, 'writer'), 'writer');
});
