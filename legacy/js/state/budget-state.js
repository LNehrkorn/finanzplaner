let _counter = 100;
export function nextBudgetId() { return ++_counter; }

export const B = {
  incomes: [
    { id: 1, label: 'Netto-Gehalt', amount: 2500 },
  ],
  expenses: [
    { id: 2, label: 'Miete / Nebenkosten', amount: 900 },
    { id: 3, label: 'Lebensmittel', amount: 350 },
    { id: 4, label: 'Transport', amount: 150 },
    { id: 5, label: 'Versicherungen', amount: 180 },
    { id: 6, label: 'Freizeit & Ausgehen', amount: 200 },
    { id: 7, label: 'Sonstiges', amount: 120 },
  ],
};
