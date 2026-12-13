# Test results: version 1 (2026-12-13)

## The maths (run `node tests/logic.test.js`): 13 passed, 0 failed
- Equal splits, including amounts that don't divide evenly (₹100 between 3 = ₹34, ₹33, ₹33; shares always add up).
- Balances always add up to zero (random trips).
- "Who pays whom" never needs more than (people − 1) payments and clears everyone (200 random trips, plus the example from the design).
- Amount checks: rejects 0, negatives, paise, empty, text and absurdly large numbers.

## The screens (click-through in a simulated browser): 24 passed, 0 failed
Create trip (with errors for missing name, no friends, duplicate names), empty state, add expense (errors, whole rupees only, uneven split shown), balances ("You are owed ₹66"), expense you are not part of, settle-up, mark as paid and undo, saved in localStorage, reopening returns to the saved trip, unknown trip link shows a friendly message, trip names with HTML are shown as plain text.

## Not yet tested
- On a real phone (layout, tap sizes, keyboard behaviour). Do this next.
- Looking at the screens next to design/*.html in a real browser.
