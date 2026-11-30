(() => {
  'use strict';

  const items = Array.isArray(window.BUDGET_ITEMS) ? window.BUDGET_ITEMS : [];
  const body = document.querySelector('[data-budget-body]');
  const search = document.querySelector('[data-budget-search]');
  const filter = document.querySelector('[data-budget-filter]');
  const results = document.querySelector('[data-budget-results]');

  if (!body || !search || !filter || !results) return;

  const money = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  });
  const categories = [...new Set(items.map((item) => item.category))];
  const baseItems = items.filter((item) => !item.contingency);
  const baseTotal = baseItems.reduce((sum, item) => sum + item.cost * item.quantity, 0);
  const contingencyTotal = items
    .filter((item) => item.contingency)
    .reduce((sum, item) => sum + item.cost * item.quantity, 0);

  document.querySelector('[data-budget-total]').textContent = money.format(baseTotal);
  document.querySelector('[data-budget-items]').textContent = items.length;
  document.querySelector('[data-budget-categories]').textContent = categories.length;
  document.querySelector('[data-budget-contingency]').textContent = money.format(baseTotal + contingencyTotal);

  categories.forEach((category) => filter.add(new Option(category, category)));

  function makeCell(text, className) {
    const cell = document.createElement('td');
    cell.textContent = text;
    if (className) cell.className = className;
    return cell;
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const visible = items.filter((item) => {
      const matchesCategory = !filter.value || item.category === filter.value;
      const searchable = `${item.category} ${item.name} ${item.source}`.toLowerCase();
      return matchesCategory && (!query || searchable.includes(query));
    });

    const rows = [];
    let previousCategory = '';

    visible.forEach((item) => {
      const row = document.createElement('tr');
      if (item.contingency) row.className = 'budget-contingency-row';

      const categoryLabel = item.category === previousCategory ? '' : item.category;
      previousCategory = item.category;
      row.append(
        makeCell(categoryLabel, 'budget-category'),
        makeCell(item.name, 'budget-name'),
        makeCell(item.unitCostLabel || money.format(item.cost), 'budget-cost'),
        makeCell(item.quantity.toLocaleString('en-US'), 'budget-quantity'),
        makeCell(money.format(item.cost * item.quantity), 'budget-line-total'),
        makeCell(item.source, 'budget-source')
      );
      rows.push(row);
    });

    const showingFullBudget = !query && !filter.value;
    if (showingFullBudget) {
      const totalRow = document.createElement('tr');
      totalRow.className = 'budget-summary-row';
      totalRow.append(
        makeCell(''),
        makeCell('Total', 'budget-summary-label'),
        makeCell(''),
        makeCell(''),
        makeCell(money.format(baseTotal), 'budget-line-total'),
        makeCell('')
      );
      rows.splice(baseItems.length, 0, totalRow);

      const grandTotalRow = document.createElement('tr');
      grandTotalRow.className = 'budget-summary-row budget-grand-total-row';
      grandTotalRow.append(
        makeCell(''),
        makeCell('Total with contingency', 'budget-summary-label'),
        makeCell(''),
        makeCell(''),
        makeCell(money.format(baseTotal + contingencyTotal), 'budget-line-total'),
        makeCell('')
      );
      rows.push(grandTotalRow);
    }

    body.replaceChildren(...rows);
    results.textContent = showingFullBudget
      ? `${baseItems.length} planned items + ${items.length - baseItems.length} contingency`
      : `${visible.length} ${visible.length === 1 ? 'item' : 'items'}`;

    body.closest('table').hidden = !visible.length;
    document.querySelector('.budget-empty')?.remove();
    if (!visible.length) {
      const empty = document.createElement('p');
      empty.className = 'budget-empty';
      empty.textContent = 'No budget items match those filters.';
      document.querySelector('.budget-table-wrap').after(empty);
    }
  }

  search.addEventListener('input', render);
  filter.addEventListener('change', render);
  render();
})();
