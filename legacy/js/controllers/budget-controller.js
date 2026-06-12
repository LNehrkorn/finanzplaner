import { B, nextBudgetId } from '../state/budget-state.js';
import { S } from '../state/simulation-state.js';
import { refresh } from './simulation-controller.js';
import { renderBudget } from '../ui/budget-view.js';
import { switchTab } from '../ui/tabs.js';

export function addIncome() {
  B.incomes.push({ id: nextBudgetId(), label: 'Neue Einnahme', amount: 0 });
  renderBudget();
}

export function addExpense() {
  B.expenses.push({ id: nextBudgetId(), label: 'Neue Ausgabe', amount: 0 });
  renderBudget();
}

export function removeIncome(id) {
  if (B.incomes.length <= 1) return;
  B.incomes = B.incomes.filter(i => i.id !== id);
  renderBudget();
}

export function removeExpense(id) {
  B.expenses = B.expenses.filter(e => e.id !== id);
  renderBudget();
}

export function updateItem(collection, id, key, val) {
  const item = collection.find(x => x.id === id);
  if (!item) return;
  if (key === 'amount') item.amount = Math.max(0, parseFloat(val) || 0);
  else if (key === 'label') item.label = val;
  renderBudget();
}

export function transferSavingsToSim() {
  const totalIncome = B.incomes.reduce((s, i) => s + i.amount, 0);
  const totalExpense = B.expenses.reduce((s, e) => s + e.amount, 0);
  const savings = Math.max(0, totalIncome - totalExpense);
  if (savings <= 0) return;

  S.netSalary   = totalIncome;
  S.savingsRate = savings;
  S.etfAmount   = Math.round(savings * 0.8);
  const tgAmt   = savings - S.etfAmount;

  S.hasTg = tgAmt > 0;
  if (S.hasTg) {
    S.tgAmount = tgAmt;
    document.getElementById('tgToggle').checked = true;
    document.getElementById('tgSection').style.display = 'block';
    document.getElementById('tgAmount').value = tgAmt;
  }

  document.getElementById('netSalary').value   = S.netSalary;
  document.getElementById('savingsRate').value  = S.savingsRate;
  document.getElementById('etfAmount').value    = S.etfAmount;

  refresh();
  switchTab('sim');
}
