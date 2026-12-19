export function assignedBotId(work) {
  return work?.botId || 'lead';
}
export function botForSelection(key, state, fallback = 'lead') {
  if (!state) return fallback;
  const [type, id] = key.split(':');
  const work = type === 'chat' ? state.conversations.find(c => c.id === id)
    : type === 'task' ? state.tasks.find(t => t.id === id) : null;
  return work ? assignedBotId(work) : fallback;
}
export function historyForBot(botId, state) {
  return [
    ...state.conversations.filter(c => assignedBotId(c) === botId).map(c => ({ key: 'chat:' + c.id, title: c.title, date: c.updatedAt })),
    ...state.tasks.filter(t => assignedBotId(t) === botId).map(t => ({ key: 'task:' + t.id, title: t.title || t.goal, date: t.updatedAt }))
  ].sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
}
