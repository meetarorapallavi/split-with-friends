// The maths: who owes what, and who pays whom. No screen code in here.
// All amounts are whole rupees (no paise).
(function (root) {
  'use strict';

  // Split an amount equally between people. When it doesn't divide evenly,
  // the leftover rupees go one each to the first people in the list,
  // so the shares always add up to exactly the amount.
  function splitShares(amount, ids) {
    var n = ids.length;
    var out = {};
    if (!n) return out;
    var base = Math.floor(amount / n);
    var extra = amount - base * n;
    ids.forEach(function (id, i) { out[id] = base + (i < extra ? 1 : 0); });
    return out;
  }

  // Each person's balance: positive = is owed money, negative = owes money.
  function computeBalances(trip) {
    var bal = {};
    trip.friends.forEach(function (f) { bal[f.id] = 0; });
    trip.expenses.forEach(function (e) {
      if (e.paidBy in bal) bal[e.paidBy] += e.amount;
      var shares = splitShares(e.amount, e.splitBetween);
      Object.keys(shares).forEach(function (id) {
        if (id in bal) bal[id] -= shares[id];
      });
    });
    (trip.payments || []).forEach(function (p) {
      if (p.from in bal) bal[p.from] += p.amount; // paid back, owes less
      if (p.to in bal) bal[p.to] -= p.amount;     // received, is owed less
    });
    return bal;
  }

  // The short list of "who pays whom": biggest debtor pays biggest creditor,
  // repeat. Never needs more than (people - 1) payments.
  function settlements(bal) {
    var debtors = [], creditors = [];
    Object.keys(bal).forEach(function (id) {
      if (bal[id] < 0) debtors.push({ id: id, amt: -bal[id] });
      if (bal[id] > 0) creditors.push({ id: id, amt: bal[id] });
    });
    var byBig = function (a, b) { return b.amt - a.amt; };
    debtors.sort(byBig);
    creditors.sort(byBig);
    var out = [], i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      var x = Math.min(debtors[i].amt, creditors[j].amt);
      out.push({ from: debtors[i].id, to: creditors[j].id, amount: x });
      debtors[i].amt -= x;
      creditors[j].amt -= x;
      if (debtors[i].amt === 0) i++;
      if (creditors[j].amt === 0) j++;
    }
    return out;
  }

  function totalSpent(trip) {
    return trip.expenses.reduce(function (s, e) { return s + e.amount; }, 0);
  }

  // Is this a valid amount? Whole rupees, more than 0.
  function checkAmount(text) {
    var s = String(text).trim();
    if (s === '') return { ok: false, error: 'Enter the amount.' };
    var n = Number(s);
    if (!isFinite(n) || n <= 0) return { ok: false, error: 'The amount must be more than ₹0.' };
    if (!Number.isInteger(n)) return { ok: false, error: 'Whole rupees only, no paise.' };
    if (n > 10000000) return { ok: false, error: 'That amount looks too big. Max is ₹1,00,00,000.' };
    return { ok: true, value: n };
  }

  var api = {
    splitShares: splitShares,
    computeBalances: computeBalances,
    settlements: settlements,
    totalSpent: totalSpent,
    checkAmount: checkAmount
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Logic = api;
})(typeof window !== 'undefined' ? window : this);
