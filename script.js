const form = document.getElementById('transaction-form');
const descInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeInput = document.getElementById('type');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('date');
const errorMsg = document.getElementById('error-message');

const listEl = document.getElementById('transaction-list');
const emptyStateEl = document.getElementById('empty-state');
const balanceEl = document.getElementById('total-balance');
const incomeEl = document.getElementById('total-income');
const expenseEl = document.getElementById('total-expense');

// Load saved transactions from localStorage
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Format numbers as INR currency
const formatMoney = (value) => `₹${Number(value).toFixed(2)}`;

// Save current list to localStorage
const saveTransactions = () => {
  localStorage.setItem('transactions', JSON.stringify(transactions));
};

// Update the 3 summary cards
const updateSummary = () => {
  const totalIncome = transactions
    .filter(({ type }) => type === 'income')
    .reduce((sum, { amount }) => sum + amount, 0);

  const totalExpense = transactions
    .filter(({ type }) => type === 'expense')
    .reduce((sum, { amount }) => sum + amount, 0);

  const balance = totalIncome - totalExpense;

  incomeEl.textContent = formatMoney(totalIncome);
  expenseEl.textContent = formatMoney(totalExpense);
  balanceEl.textContent = formatMoney(balance);
};

// Render all transactions to the DOM
const renderTransactions = () => {
  listEl.innerHTML = '';

  if (transactions.length === 0) {
    emptyStateEl.style.display = 'block';
  } else {
    emptyStateEl.style.display = 'none';
  }

  transactions.forEach(({ id, description, amount, type, category, date }) => {
    const li = document.createElement('li');
    li.className = `transaction-item ${type}`;

    const sign = type === 'income' ? '+' : '-';
    const colorClass = type === 'income' ? 'income-text' : 'expense-text';

    li.innerHTML = `
      <div class="tx-details">
        <strong>${description}</strong>
        <span class="tx-meta">${category} • ${date}</span>
      </div>
      <div class="tx-right">
        <span class="amount ${colorClass}">${sign}${formatMoney(amount)}</span>
        <button class="btn-delete" data-id="${id}" aria-label="Delete ${description}">Delete</button>
      </div>
    `;

    listEl.appendChild(li);
  });

  updateSummary();
};

// Handle form submission
form.addEventListener('submit', (event) => {
  event.preventDefault();

  const description = descInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;
  const date = dateInput.value;

  // Validation
  if (!description || !date || Number.isNaN(amount)) {
    errorMsg.textContent = 'Please fill in all fields.';
    return;
  }

  if (amount <= 0) {
    errorMsg.textContent = 'Amount must be a positive number.';
    return;
  }

  errorMsg.textContent = '';

  const newTransaction = {
    id: Date.now(),
    description,
    amount,
    type,
    category,
    date,
  };

  transactions.unshift(newTransaction);
  saveTransactions();
  renderTransactions();
  form.reset();
});

// Handle delete button clicks via event delegation
listEl.addEventListener('click', (event) => {
  if (!event.target.classList.contains('btn-delete')) return;

  const idToDelete = Number(event.target.dataset.id);
  transactions = transactions.filter(({ id }) => id !== idToDelete);

  saveTransactions();
  renderTransactions();
});

// Initial render on page load
renderTransactions();