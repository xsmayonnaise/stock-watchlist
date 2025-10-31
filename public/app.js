function showSpinner() {
  document.getElementById('spinner').style.display = 'block';
}
function hideSpinner() {
  document.getElementById('spinner').style.display = 'none';
}

const watchlist = document.getElementById('watchlist');
const hideBtn = document.getElementById('hideWatchlist');

async function fetchWatchlist() {
  showSpinner();
  const res = await fetch('/api/stocks');
  const stocks = await res.json();
  watchlist.innerHTML = '';

  if (!stocks.length) {
    const li = document.createElement('li');
    li.textContent = 'No stocks added yet.';
    li.style.textAlign = 'center';
    watchlist.appendChild(li);
  } else {
    stocks.forEach(stock => {
      const li = document.createElement('li');
      li.textContent = stock.name;
      const delBtn = document.createElement('button');
      delBtn.textContent = 'Delete';
      delBtn.className = 'delete-btn';
      delBtn.onclick = async () => {
        showSpinner();
        await fetch(`/api/stocks/${stock._id}`, { method: 'DELETE' });
        hideSpinner();
        fetchWatchlist();
      };
      li.appendChild(delBtn);
      watchlist.appendChild(li);
    });
  }

  watchlist.style.display = 'block';
  hideBtn.style.display = 'inline';
  hideSpinner();
}

document.getElementById('addStockForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  showSpinner();
  const name = document.getElementById('stockName').value.toUpperCase();

  if (!/^[A-Z]{1,5}$/.test(name)) {
    hideSpinner();
    alert('Stock name must be 1–5 uppercase letters only.');
    return;
  }

  const res = await fetch('/api/stocks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name })
  });

  hideSpinner();

  if (res.status === 409) {
    alert('Stock already exists!');
  } else if (!res.ok) {
    alert('Error adding stock.');
  }

  document.getElementById('stockName').value = '';
  fetchWatchlist();
});

document.getElementById('viewWatchlist').addEventListener('click', fetchWatchlist);

hideBtn.addEventListener('click', () => {
  watchlist.style.display = 'none';
  hideBtn.style.display = 'none';
});
