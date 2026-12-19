import React, { useState } from 'react';
import { Bot, Sparkles, Code, Search, BookOpen, Hammer, Brain, Globe, Zap, Shield, Palette, Rocket, Check } from 'lucide-react';
import { botColors, botIcons, botAppearance } from '../shared/bot-appearance.mjs';

const icons = { robot: Bot, sparkles: Sparkles, code: Code, search: Search, book: BookOpen, hammer: Hammer, brain: Brain, globe: Globe, zap: Zap, shield: Shield, palette: Palette, rocket: Rocket };
export function BotAvatar({ bot, appearance = bot?.appearance, size = 30 }) {
  const a = botAppearance(appearance || {}), Icon = icons[a.icon], color = botColors[a.color];
  return <span className="custom-bot-avatar" aria-hidden="true" style={{ width: size, height: size, '--bot-color': color }}><Icon size={Math.round(size * .62)} strokeWidth={1.8}/></span>;
}
export function AppearancePicker({ value, onChange }) {
  const a = botAppearance(value || {});
  return <fieldset className="appearance-picker"><legend>Bot appearance</legend><div className="appearance-colors" aria-label="Bot color">{Object.entries(botColors).map(([name, color]) => <button type="button" key={name} title={name} aria-label={name + ' color'} aria-pressed={a.color === name} style={{ background: color }} onClick={() => onChange({ ...a, color: name })}>{a.color === name && <Check size={15}/>}</button>)}</div><div className="appearance-icons" aria-label="Bot icon">{botIcons.map(name => { const Icon = icons[name]; return <button type="button" key={name} title={name} aria-label={name + ' icon'} aria-pressed={a.icon === name} onClick={() => onChange({ ...a, icon: name })}><Icon size={19}/></button>; })}</div></fieldset>;
}
export function BotEditor({ bot, onSave, submitLabel, busy, onAssist }) {
  const [name, setName] = useState(bot?.name || ''), [instructions, setInstructions] = useState(bot?.instructions || ''), [appearance, setAppearance] = useState(() => botAppearance(bot?.appearance || {}));
  const [brief, setBrief] = useState(''), [suggestion, setSuggestion] = useState(''), [generating, setGenerating] = useState(false), [error, setError] = useState('');
  async function generate() {
    setGenerating(true); setError('');
    try { setSuggestion(await onAssist(brief)); } catch (e) { setError(e.message); } finally { setGenerating(false); }
  }
  return <form className="team-form" onSubmit={e => { e.preventDefault(); onSave({ ...(bot ? { id: bot.id } : {}), name, instructions, appearance }); }}>
    <div className="bot-editor-preview"><BotAvatar appearance={appearance} size={44}/><strong>{name || 'Bot preview'}</strong></div>
    {onAssist && <details><summary>Build instructions with AI</summary><div className="team-form">
      <label>Describe the bot<textarea rows={3} maxLength={4000} value={brief} onChange={e => setBrief(e.target.value)}/></label>
      <button type="button" className="button secondary" disabled={generating || !brief.trim()} onClick={generate}>{generating ? 'Generating locally…' : 'Suggest instructions'}</button>
      {suggestion && <><label>Suggested instructions<textarea rows={5} maxLength={4000} value={suggestion} onChange={e => setSuggestion(e.target.value)}/></label><button type="button" className="button secondary" onClick={() => { setInstructions(suggestion.slice(0, 4000)); setSuggestion(''); }}>Use instructions</button></>}
      {error && <p className="notice error">{error}</p>}
    </div></details>}
    <label>Bot name<input required maxLength={60} value={name} onChange={e => setName(e.target.value)} placeholder="Name your bot"/></label>
    <AppearancePicker value={appearance} onChange={setAppearance}/>
    <label>Instructions<textarea required maxLength={4000} rows={5} value={instructions} onChange={e => setInstructions(e.target.value)} placeholder="Describe its job and how it should work"/></label>
    <button className="button primary" disabled={busy}>{submitLabel}</button>
  </form>;
}
