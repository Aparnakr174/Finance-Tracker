const balance = document.getElementById('balance');
const money_plus = document.getElementById('money-plus');
const money_minus = document.getElementById('money-minus');
const list = document.getElementById('list');
const form = document.getElementById('form');

const text = document.getElementById('text');
const amount = document.getElementById('amount');
const type = document.getElementById('type');

let transactions = [];
const API_URL = 'http://localhost:3000/api/transactions';

// Fetch transactions from the SQLite database API
async function getTransactions() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();
    
    if (data.data) {
      transactions = data.data;
      updateUI();
    }
  } catch (err) {
    console.error('Error fetching transactions from database:', err);
  }
}

// Add transaction to the Database
form.addEventListener('submit', async function(e) {
  e.preventDefault();

  const transactionData = {
    text: text.value,
    amount: +amount.value,
    type: type.value
  };

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(transactionData)
    });
    
    const data = await res.json();
    
    // Add the newly created database record to our array
    transactions.push(data.data);
    updateUI();

    text.value = '';
    amount.value = '';
  } catch (err) {
    console.error('Error adding transaction to database:', err);
  }
});

// Update UI
function updateUI() {
  list.innerHTML = '';
  transactions.forEach(addTransactionDOM);
  updateValues();
}

// Add to DOM
function addTransactionDOM(transaction) {
  const li = document.createElement('li');

  li.classList.add(transaction.type === 'income' ? 'plus' : 'minus');

  li.innerHTML = `
    ${transaction.text} 
    <span>${transaction.type === 'income' ? '+' : '-'}$${transaction.amount}</span>
    <button class="delete-btn" onclick="removeTransaction(${transaction.id})">x</button>
  `;

  list.appendChild(li);
}

// Remove transaction from database
async function removeTransaction(id) {
  try {
    await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    transactions = transactions.filter(t => t.id !== id);
    updateUI();
  } catch (err) {
    console.error('Error deleting transaction from database:', err);
  }
}

// Update balance
function updateValues() {
  const amounts = transactions.map(t =>
    t.type === 'income' ? t.amount : -t.amount
  );

  const total = amounts.reduce((acc, item) => acc + item, 0);
  const income = amounts
    .filter(a => a > 0)
    .reduce((acc, item) => acc + item, 0);
  const expense = amounts
    .filter(a => a < 0)
    .reduce((acc, item) => acc + item, 0);

  balance.innerText = `$${total.toFixed(2)}`;
  money_plus.innerText = `+$${income.toFixed(2)}`;
  money_minus.innerText = `-$${Math.abs(expense).toFixed(2)}`;
}

// Initialize application
getTransactions();
