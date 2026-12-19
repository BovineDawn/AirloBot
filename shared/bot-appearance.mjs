export const botColors = { slate: '#68778a', blue: '#4779e8', violet: '#8758d9', pink: '#d64d91', red: '#d34e4e', orange: '#d57832', gold: '#b58a26', green: '#329b68', teal: '#258e9c' };
export const botIcons = ['robot', 'sparkles', 'code', 'search', 'book', 'hammer', 'brain', 'globe', 'zap', 'shield', 'palette', 'rocket'];
export const defaultAppearance = { color: 'slate', icon: 'robot' };
export function botAppearance(value = {}) {
  return { color: Object.hasOwn(botColors, value.color) ? value.color : defaultAppearance.color, icon: botIcons.includes(value.icon) ? value.icon : defaultAppearance.icon };
}
