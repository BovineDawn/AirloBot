import { randomUUID } from 'node:crypto';
import { botAppearance } from '../shared/bot-appearance.mjs';

export const defaultBots = () => [
  { id: 'lead', name: 'AirloBot', instructions: 'Coordinate work and delegate when useful.' }
];
export function initTeam(state) {
  state.team ||= { bots: defaultBots(), memories: [], workflows: [], schedules: [] };
  state.team.prompts ||= [];
  if (!state.team.rosterMigrated) {
    const old = { builder: ['Builder', 'Focus on implementing clear, maintainable changes.'], researcher: ['Researcher', 'Inspect local project evidence and report findings.'], reviewer: ['Reviewer', 'Look for defects and verify assumptions.'] };
    state.team.bots = state.team.bots.filter(b => !old[b.id] || b.name !== old[b.id][0] || b.instructions !== old[b.id][1]);
    state.team.rosterMigrated = true;
  }
  return state.team;
}
export function updateTeam(team, action, item = {}) {
  const collection = { bot: 'bots', memory: 'memories', workflow: 'workflows', schedule: 'schedules', prompt: 'prompts' }[action];
  if (!collection) throw new Error('Unknown team item.');
  const list = team[collection];
  if (item.remove) {
    if (action === 'bot' && item.id === 'lead') throw new Error('The primary bot cannot be removed.');
    const i = list.findIndex(x => x.id === item.id);
    if (i >= 0) {
      if (action === 'bot') for (const workflow of team.workflows) if (workflow.botId === item.id) workflow.botId = 'lead';
      list.splice(i, 1);
    }
    return;
  }
  const clean = (v, max) => { if (typeof v !== 'string' || !v.trim() || v.length > max) throw new Error('Enter valid text.'); return v.trim(); };
  let value;
  if (action === 'bot') value = { name: clean(item.name, 60), instructions: clean(item.instructions, 4000), ...(item.appearance ? { appearance: botAppearance(item.appearance) } : {}) };
  if (action === 'memory') value = { text: clean(item.text, 2000) };
  if (action === 'prompt') value = { name: clean(item.name, 60), text: clean(item.text, 12000), favorite: item.favorite === true };
  if (action === 'workflow') value = { name: clean(item.name, 60), goal: clean(item.goal, 4000), botId: team.bots.some(b => b.id === item.botId) ? item.botId : 'lead' };
  if (action === 'schedule') {
    if (!team.workflows.some(w => w.id === item.workflowId)) throw new Error('Choose a saved workflow.');
    if (!Number.isInteger(item.minutes) || item.minutes < 15 || item.minutes > 10080) throw new Error('Choose 15–10080 minutes.');
    value = { workflowId: item.workflowId, minutes: item.minutes, enabled: item.enabled === true, nextAt: Date.now() + item.minutes * 60000 };
  }
  const existing = list.find(x => x.id === item.id);
  if (existing) Object.assign(existing, value); else list.push({ id: randomUUID(), ...value });
}
