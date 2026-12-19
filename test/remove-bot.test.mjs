import test from 'node:test';
import assert from 'node:assert/strict';
import { initTeam, updateTeam } from '../electron/team.mjs';

test('custom bots can be removed and their workflows retain a valid bot', () => {
  const team = initTeam({});
  updateTeam(team, 'bot', { name: 'Reviewer', instructions: 'Review changes' });
  const bot = team.bots.at(-1);
  updateTeam(team, 'workflow', { name: 'Review', goal: 'Review project', botId: bot.id });
  assert.throws(() => updateTeam(team, 'bot', { id: 'lead', remove: true }));
  updateTeam(team, 'bot', { id: bot.id, remove: true });
  assert.equal(team.bots.length, 1);
  assert.equal(team.workflows[0].botId, 'lead');
});
