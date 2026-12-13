let state = JSON.parse(localStorage.getItem('splitmate_data')) || {
  people: ['Yusuf', 'Enver', 'Yakup', 'Arda', 'Gökhan'],
  expenses: []
};

let payerMode = 'single'; // 'single' | 'multi'
let splitMode = 'equal';  // 'equal' | 'hybrid' | 'exact'

function saveState() {
  localStorage.setItem('splitmate_data', JSON.stringify(state));
  renderAll();
}

function addPerson() {
  const input = document.getElementById('personInput');
  const name = input.value.trim();
  if (!name) return;
  if (state.people.some(p => p.toLowerCase() === name.toLowerCase())) {
    alert('Bu isim zaten listede var!');
    return;
  }
  state.people.push(name);
  input.value = '';
  saveState();
}

function removePerson(name) {
  const isUsed = state.expenses.some(e => e.paidBy[name] || e.splitAmong[name]);
  if (isUsed) {
    alert(`${name} mevcut harcamalarda yer alıyor. Önce ilgili harcamayı silmelisin.`);
    return;
  }
  state.people = state.people.filter(p => p !== name);
  saveState();
}

function setPayerMode(mode) {
  payerMode = mode;
  document.getElementById('tabSinglePayer').classList.toggle('active', mode === 'single');
  document.getElementById('tabMultiPayer').classList.toggle('active', mode === 'multi');
  document.getElementById('singlePayerBox').classList.toggle('hidden', mode !== 'single');
  document.getElementById('multiPayerBox').classList.toggle('hidden', mode !== 'multi');
}

function setSplitMode(mode) {
  splitMode = mode;
  document.getElementById('tabEqualSplit').classList.toggle('active', mode === 'equal');
  document.getElementById('tabHybridSplit').classList.toggle('active', mode === 'hybrid');
  document.getElementById('tabExactSplit').classList.toggle('active', mode === 'exact');

  document.getElementById('equalSplitBox').classList.toggle('hidden', mode !== 'equal');
  document.getElementById('hybridSplitBox').classList.toggle('hidden', mode !== 'hybrid');
  document.getElementById('exactSplitBox').classList.toggle('hidden', mode !== 'exact');
  if (mode === 'hybrid') updateHybridPreview();
}

// Karma Fiş Canlı Önizleme (Örn: 262 TL - 72 TL Gökhan = 190 TL Kalan)
function updateHybridPreview() {
  const total = parseFloat(document.getElementById('expAmount').value) || 0;
  let extrasSum = 0;
  document.querySelectorAll('.hybrid-extra-input').forEach(inp => {
    extrasSum += parseFloat(inp.value) || 0;
  });
  const commonCount = document.querySelectorAll('.hybrid-common-check:checked').length;
  const remaining = total - extrasSum;
  const perPerson = commonCount > 0 && remaining > 0 ? (remaining / commonCount) : 0;

  const previewEl = document.getElementById('hybridPreviewText');
  if (total <= 0) {
    previewEl.innerText = 'Önce yukarıya toplam fiş tutarını gir.';
  } else if (remaining < 0) {
    previewEl.innerText = `⚠️ Uyarı: Kişisel ekstralar (${extrasSum} ₺), toplam fişten (${total} ₺) büyük olamaz!`;
  } else {
    previewEl.innerHTML = `Toplam: <b>${total} ₺</b> − Ekstralar: <b>${extrasSum} ₺</b> = Ortak Kalan: <b>${remaining.toFixed(2)} ₺</b> (Kişi başı: <b>${perPerson.toFixed(2)} ₺</b>)`;
  }
}

function addExpense() {
  if (state.people.length < 2) {
    alert('En az 2 kişi eklemelisin.');
    return;
  }

  const title = document.getElementById('expTitle').value.trim() || 'Ortak Harcama';
  const totalAmount = parseFloat(document.getElementById('expAmount').value);

  if (isNaN(totalAmount) || totalAmount <= 0) {
    alert('Geçerli bir toplam fiş tutarı gir.');
    return;
  }

  // 1. Ödeyenleri Hesapla
  let paidBy = {};
  if (payerMode === 'single') {
    const payer = document.getElementById('payerSelect').value;
    paidBy[payer] = totalAmount;
  } else {
    let paidSum = 0;
    document.querySelectorAll('.multi-payer-input').forEach(inp => {
      const val = parseFloat(inp.value) || 0;
      if (val > 0) {
        paidBy[inp.dataset.person] = val;
        paidSum += val;
      }
    });
    if (Math.abs(paidSum - totalAmount) > 0.05) {
      alert(`Ödenen tutarlar toplamı (${paidSum.toFixed(2)} ₺), fiş tutarına (${totalAmount.toFixed(2)} ₺) eşit değil!`);
      return;
    }
  }

  // 2. Bölüşümü Hesapla
  let splitAmong = {};
  let note = '';

  if (splitMode === 'equal') {
    const selected = Array.from(document.querySelectorAll('.equal-check:checked')).map(cb => cb.value);
    if (selected.length === 0) {
      alert('Harcamaya katılan en az 1 kişi seçmelisin.');
      return;
    }
    const share = totalAmount / selected.length;
    selected.forEach(p => splitAmong[p] = share);
    note = `${selected.length} kişiye eşit bölündü`;

  } else if (splitMode === 'hybrid') {
    let extrasSum = 0;
    let extraNotes = [];
    document.querySelectorAll('.hybrid-extra-input').forEach(inp => {
      const val = parseFloat(inp.value) || 0;
      if (val > 0) {
        const p = inp.dataset.person;
        splitAmong[p] = (splitAmong[p] || 0) + val;
        extrasSum += val;
        extraNotes.push(`${p} +${val}₺ ekstra`);
      }
    });

    const remaining = totalAmount - extrasSum;
    if (remaining < -0.01) {
      alert('Kişisel ekstraların toplamı fiş tutarını geçemez!');
      return;
    }

    const commonSelected = Array.from(document.querySelectorAll('.hybrid-common-check:checked')).map(cb => cb.value);
    if (remaining > 0.01 && commonSelected.length === 0) {
      alert('Kalan ortak tutarı bölüşecek en az 1 kişi seçmelisin.');
      return;
    }

    if (remaining > 0.01) {
      const commonShare = remaining / commonSelected.length;
      commonSelected.forEach(p => {
        splitAmong[p] = (splitAmong[p] || 0) + commonShare;
      });
    }
    note = `Kalan ${remaining.toFixed(0)}₺ (${commonSelected.length} kişi ortak)` + (extraNotes.length ? ` • ${extraNotes.join(', ')}` : '');

  } else {
    let splitSum = 0;
    document.querySelectorAll('.exact-split-input').forEach(inp => {
      const val = parseFloat(inp.value) || 0;
      if (val > 0) {
        splitAmong[inp.dataset.person] = val;
        splitSum += val;
      }
    });
    if (Math.abs(splitSum - totalAmount) > 0.05) {
      alert(`Özel payların toplamı (${splitSum.toFixed(2)} ₺), fiş tutarına (${totalAmount.toFixed(2)} ₺) eşit değil!`);
      return;
    }
    note = 'Kişiye özel tutarlarla bölündü';
  }

  state.expenses.push({
    id: Date.now(),
    title,
    amount: totalAmount,
    paidBy,
    splitAmong,
    note
  });

  document.getElementById('expTitle').value = '';
  document.getElementById('expAmount').value = '';
  document.querySelectorAll('.multi-payer-input, .exact-split-input, .hybrid-extra-input').forEach(i => i.value = '');
  saveState();
}

function deleteExpense(id) {
  state.expenses = state.expenses.filter(e => e.id !== id);
  saveState();
}

// ÇEKİRDEK ALGORİTMA + AKILLI YUVARLAMA (5₺ / 10₺ / 1₺)
function calculateSettlements() {
  const step = parseInt(document.getElementById('roundModeSelect').value) || 0;
  const netBalances = {};
  state.people.forEach(p => netBalances[p] = 0);

  state.expenses.forEach(exp => {
    for (const [person, paid] of Object.entries(exp.paidBy)) {
      netBalances[person] = (netBalances[person] || 0) + paid;
    }
    for (const [person, owed] of Object.entries(exp.splitAmong)) {
      netBalances[person] = (netBalances[person] || 0) - owed;
    }
  });

  const debtors = [];
  const creditors = [];

  for (const [person, balance] of Object.entries(netBalances)) {
    if (balance < -0.01) debtors.push({ person, amount: -balance });
    else if (balance > 0.01) creditors.push({ person, amount: balance });
  }

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const transfers = [];
  let i = 0, j = 0;

  while (i < debtors.length && j < creditors.length) {
    const d = debtors[i];
    const c = creditors[j];
    const rawAmount = Math.min(d.amount, c.amount);

    let finalAmount = rawAmount;
    if (step > 0) {
      // En yakın 5'in veya 10'un katına yuvarla (örn: 168.33 -> 170, 163.33 -> 165, 11.67 -> 10)
      finalAmount = Math.round(rawAmount / step) * step;
    } else {
      finalAmount = Math.round(rawAmount * 100) / 100;
    }

    if (finalAmount > 0) {
      transfers.push({
        from: d.person,
        to: c.person,
        amount: finalAmount,
        exact: Math.round(rawAmount * 100) / 100
      });
    }

    d.amount -= rawAmount;
    c.amount -= rawAmount;

    if (d.amount < 0.01) i++;
    if (c.amount < 0.01) j++;
  }

  return transfers;
}

function copyWhatsAppSummary() {
  const transfers = calculateSettlements();
  if (transfers.length === 0) {
    alert('Kopyalanacak bir borç transferi bulunmuyor.');
    return;
  }

  const step = parseInt(document.getElementById('roundModeSelect').value) || 0;
  const total = state.expenses.reduce((sum, e) => sum + e.amount, 0);
  let text = `💸 *Hesap Özeti (Toplam: ${total.toFixed(0)} ₺)*\n`;
  if (step > 0) text += `_(Transferler en yakın ${step} ₺ katına yuvarlanmıştır)_\n`;
  text += `\n📋 *Fişler:*\n`;

  state.expenses.forEach(e => {
    const payers = Object.entries(e.paidBy).map(([k, v]) => `${k} (${v}₺)`).join(', ');
    text += `• *${e.title}*: ${e.amount} ₺ [Ödeyen: ${payers}]\n  _${e.note || ''}_\n`;
  });

  text += `\n✅ *Kim Kime Ne Kadar Atacak:*\n`;
  transfers.forEach(t => {
    const amountStr = step > 0 ? `${t.amount} ₺` : `${t.amount.toFixed(2)} ₺`;
    text += `👉 *${t.from}* ➡️ *${t.to}*: *${amountStr}*\n`;
  });

  navigator.clipboard.writeText(text).then(() => {
    alert('WhatsApp özeti panoya kopyalandı! Gruba yapıştırabilirsin.');
  });
}

function resetAll() {
  if (confirm('Tüm harcamaları sıfırlamak istediğine emin misin?')) {
    state.expenses = [];
    saveState();
  }
}

function renderAll() {
  document.getElementById('personCount').innerText = `${state.people.length} Kişi`;
  document.getElementById('personList').innerHTML = state.people.map(p => `
    <div class="chip">${p} <span class="del" onclick="removePerson('${p}')">×</span></div>
  `).join('');

  document.getElementById('payerSelect').innerHTML = state.people.map(p => `<option value="${p}">${p}</option>`).join('');

  document.getElementById('multiPayerBox').innerHTML = state.people.map(p => `
    <div class="custom-split-row">
      <span>${p} ödedi:</span>
      <input type="number" class="multi-payer-input" data-person="${p}" placeholder="0 ₺" step="0.01" />
    </div>
  `).join('');

  document.getElementById('equalSplitBox').innerHTML = state.people.map(p => `
    <label class="check-item">
      <input type="checkbox" class="equal-check" value="${p}" checked /> ${p}
    </label>
  `).join('');

  document.getElementById('hybridExtrasInputs').innerHTML = state.people.map(p => `
    <div class="custom-split-row">
      <span>${p} kişisel ekstra:</span>
      <input type="number" class="hybrid-extra-input" data-person="${p}" placeholder="0 ₺" step="0.01" oninput="updateHybridPreview()" />
    </div>
  `).join('');

  document.getElementById('hybridCommonChecks').innerHTML = state.people.map(p => `
    <label class="check-item">
      <input type="checkbox" class="hybrid-common-check" value="${p}" checked onchange="updateHybridPreview()" /> ${p}
    </label>
  `).join('');

  document.getElementById('exactSplitBox').innerHTML = state.people.map(p => `
    <div class="custom-split-row">
      <span>${p} payı:</span>
      <input type="number" class="exact-split-input" data-person="${p}" placeholder="0 ₺" step="0.01" />
    </div>
  `).join('');

  const transfers = calculateSettlements();
  const step = parseInt(document.getElementById('roundModeSelect').value) || 0;
  const totalSpent = state.expenses.reduce((sum, e) => sum + e.amount, 0);
  document.getElementById('totalSpentBadge').innerText = `Toplam Harcama: ${totalSpent.toFixed(2)} ₺`;

  const settlementEl = document.getElementById('settlementList');
  if (transfers.length === 0) {
    settlementEl.innerHTML = `<div style="color: var(--muted); font-size: 0.88rem;">Herkes ödeşmiş durumda!</div>`;
  } else {
    settlementEl.innerHTML = transfers.map(t => {
      const displayAmount = step > 0 ? `${t.amount} ₺` : `${t.amount.toFixed(2)} ₺`;
      const subText = step > 0 ? `<div style="font-size:0.72rem; color:var(--muted);">Tam: ${t.exact.toFixed(2)} ₺</div>` : '';
      return `
        <div class="transfer-box">
          <div><strong>${t.from}</strong> <span style="color:var(--muted)">→</span> <strong>${t.to}</strong></div>
          <div style="text-align:right;">
            <div class="transfer-amount">${displayAmount}</div>
            ${subText}
          </div>
        </div>
      `;
    }).join('');
  }

  const historyEl = document.getElementById('expenseHistory');
  if (state.expenses.length === 0) {
    historyEl.innerHTML = `<div style="color: var(--muted); font-size: 0.88rem;">Henüz harcama eklenmedi.</div>`;
  } else {
    historyEl.innerHTML = state.expenses.slice().reverse().map(e => {
      const payers = Object.entries(e.paidBy).map(([k, v]) => `${k}: ${v}₺`).join(', ');
      return `
        <div class="expense-item">
          <div>
            <div style="font-weight: 600;">${e.title} — ${e.amount.toFixed(2)} ₺</div>
            <div class="expense-meta">Ödeyen: ${payers}<br/>${e.note || ''}</div>
          </div>
          <button class="btn-sm btn-danger" onclick="deleteExpense(${e.id})">Sil</button>
        </div>
      `;
    }).join('');
  }
}

renderAll();