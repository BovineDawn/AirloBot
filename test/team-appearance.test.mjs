import test from 'node:test';
import assert from 'node:assert/strict';
import { initTeam, updateTeam } from '../electron/team.mjs';
import { botAppearance } from '../shared/bot-appearance.mjs';

test('bot appearance is validated, retained on edits and compatible with older bots', () => {
  const team = initTeam({});
  assert.deepEqual(botAppearance(), { color: 'slate', icon: 'robot' });
  updateTeam(team, 'bot', { name: 'Coder', instructions: 'Write code', appearance: { color: 'blue', icon: 'code' } });
  const bot = team.bots.at(-1);
  assert.deepEqual(bot.appearance, { color: 'blue', icon: 'code' });
  updateTeam(team, 'bot', { id: bot.id, name: 'Coder', instructions: 'Review code' });
  assert.deepEqual(bot.appearance, { color: 'blue', icon: 'code' });
  updateTeam(team, 'bot', { id: bot.id, name: 'Coder', instructions: 'Review code', appearance: { color: '__proto__', icon: '<script>' } });
  assert.deepEqual(bot.appearance, { color: 'slate', icon: 'robot' });
});
