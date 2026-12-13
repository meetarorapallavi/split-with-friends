// Saving and loading.
//  - Trips live ONLINE (Supabase). Every action needs the trip's long code.
//  - This phone only remembers: which trips it has opened, and which friend "I am" in each.
(function (root) {
  'use strict';
  var cfg = root.APP_CONFIG;
  var LOCAL_KEY = 'splitWithFriends.v2';
  var CODE_FORMAT = /^[0-9a-f]{64}$/;

  // ---------- talking to the online database ----------
  function rpc(name, args) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
    return fetch(cfg.supabaseUrl + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: { apikey: cfg.supabaseKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {}),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      return res.text().then(function (text) {
        var body = null;
        try { body = text ? JSON.parse(text) : null; } catch (e) { body = null; }
        if (!res.ok) {
          // P0001 = one of our own plain-English messages from the database rules
          var msg = body && body.code === 'P0001' && body.message ? body.message : 'Something went wrong. Please try again.';
          var err = new Error(msg);
          err.fromRules = !!(body && body.code === 'P0001');
          throw err;
        }
        return body;
      });
    }, function () {
      if (timer) clearTimeout(timer);
      var err = new Error("Can't reach the internet. Check your connection and try again.");
      err.offline = true;
      throw err;
    });
  }

  // The database speaks in snake_case; the screens use the shapes below.
  function mapTrip(j) {
    return {
      id: j.code,
      name: j.name,
      friends: j.friends,
      expenses: j.expenses.map(function (e) {
        return { id: e.id, what: e.what, amount: e.amount, paidBy: e.paid_by, splitBetween: e.split_between, date: e.date };
      }),
      payments: j.payments.map(function (p) {
        return { id: p.id, from: p.from, to: p.to, amount: p.amount, date: p.date };
      })
    };
  }

  function loadTrip(code) {
    if (!CODE_FORMAT.test(code)) return Promise.resolve(null); // not a real code: no need to ask
    return rpc('get_trip', { p_code: code }).then(function (j) { return j ? mapTrip(j) : null; });
  }
  function createTrip(name, people) { return rpc('create_trip', { p_name: name, p_friends: people }); }
  function addFriend(code, name) { return rpc('add_friend', { p_code: code, p_name: name }); }
  function removeFriend(code, id) { return rpc('remove_friend', { p_code: code, p_friend_id: id }); }
  function addExpense(code, e) {
    return rpc('add_expense', { p_code: code, p_what: e.what, p_amount: e.amount, p_paid_by: e.paidBy, p_split: e.split });
  }
  function deleteExpense(code, id) { return rpc('delete_expense', { p_code: code, p_expense_id: id }); }
  function addPayment(code, from, to, amount) {
    return rpc('add_payment', { p_code: code, p_from: from, p_to: to, p_amount: amount });
  }
  function deletePayment(code, id) { return rpc('delete_payment', { p_code: code, p_payment_id: id }); }

  // ---------- what this phone remembers ----------
  function readLocal() {
    try {
      var d = JSON.parse(root.localStorage.getItem(LOCAL_KEY));
      if (d && typeof d.trips === 'object' && Array.isArray(d.order)) return d;
    } catch (e) { /* fall through */ }
    return { trips: {}, order: [] };
  }
  function writeLocal(d) {
    try { root.localStorage.setItem(LOCAL_KEY, JSON.stringify(d)); return true; } catch (e) { return false; }
  }
  function remember(code, name) {
    var d = readLocal();
    if (!d.trips[code]) { d.trips[code] = { name: name, me: null }; d.order.push(code); }
    else d.trips[code].name = name;
    writeLocal(d);
  }
  function forget(code) {
    var d = readLocal();
    delete d.trips[code];
    d.order = d.order.filter(function (c) { return c !== code; });
    writeLocal(d);
  }
  function list() {
    var d = readLocal();
    return d.order.map(function (c) { return { code: c, name: d.trips[c].name }; });
  }
  function getMe(code) { var t = readLocal().trips[code]; return t ? t.me : null; }
  function setMe(code, friendId) {
    var d = readLocal();
    if (!d.trips[code]) { d.trips[code] = { name: '', me: null }; d.order.push(code); }
    d.trips[code].me = friendId;
    writeLocal(d);
  }

  root.Store = {
    loadTrip: loadTrip, createTrip: createTrip, addFriend: addFriend, removeFriend: removeFriend,
    addExpense: addExpense, deleteExpense: deleteExpense, addPayment: addPayment, deletePayment: deletePayment,
    remember: remember, forget: forget, list: list, getMe: getMe, setMe: setMe
  };
})(window);
