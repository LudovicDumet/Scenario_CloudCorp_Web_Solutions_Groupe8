const display = document.getElementById('display');
const history = document.getElementById('history');


function addToHistory(expr, result) {
const row = document.createElement('div');
row.className = 'history-entry';
row.innerHTML = `<span>${expr}</span><strong>= ${result}</strong>`;
history.prepend(row);
}


function insert(val) {
display.value += val;
display.focus();
}


function backspace() {
display.value = display.value.slice(0, -1);
}


function clearAll() {
display.value = '';
}


function computePercent() {
display.value += '/100';
}


async function evaluate() {
const expression = display.value.trim();
if (!expression) return;
try {
const res = await fetch('/api/calc', {
method: 'POST', headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ expression })
});
const data = await res.json();
if (!res.ok) throw new Error(data.error || 'Erreur');
addToHistory(expression, data.result);
display.value = String(data.result);
} catch {
alert('Expression invalide');
}
}


addEventListener('click', (e) => {
const btn = e.target.closest('button');
if (!btn) return;
if (btn.id === 'ac') return clearAll();
if (btn.id === 'del') return backspace();
if (btn.id === 'percent') return computePercent();
if (btn.id === 'equals') return evaluate();
const val = btn.dataset.key; if (val) insert(val);
});


display.addEventListener('keydown', (e) => {
if (e.key === 'Enter') { e.preventDefault(); evaluate(); }
if (e.key === 'Backspace' && !display.selectionStart && !display.selectionEnd) {
}
});