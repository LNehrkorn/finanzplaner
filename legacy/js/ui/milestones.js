import { S } from '../state/simulation-state.js';
import { fmt } from '../utils/formatter.js';

function milestoneCard(icon, label, month, color, showJump) {
  if (month === null) {
    return `<div class="mcard" style="border:1px solid var(--border);">
      <div class="mi">${icon}</div><div class="mb"><div class="mlbl">${label}</div>
      <div style="font-size:0.82rem; color:var(--muted); margin-top:3px;">Nicht erreicht (&gt;100 Jahre)</div></div></div>`;
  }
  const yr = Math.floor(month / 12), mo = month % 12 || 12;
  const jumpBtn = showJump && yr !== S.years
    ? `<button class="mjump" style="border:1px solid ${color}66; color:${color};" data-years="${Math.min(yr + 5, 50)}">Im Chart zeigen</button>`
    : '';
  return `<div class="mcard" style="border:1px solid ${color}44;">
    <div class="mi">${icon}</div><div class="mb"><div class="mlbl">${label}</div>
    <div class="myr"><strong style="color:${color}">Jahr ${yr}</strong><span>Monat ${mo}</span>${jumpBtn}</div>
    </div></div>`;
}

export function renderMilestones({ tgCapMonth, divGoalMonth, targetWealthMonth }) {
  const wrap  = document.getElementById('milestonesWrap');
  const cards = [];

  if (S.hasTg && S.hasCap)
    cards.push(milestoneCard('🏦', `Tagesgeld-Ziel (${fmt(S.tgCap)}) erreicht`, tgCapMonth, '#34d399', false));

  if (S.type === 'dist' && S.divThresh) {
    const goalAmt = S.divThreshMode === 'sparrate' ? S.savingsRate : S.divThreshAmt;
    const lbl = S.divThreshMode === 'sparrate'
      ? `Dividenden = Sparrate (${fmt(goalAmt)}/Mo.) — finanz. Unabhängigkeit`
      : `Dividenden-Ziel (${fmt(goalAmt)}/Mo.) erreicht`;
    cards.push(milestoneCard('💸', lbl, divGoalMonth, '#818cf8', false));
  }

  if (S.hasTargetWealth)
    cards.push(milestoneCard('🎯', `Ziel-Vermögen (${fmt(S.targetWealth)}) erreicht`, targetWealthMonth, '#fbbf24', true));

  if (cards.length === 0) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';
  document.getElementById('milestoneCards').innerHTML = cards.join('');

  if (S.hasTargetWealth) {
    document.getElementById('targetHint').textContent = targetWealthMonth !== null
      ? `Erreicht in Jahr ${Math.floor(targetWealthMonth / 12)}, Monat ${targetWealthMonth % 12 || 12}`
      : 'Nicht erreichbar innerhalb von 100 Jahren';
  }
}
