// Checks the maths in js/logic.js. Run with:  node tests/logic.test.js
var L = require('../js/logic.js');
var assert = require('assert');
var results = [];

function test(name, fn) {
  try { fn(); results.push('PASS  ' + name); }
  catch (e) { results.push('FAIL  ' + name + '  -> ' + e.message); process.exitCode = 1; }
}
function trip(names, expenses, payments) {
  return {
    friends: names.map(function (n) { return { id: n, name: n }; }),
    expenses: expenses || [], payments: payments || []
  };
}
function sum(o) { return Object.keys(o).reduce(function (s, k) { return s + o[k]; }, 0); }

test('equal split divides evenly', function () {
  assert.deepStrictEqual(L.splitShares(2400, ['a', 'b', 'c', 'd', 'e']), { a: 480, b: 480, c: 480, d: 480, e: 480 });
});
test('uneven split: ₹100 between 3 = 34, 33, 33 and adds up', function () {
  var s = L.splitShares(100, ['a', 'b', 'c']);
  assert.deepStrictEqual(s, { a: 34, b: 33, c: 33 });
  assert.strictEqual(sum(s), 100);
});
test('₹1 between 3 people: one pays it, shares add up', function () {
  var s = L.splitShares(1, ['a', 'b', 'c']);
  assert.strictEqual(sum(s), 1);
});
test('one expense: payer is owed, others owe', function () {
  var b = L.computeBalances(trip(['A', 'B', 'C'], [{ amount: 300, paidBy: 'A', splitBetween: ['A', 'B', 'C'] }]));
  assert.deepStrictEqual(b, { A: 200, B: -100, C: -100 });
});
test('payer not in the split', function () {
  var b = L.computeBalances(trip(['A', 'B'], [{ amount: 500, paidBy: 'A', splitBetween: ['B'] }]));
  assert.deepStrictEqual(b, { A: 500, B: -500 });
});
test('balances always add up to zero (many uneven expenses)', function () {
  var ex = [
    { amount: 101, paidBy: 'A', splitBetween: ['A', 'B', 'C'] },
    { amount: 7, paidBy: 'B', splitBetween: ['A', 'B', 'C', 'D'] },
    { amount: 999, paidBy: 'D', splitBetween: ['B', 'C', 'D'] }
  ];
  assert.strictEqual(sum(L.computeBalances(trip(['A', 'B', 'C', 'D'], ex))), 0);
});
test('settle-up: simple case, one payment', function () {
  var s = L.settlements({ A: 100, B: -100 });
  assert.deepStrictEqual(s, [{ from: 'B', to: 'A', amount: 100 }]);
});
test('settle-up: design example needs 4 payments and clears everyone', function () {
  var bal = { Aarav: 14770, Priya: 5270, Rohan: -4730, Sneha: -5580, Kabir: -9730 };
  var s = L.settlements(bal);
  assert.ok(s.length <= 4);
  var after = Object.assign({}, bal);
  s.forEach(function (p) { after[p.from] += p.amount; after[p.to] -= p.amount; });
  Object.keys(after).forEach(function (k) { assert.strictEqual(after[k], 0); });
});
test('settle-up never needs more than (people - 1) payments', function () {
  for (var round = 0; round < 200; round++) {
    var names = ['A', 'B', 'C', 'D', 'E', 'F'];
    var ex = [];
    for (var i = 0; i < 8; i++) {
      var members = names.filter(function () { return Math.random() < 0.6; });
      if (!members.length) members = ['A'];
      ex.push({ amount: 1 + Math.floor(Math.random() * 5000), paidBy: names[Math.floor(Math.random() * 6)], splitBetween: members });
    }
    var t = trip(names, ex);
    var bal = L.computeBalances(t);
    var s = L.settlements(bal);
    assert.ok(s.length <= names.length - 1, 'too many payments: ' + s.length);
    s.forEach(function (p) { bal[p.from] += p.amount; bal[p.to] -= p.amount; });
    names.forEach(function (n) { assert.strictEqual(bal[n], 0); });
  }
});
test('everyone settled: no payments', function () {
  assert.deepStrictEqual(L.settlements({ A: 0, B: 0 }), []);
});
test('recording a payment updates balances', function () {
  var t = trip(['A', 'B'], [{ amount: 200, paidBy: 'A', splitBetween: ['A', 'B'] }], [{ from: 'B', to: 'A', amount: 100 }]);
  assert.deepStrictEqual(L.computeBalances(t), { A: 0, B: 0 });
});
test('amount check: valid, zero, negative, paise, empty, text, huge', function () {
  assert.deepStrictEqual(L.checkAmount('2400'), { ok: true, value: 2400 });
  assert.strictEqual(L.checkAmount('0').ok, false);
  assert.strictEqual(L.checkAmount('-5').ok, false);
  assert.strictEqual(L.checkAmount('10.50').ok, false);
  assert.strictEqual(L.checkAmount('').ok, false);
  assert.strictEqual(L.checkAmount('abc').ok, false);
  assert.strictEqual(L.checkAmount('99999999999').ok, false);
});
test('total spent', function () {
  assert.strictEqual(L.totalSpent(trip(['A'], [{ amount: 10 }, { amount: 32 }])), 42);
});

console.log(results.join('\n'));
var failed = results.filter(function (r) { return r.indexOf('FAIL') === 0; }).length;
console.log('\n' + (results.length - failed) + ' passed, ' + failed + ' failed');
