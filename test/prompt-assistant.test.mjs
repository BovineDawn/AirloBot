import test from 'node:test';
import assert from 'node:assert/strict';
import { assistantRequest, cleanSuggestion } from '../electron/prompt-assistant.mjs';
import { initTeam, updateTeam } from '../electron/team.mjs';

test('prompt requests validate modes and keep drafts separate from instructions', () => {
  const r = assistantRequest({ text: 'Fix the app', mode: 'project' });
  assert.equal(r.messages[1].content, 'Fix the app');
  assert.throws(() => assistantRequest({ text: '', mode: 'polish' }));
  assert.throws(() => assistantRequest({ text: 'x', mode: 'unknown' }));
  assert.throws(() => cleanSuggestion({ choices: [{ finish_reason: 'length', message: { content: 'partial' } }] }));
  assert.equal(cleanSuggestion({ choices: [{ message: { content: '  Better prompt  ' } }] }), 'Better prompt');
});
test('local prompt templates can be saved, favorited and removed', () => {
  const team = initTeam({});
  updateTeam(team, 'prompt', { name: 'Review', text: 'Review {file}' });
  const p = team.prompts[0];
  updateTeam(team, 'prompt', { ...p, favorite: true });
  assert.equal(p.favorite, true);
  updateTeam(team, 'prompt', { id: p.id, remove: true });
  assert.equal(team.prompts.length, 0);
});
