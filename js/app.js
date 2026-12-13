// The screens. Uses Logic (maths) and Store (saving).
(function () {
  'use strict';

  var app = document.getElementById('app');
  var data = Store.load();
  var draft = null;      // what is being typed on the create-trip / add-expense screen
  var toastTimer = null;

  // ---------- small helpers ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function rupees(n) { return '₹' + Math.abs(n).toLocaleString('en-IN'); }
  function signed(n) { return (n > 0 ? '+' : n < 0 ? '-' : '') + rupees(n); }
  function initials(name) {
    var p = name.trim().split(/\s+/);
    return ((p[0][0] || '') + (p.length > 1 ? p[p.length - 1][0] : (p[0][1] || ''))).toUpperCase();
  }
  function shortDate(iso) {
    return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function persist() {
    if (!Store.save(data)) toast("Couldn't save. Your browser may be blocking storage.");
  }
  function getTrip(id) { return data.trips[id]; }
  function friend(trip, id) {
    return trip.friends.filter(function (f) { return f.id === id; })[0];
  }
  function label(trip, id) {
    var f = friend(trip, id);
    if (!f) return 'Someone';
    return f.name + (id === trip.meId ? ' (You)' : '');
  }
  function avatarClass(trip, id) {
    var i = trip.friends.findIndex(function (f) { return f.id === id; });
    return 'av' + (Math.max(i, 0) % 5);
  }
  function avatar(trip, id) {
    var f = friend(trip, id);
    return '<div class="avatar ' + avatarClass(trip, id) + '">' + esc(f ? initials(f.name) : '?') + '</div>';
  }
  function categoryEmoji(what) {
    var w = what.toLowerCase();
    if (/(cab|taxi|uber|ola|auto|bus|train|flight|fuel|petrol|diesel|toll|car|bike|scoot)/.test(w)) return '🚕';
    if (/(hotel|stay|villa|room|hostel|resort|airbnb|night)/.test(w)) return '🏨';
    if (/(dinner|lunch|breakfast|food|chai|coffee|cafe|snack|meal|drink|bar|beer|restaurant|shack)/.test(w)) return '🍽️';
    if (/(ticket|entry|show|tour|ride|trek|activity)/.test(w)) return '🎟️';
    return '🧾';
  }

  var ICON = {
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    checkCircle: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
    addCircle: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 11h-4v4h-2v-4H7v-2h4V7h2v4h4v2z',
    tune: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
    personAdd: 'M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
    group: 'M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z',
    arrow: 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z'
  };
  function icon(name, size) {
    var s = size || 22;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + ICON[name] + '"/></svg>';
  }

  // ---------- messages, sheets ----------
  function toast(text) {
    var old = document.getElementById('toast');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast t-label-md';
    el.setAttribute('role', 'status');
    el.textContent = text;
    document.body.appendChild(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.remove(); }, 3500);
  }
  function openSheet(html) {
    closeSheet();
    var el = document.createElement('div');
    el.id = 'sheet';
    el.className = 'scrim';
    el.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(el);
    var first = el.querySelector('input');
    if (first) first.focus();
  }
  function closeSheet() {
    var el = document.getElementById('sheet');
    if (el) el.remove();
  }

  // ---------- routing ----------
  function go(hash) {
    if (location.hash === hash) render(); else location.hash = hash;
  }
  function parseRoute() {
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (parts[0] === 'new') return { name: 'new' };
    if (parts[0] === 'trip' && parts[1]) return { name: parts[2] || 'home', id: parts[1] };
    if (parts[0] === 'trips') return { name: 'trips' };
    return { name: 'start' };
  }

  function render() {
    closeSheet();
    var r = parseRoute();
    window.scrollTo(0, 0);
    if (r.name === 'start') {
      if (!data.order.length) return go('#/new');
      if (data.order.length === 1) return go('#/trip/' + data.order[0]);
      return go('#/trips');
    }
    if (r.name === 'new') return showCreate();
    if (r.name === 'trips') return showTrips();
    var trip = getTrip(r.id);
    if (!trip) return showNotFound();
    if (r.name === 'add') return showAdd(trip);
    if (r.name === 'settle') return showSettle(trip);
    return showHome(trip);
  }

  // ---------- screens ----------
  function topbarPlain(backHref, title, sub) {
    return '<header class="topbar"><div class="topbar-left">' +
      (backHref ? '<button class="btn-icon" data-action="go" data-href="' + backHref + '" aria-label="Back">' + icon('back') + '</button>' : '') +
      '<div class="topbar-text"><p class="t-label-md brand">' + esc(sub) + '</p>' +
      '<h1 class="t-head-md truncate">' + esc(title) + '</h1></div></div></header>';
  }

  function showNotFound() {
    app.innerHTML = topbarPlain('', 'Trip not found', 'Split with friends') +
      '<main class="main"><div class="card"><div class="empty">' +
      '<div class="big">🔍</div><h2 class="t-title-lg">We couldn\'t find this trip</h2>' +
      '<p class="muted">In this first version, trips are saved only on the phone or computer that created them. ' +
      'Opening the link somewhere else won\'t work yet.</p></div></div></main>' +
      '<div class="dock"><button class="btn-primary t-label-lg" data-action="go" data-href="#/">Go to my trips</button></div>';
  }

  function showTrips() {
    var items = data.order.map(function (id) {
      var t = data.trips[id];
      return '<li><button class="row" data-action="go" data-href="#/trip/' + id + '">' +
        '<div class="icon-box">🧳</div><div class="row-main"><span class="t-title-md truncate">' + esc(t.name) + '</span>' +
        '<span class="muted">' + plural(t.friends.length, 'friend', 'friends') + '</span></div>' +
        '<div class="row-end"><span class="t-title-md num">' + rupees(Logic.totalSpent(t)) + '</span></div></button></li>';
    }).join('');
    app.innerHTML = topbarPlain('', 'My trips', 'Split with friends') +
      '<main class="main"><section class="section"><ul class="list">' + items + '</ul></section></main>' +
      '<div class="dock"><button class="btn-primary t-label-lg" data-action="go" data-href="#/new">' + icon('addCircle') + 'Create a trip</button></div>';
  }

  // --- Create a trip ---
  function showCreate() {
    if (!draft || draft.kind !== 'trip') draft = { kind: 'trip', name: '', me: '', friends: [] };
    var back = data.order.length ? '#/' : '';
    app.innerHTML = topbarPlain(back, 'Create a trip', 'Split with friends') +
      '<main class="main">' +
      '<section class="card">' +
      '<label class="field"><span class="t-label-md">Trip name</span>' +
      '<input class="input" data-field="name" maxlength="40" placeholder="e.g. Goa Monsoon Trip" value="' + esc(draft.name) + '" autocomplete="off">' +
      '<span class="hint">Everyone in the trip sees this name</span></label>' +
      '<label class="field"><span class="t-label-md">Your name</span>' +
      '<input class="input" data-field="me" maxlength="30" placeholder="e.g. Aarav" value="' + esc(draft.me) + '" autocomplete="off"></label>' +
      '</section>' +
      '<section class="section"><div class="section-head"><h2 class="t-title-lg">Add friends</h2>' +
      '<span class="muted" id="count"></span></div>' +
      '<div class="add-row"><input class="input" id="friendInput" data-field="friend" maxlength="30" placeholder="Friend\'s name" autocomplete="off">' +
      '<button class="btn-secondary t-label-lg" data-action="draft-add-friend">' + icon('personAdd', 20) + 'Add</button></div>' +
      '<ul class="list" id="friendList"></ul></section>' +
      '</main>' +
      '<div class="dock"><div class="msg" id="err" role="alert"></div>' +
      '<button class="btn-primary t-label-lg" data-action="create-trip">' + icon('checkCircle') + 'Create trip</button></div>';
    drawDraftFriends();
  }
  function drawDraftFriends() {
    var rows = '<li><div class="row row-short">' +
      '<div class="avatar av0">' + esc(draft.me.trim() ? initials(draft.me) : 'YO') + '</div>' +
      '<div class="row-main"><span class="t-title-md truncate">' + esc(draft.me.trim() || 'You') + ' (You)</span>' +
      '<span class="muted">Trip organiser</span></div></div></li>';
    draft.friends.forEach(function (name, i) {
      rows += '<li><div class="row row-short"><div class="avatar av' + ((i + 1) % 5) + '">' + esc(initials(name)) + '</div>' +
        '<div class="row-main"><span class="t-title-md truncate">' + esc(name) + '</span></div>' +
        '<button class="rm" data-action="draft-remove-friend" data-i="' + i + '" aria-label="Remove ' + esc(name) + '">' + icon('close', 20) + '</button></div></li>';
    });
    document.getElementById('friendList').innerHTML = rows;
    document.getElementById('count').textContent = plural(draft.friends.length + 1, 'person', 'people') + ' in the trip';
  }
  function nameTaken(names, name) {
    return names.some(function (n) { return n.trim().toLowerCase() === name.trim().toLowerCase(); });
  }
  function draftAddFriend() {
    var input = document.getElementById('friendInput');
    var name = input.value.trim().replace(/\s+/g, ' ');
    var err = document.getElementById('err');
    if (!name) { err.textContent = "Type your friend's name first."; input.focus(); return; }
    if (nameTaken(draft.friends.concat([draft.me]), name)) { err.textContent = name + ' is already in the trip.'; return; }
    err.textContent = '';
    draft.friends.push(name);
    input.value = '';
    input.focus();
    drawDraftFriends();
  }
  function createTrip() {
    var err = document.getElementById('err');
    var name = draft.name.trim(), me = draft.me.trim().replace(/\s+/g, ' ');
    // anything typed in the friend box but not yet added
    var pending = document.getElementById('friendInput').value.trim();
    if (pending && !nameTaken(draft.friends.concat([me]), pending)) draft.friends.push(pending);
    if (!name) { err.textContent = 'Give your trip a name.'; return; }
    if (!me) { err.textContent = 'Type your name.'; return; }
    if (nameTaken(draft.friends, me)) { err.textContent = 'Your name is also in the friends list. Please use different names.'; return; }
    if (!draft.friends.length) { err.textContent = 'Add at least one friend to split with.'; return; }
    var people = [me].concat(draft.friends).map(function (n) { return { id: Store.newId(), name: n }; });
    var trip = {
      id: Store.newId(), name: name, meId: people[0].id, createdAt: new Date().toISOString(),
      friends: people, expenses: [], payments: []
    };
    data.trips[trip.id] = trip;
    data.order.push(trip.id);
    persist();
    draft = null;
    go('#/trip/' + trip.id);
  }

  // --- Trip home ---
  function showHome(trip) {
    var bal = Logic.computeBalances(trip);
    var total = Logic.totalSpent(trip);
    var mine = bal[trip.meId] || 0;
    var n = trip.friends.length;
    var mineText = mine > 0 ? 'You are owed ' + rupees(mine) : mine < 0 ? 'You owe ' + rupees(mine) : 'You are all settled';
    var mineCls = mine < 0 ? 'owes' : 'owed';
    var empty = !trip.expenses.length;
    var canAdd = n >= 2;

    var tiles = trip.friends.map(function (f) {
      var b = bal[f.id];
      var pill = b === 0 ? '<span class="pill pill-sm t-label-sm">Settled</span>' :
        b > 0 ? '<span class="pill pill-sm t-label-sm">Owed</span>' : '<span class="pill pill-sm pill-err t-label-sm">Owes</span>';
      return '<button class="tile" data-action="friend" data-id="' + f.id + '"><div class="tile-top">' + avatar(trip, f.id) + pill + '</div>' +
        '<div><p class="t-title-md truncate">' + esc(f.name) + (f.id === trip.meId ? ' (You)' : '') + '</p>' +
        '<p class="t-title-lg num ' + (b < 0 ? 'owes' : 'owed') + '">' + (b === 0 ? '₹0' : signed(b)) + '</p></div></button>';
    }).join('') +
      '<button class="tile tile-add" data-action="open-add-friend">' + icon('personAdd') + '<span class="t-label-md">Add friend</span></button>';

    var rows = trip.expenses.slice().reverse().map(function (e) {
      var share = Logic.splitShares(e.amount, e.splitBetween)[trip.meId] || 0;
      var effect = (e.paidBy === trip.meId ? e.amount : 0) - share;
      var effText = (e.paidBy !== trip.meId && !share) ? '<span class="t-label-md muted">Not in split</span>' :
        '<span class="t-label-md num ' + (effect < 0 ? 'owes' : 'owed') + '">' + signed(effect) + '</span>';
      return '<li><button class="row" data-action="expense" data-id="' + e.id + '">' +
        '<div class="icon-box">' + categoryEmoji(e.what) + '</div>' +
        '<div class="row-main"><span class="t-title-md truncate">' + esc(e.what) + '</span>' +
        '<span class="muted truncate">Paid by ' + esc(label(trip, e.paidBy)) + ' · ' + shortDate(e.date) + '</span></div>' +
        '<div class="row-end"><span class="t-title-md num">' + rupees(e.amount) + '</span>' + effText + '</div></button></li>';
    }).join('');

    var body;
    if (empty) {
      body = '<section class="card"><div class="empty"><div class="big">🧾</div>' +
        '<h2 class="t-title-lg">No expenses yet</h2>' +
        '<p class="muted">' + (canAdd ? 'Add your first cab, chai stop, or stay bill to start splitting with friends.' :
          'Add at least one friend first, then you can start adding expenses.') + '</p></div></section>';
    } else {
      body = '<section class="section"><div class="section-head"><h2 class="t-title-lg">Expenses</h2>' +
        '<span class="muted">' + plural(trip.expenses.length, 'entry', 'entries') + '</span></div><ul class="list">' + rows + '</ul></section>';
    }

    app.innerHTML =
      '<header class="topbar"><div class="topbar-left"><div class="logo">₹</div><div class="topbar-text">' +
      '<p class="t-label-md brand">Split with friends</p><h1 class="t-head-md truncate">' + esc(trip.name) + '</h1></div></div>' +
      '<button class="btn-icon" data-action="menu" aria-label="Trip settings">' + icon('tune') + '</button></header>' +
      '<main class="main">' +
      '<article class="card"><div class="card-row"><div><p class="muted">Total trip spent</p>' +
      '<p class="t-display num">' + rupees(total) + '</p></div>' +
      '<span class="pill t-label-md">' + icon('group', 15) + plural(n, 'friend', 'friends') + '</span></div>' +
      '<div class="card-foot"><div><p class="muted">Your net balance (' + esc(friend(trip, trip.meId).name) + ')</p>' +
      '<p class="t-title-lg num ' + mineCls + '">' + (empty ? 'Everyone is all settled at ₹0' : mineText) + '</p></div>' +
      (empty ? '' : '<button class="btn-secondary t-label-lg" data-action="go" data-href="#/trip/' + trip.id + '/settle">Settle up</button>') +
      '</div></article>' +
      '<section class="section"><div class="section-head"><h2 class="t-title-lg">Each person\'s balance</h2>' +
      (empty ? '' : '<span class="muted num">' + rupees(Math.round(total / n)) + ' / person</span>') + '</div>' +
      '<div class="tiles">' + tiles + '</div></section>' +
      body + '</main>' +
      '<div class="dock"><button class="btn-primary t-label-lg"' + (canAdd ? '' : ' disabled') + ' data-action="go" data-href="#/trip/' + trip.id + '/add">' +
      icon('addCircle') + (empty ? 'Add first expense' : 'Add expense') + '</button></div>';
  }

  // --- Add expense ---
  function showAdd(trip) {
    if (trip.friends.length < 2) return go('#/trip/' + trip.id);
    if (!draft || draft.kind !== 'expense' || draft.tripId !== trip.id) {
      draft = { kind: 'expense', tripId: trip.id, what: '', amount: '', paidBy: trip.meId,
        split: trip.friends.map(function (f) { return f.id; }) };
    }
    app.innerHTML =
      '<header class="topbar"><div class="topbar-left"><button class="btn-icon" data-action="cancel-expense" aria-label="Close">' + icon('close') + '</button>' +
      '<div class="topbar-text"><p class="t-label-md brand truncate">' + esc(trip.name) + '</p><h1 class="t-head-md">Add expense</h1></div></div></header>' +
      '<main class="main">' +
      '<section class="card">' +
      '<label class="field"><span class="t-label-md">What was it for?</span>' +
      '<input class="input" data-field="what" maxlength="50" placeholder="e.g. Dinner, Cab, Hotel" value="' + esc(draft.what) + '" autocomplete="off"></label>' +
      '<label class="field"><span class="t-label-md">Amount in rupees</span>' +
      '<div class="money-wrap"><span class="rs t-head-md" aria-hidden="true">₹</span>' +
      '<input class="input input-money num" data-field="amount" type="number" inputmode="numeric" min="1" step="1" placeholder="0" value="' + esc(draft.amount) + '"></div></label>' +
      '</section>' +
      '<section class="section"><h2 class="t-title-lg">Who paid?</h2><div class="chips" id="payers"></div></section>' +
      '<section class="section"><div class="section-head"><h2 class="t-title-lg">Split equally between</h2>' +
      '<span class="t-label-md brand num" id="perPerson"></span></div><ul class="list" id="splitList"></ul></section>' +
      '</main>' +
      '<div class="dock"><div class="msg" id="err" role="alert"></div>' +
      '<button class="btn-primary t-label-lg" id="saveBtn" data-action="save-expense">' + icon('checkCircle') + '<span id="saveLabel"></span></button></div>';
    drawExpenseParts(trip);
  }
  function drawExpenseParts(trip) {
    var amt = Logic.checkAmount(draft.amount);
    var ids = trip.friends.map(function (f) { return f.id; }).filter(function (id) { return draft.split.indexOf(id) !== -1; });
    var shares = amt.ok ? Logic.splitShares(amt.value, ids) : {};

    document.getElementById('payers').innerHTML = trip.friends.map(function (f) {
      var on = f.id === draft.paidBy;
      return '<button class="chip' + (on ? ' on' : '') + '" data-action="set-payer" data-id="' + f.id + '" aria-pressed="' + on + '">' +
        (on ? icon('check', 18) : '') + esc(label(trip, f.id)) + '</button>';
    }).join('');

    document.getElementById('splitList').innerHTML = trip.friends.map(function (f) {
      var on = ids.indexOf(f.id) !== -1;
      return '<li><label class="row row-short" style="cursor:pointer"><input type="checkbox" class="check" data-action="toggle-split" data-id="' + f.id + '"' + (on ? ' checked' : '') + '>' +
        '<span class="row-main t-title-md truncate">' + esc(label(trip, f.id)) + '</span>' +
        '<span class="t-label-md muted num">' + (on && amt.ok ? rupees(shares[f.id]) : '') + '</span></label></li>';
    }).join('');

    var pp = document.getElementById('perPerson');
    if (amt.ok && ids.length) {
      var even = amt.value % ids.length === 0;
      pp.textContent = (even ? '' : 'about ') + rupees(Math.floor(amt.value / ids.length)) + ' / person';
    } else pp.textContent = '';

    document.getElementById('saveLabel').textContent = amt.ok ? 'Save ' + rupees(amt.value) + ' expense' : 'Save expense';
  }
  function saveExpense(trip) {
    var err = document.getElementById('err');
    var what = draft.what.trim().replace(/\s+/g, ' ');
    var amt = Logic.checkAmount(draft.amount);
    var ids = trip.friends.map(function (f) { return f.id; }).filter(function (id) { return draft.split.indexOf(id) !== -1; });
    if (!what) { err.textContent = 'Say what it was for.'; return; }
    if (!amt.ok) { err.textContent = amt.error; return; }
    if (!ids.length) { err.textContent = 'Pick at least one person to split between.'; return; }
    trip.expenses.push({
      id: Store.newId(), what: what, amount: amt.value, paidBy: draft.paidBy,
      splitBetween: ids, date: new Date().toISOString()
    });
    persist();
    draft = null;
    go('#/trip/' + trip.id);
    toast('Expense added');
  }

  // --- Settle up ---
  function showSettle(trip) {
    var bal = Logic.computeBalances(trip);
    var list = Logic.settlements(bal);
    var cards = list.map(function (p, i) {
      var sub = p.to === trip.meId ? 'To you' : p.from === trip.meId ? 'From you' : 'Group transfer';
      var from = esc(friend(trip, p.from).name) + ' pays ';
      var to = esc(friend(trip, p.to).name);
      return '<li class="row pay" style="align-items:stretch">' +
        '<div class="pay-people">' + avatar(trip, p.from) + icon('arrow', 20) + avatar(trip, p.to) +
        '<div class="pay-amount t-title-lg num">' + rupees(p.amount) + '</div></div>' +
        '<div><p class="t-title-md">' + from + to + '</p><p class="muted">' + sub + '</p></div>' +
        '<button class="btn-secondary t-label-lg" data-action="pay" data-i="' + i + '">' + icon('checkCircle', 20) + 'Mark as paid</button></li>';
    }).join('');

    var paid = (trip.payments || []).map(function (p) {
      return '<li><div class="row row-short"><div class="row-main"><span class="t-title-md truncate">' + esc(label(trip, p.from)) + ' paid ' + esc(label(trip, p.to)) + '</span>' +
        '<span class="muted">' + shortDate(p.date) + '</span></div>' +
        '<div class="row-end"><span class="t-title-md num">' + rupees(p.amount) + '</span></div>' +
        '<button class="btn-text t-label-md" data-action="undo-pay" data-id="' + p.id + '">Undo</button></div></li>';
    }).join('');

    app.innerHTML = topbarPlain('#/trip/' + trip.id, 'Settle up', trip.name) +
      '<main class="main">' +
      '<article class="card" style="background:var(--secondary-container);border-color:transparent">' +
      '<p class="t-label-md" style="color:var(--on-secondary-container)">Simplest way to settle</p>' +
      '<p class="t-head-md">' + (list.length ? plural(list.length, 'payment', 'payments') + ' clear all debts' : 'Everyone is all settled') + '</p></article>' +
      (list.length ? '<section class="section"><h2 class="t-title-lg">Who pays whom</h2><ul class="list">' + cards + '</ul></section>' :
        '<section class="card"><div class="empty"><div class="big">🎉</div><p class="muted">Nobody owes anybody anything.</p></div></section>') +
      (paid ? '<section class="section"><h2 class="t-title-lg">Payments recorded</h2><ul class="list">' + paid + '</ul></section>' : '') +
      '</main>';
    app.dataset.settle = JSON.stringify(list);
  }

  // ---------- sheets ----------
  function openMenu(trip) {
    openSheet('<h2 class="t-title-lg">' + esc(trip.name) + '</h2>' +
      '<button class="btn-secondary t-label-lg" style="width:100%" data-action="copy-link">Copy trip link</button>' +
      '<button class="btn-secondary t-label-lg" style="width:100%" data-action="go" data-href="#/trips">All my trips</button>' +
      '<button class="btn-secondary t-label-lg" style="width:100%" data-action="go" data-href="#/new">Create another trip</button>' +
      '<button class="btn-danger t-label-lg" data-action="delete-trip">Delete this trip</button>' +
      '<button class="btn-text t-label-lg" data-action="close-sheet">Close</button>');
  }
  function openAddFriend() {
    openSheet('<h2 class="t-title-lg">Add a friend</h2>' +
      '<label class="field"><span class="t-label-md">Friend\'s name</span>' +
      '<input class="input" id="newFriend" maxlength="30" placeholder="e.g. Priya" autocomplete="off"></label>' +
      '<div class="msg" id="sheetErr" role="alert"></div>' +
      '<button class="btn-primary t-label-lg" data-action="save-friend">' + icon('personAdd', 20) + 'Add friend</button>' +
      '<button class="btn-text t-label-lg" data-action="close-sheet">Cancel</button>');
  }
  function openFriend(trip, id) {
    var f = friend(trip, id), b = Logic.computeBalances(trip)[id];
    var used = trip.expenses.some(function (e) { return e.paidBy === id || e.splitBetween.indexOf(id) !== -1; }) ||
      (trip.payments || []).some(function (p) { return p.from === id || p.to === id; });
    var text = b > 0 ? 'is owed ' + rupees(b) : b < 0 ? 'owes ' + rupees(b) : 'is all settled';
    openSheet('<div class="pay-people">' + avatar(trip, id) + '<div><h2 class="t-title-lg">' + esc(label(trip, id)) + '</h2>' +
      '<p class="muted">' + text + '</p></div></div>' +
      (id === trip.meId ? '<p class="muted">This is you, the trip organiser.</p>' :
        used ? '<p class="muted">Can\'t be removed because they are part of an expense. Delete those expenses first.</p>' :
          '<button class="btn-danger t-label-lg" data-action="remove-friend" data-id="' + id + '">Remove ' + esc(f.name) + '</button>') +
      '<button class="btn-text t-label-lg" data-action="close-sheet">Close</button>');
  }
  function openExpense(trip, id) {
    var e = trip.expenses.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    var shares = Logic.splitShares(e.amount, e.splitBetween);
    var lines = e.splitBetween.map(function (pid) {
      return '<div class="detail-line"><span>' + esc(label(trip, pid)) + '</span><span class="num">' + rupees(shares[pid]) + '</span></div>';
    }).join('');
    openSheet('<div><h2 class="t-title-lg">' + esc(e.what) + '</h2>' +
      '<p class="muted">' + rupees(e.amount) + ' · paid by ' + esc(label(trip, e.paidBy)) + ' · ' + shortDate(e.date) + '</p></div>' +
      '<div class="card" style="padding:12px 16px;gap:0">' + lines + '</div>' +
      '<button class="btn-danger t-label-lg" data-action="delete-expense" data-id="' + id + '">Delete this expense</button>' +
      '<button class="btn-text t-label-lg" data-action="close-sheet">Close</button>');
  }

  // ---------- clicks ----------
  function currentTrip() { return getTrip(parseRoute().id); }

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-action]');
    if (!el || el.type === 'checkbox') return;
    var a = el.dataset.action, trip = currentTrip();
    if (a === 'go') return go(el.dataset.href);
    if (a === 'close-sheet') return closeSheet();
    if (a === 'draft-add-friend') return draftAddFriend();
    if (a === 'draft-remove-friend') { draft.friends.splice(Number(el.dataset.i), 1); return drawDraftFriends(); }
    if (a === 'create-trip') return createTrip();
    if (a === 'menu') return openMenu(trip);
    if (a === 'open-add-friend') return openAddFriend();
    if (a === 'friend') return openFriend(trip, el.dataset.id);
    if (a === 'expense') return openExpense(trip, el.dataset.id);
    if (a === 'copy-link') {
      var done = function () { closeSheet(); toast('Link copied. In this first version it only works on this device.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(done, done); else done();
      return;
    }
    if (a === 'save-friend') {
      var input = document.getElementById('newFriend'), err = document.getElementById('sheetErr');
      var name = input.value.trim().replace(/\s+/g, ' ');
      if (!name) { err.textContent = "Type your friend's name first."; return; }
      if (nameTaken(trip.friends.map(function (f) { return f.name; }), name)) { err.textContent = name + ' is already in the trip.'; return; }
      trip.friends.push({ id: Store.newId(), name: name });
      persist(); closeSheet(); showHome(trip); return toast(name + ' added');
    }
    if (a === 'remove-friend') {
      trip.friends = trip.friends.filter(function (f) { return f.id !== el.dataset.id; });
      persist(); closeSheet(); return showHome(trip);
    }
    if (a === 'delete-expense') {
      if (!confirm('Delete this expense? Balances will update.')) return;
      trip.expenses = trip.expenses.filter(function (x) { return x.id !== el.dataset.id; });
      persist(); closeSheet(); return showHome(trip);
    }
    if (a === 'delete-trip') {
      if (!confirm('Delete "' + trip.name + '" and all its expenses? This cannot be undone.')) return;
      delete data.trips[trip.id];
      data.order = data.order.filter(function (id) { return id !== trip.id; });
      persist(); closeSheet(); return go('#/');
    }
    if (a === 'cancel-expense') { draft = null; return go('#/trip/' + trip.id); }
    if (a === 'set-payer') { draft.paidBy = el.dataset.id; return drawExpenseParts(trip); }
    if (a === 'save-expense') return saveExpense(trip);
    if (a === 'pay') {
      var p = JSON.parse(app.dataset.settle)[Number(el.dataset.i)];
      if (!confirm('Record that ' + label(trip, p.from) + ' paid ' + label(trip, p.to) + ' ' + rupees(p.amount) + '?')) return;
      trip.payments = trip.payments || [];
      trip.payments.push({ id: Store.newId(), from: p.from, to: p.to, amount: p.amount, date: new Date().toISOString() });
      persist(); return showSettle(trip);
    }
    if (a === 'undo-pay') {
      trip.payments = trip.payments.filter(function (x) { return x.id !== el.dataset.id; });
      persist(); return showSettle(trip);
    }
  });

  // checkboxes (who shares the expense)
  document.addEventListener('change', function (ev) {
    var el = ev.target;
    if (el.dataset.action !== 'toggle-split' || !draft) return;
    var i = draft.split.indexOf(el.dataset.id);
    if (el.checked && i === -1) draft.split.push(el.dataset.id);
    if (!el.checked && i !== -1) draft.split.splice(i, 1);
    drawExpenseParts(currentTrip());
  });

  // typing
  document.addEventListener('input', function (ev) {
    var el = ev.target, f = el.dataset.field;
    if (!f || !draft) return;
    var err = document.getElementById('err');
    if (err) err.textContent = '';
    if (draft.kind === 'trip') {
      if (f === 'name') draft.name = el.value;
      if (f === 'me') { draft.me = el.value; drawDraftFriends(); }
    } else if (draft.kind === 'expense') {
      if (f === 'what') draft.what = el.value;
      if (f === 'amount') { draft.amount = el.value; drawExpenseParts(currentTrip()); }
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') closeSheet();
    if (ev.key !== 'Enter') return;
    if (ev.target.id === 'friendInput') { ev.preventDefault(); draftAddFriend(); }
    if (ev.target.id === 'newFriend') { ev.preventDefault(); document.querySelector('[data-action="save-friend"]').click(); }
  });

  window.addEventListener('hashchange', render);
  render();
})();
