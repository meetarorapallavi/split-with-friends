# PRD: Split with friends

## Problem statement
Splitting costs on a group trip is messy. One person pays, others forget, and at the end nobody agrees who owes what. Existing apps need sign-ups and installs, which friends avoid.

## Target users
Friend groups of 3–10 people on trips in India, using phones, who want to settle in rupees without creating accounts.

## User personas
- **Riya, the organiser (28):** plans the trip, pays upfront for most things, wants a fair, quick settle-up.
- **Karan, the casual friend (26):** won't install anything or sign up; just wants to see what he owes.

## User journey
1. Riya creates a trip and names it.
2. She shares the link in the group chat.
3. Friends open the link and add the people on the trip.
4. During the trip, anyone adds an expense: what for, who paid, amount in ₹, who shares it.
5. Anyone checks balances any time.
6. At the end, everyone follows the "who pays whom" list to settle.

## Key pain points
- Remembering who paid for what.
- Doing the maths when not everyone shares every cost.
- Too many payments back and forth at the end.
- Sign-ups and app installs.
- Tiny, hard-to-use screens on a phone.

## Success metrics
- A new trip with 3 friends and 1 expense takes under 2 minutes.
- Over 80% of created trips get at least 3 expenses.
- Balances and settle-up are correct in 100% of test cases.
- The settle-up list never needs more payments than (people − 1).
- Works with no sideways scrolling on a 360px-wide phone.

## MVP scope
**In:** create trip, add friends, add expense (what, who paid, ₹ amount, equal split among chosen people), balances, simplest settle-up list, phone-friendly layout, saved in this browser.

**Out:** login, unequal splits, other currencies, receipts/photos, payments inside the app, notifications.

**Note:** in version 1 the link only works on the device that made the trip. Sharing across phones needs the online step.

## Assumptions
- Everyone in the group trusts each other (no login, anyone with the link can edit).
- Rupees only; equal splits are enough.
- Amounts that don't divide evenly are rounded to the paisa, with the leftover paisa given to one person so totals match.
- Groups are small (under about 15 people, a few hundred expenses).
- Friends open the link on a modern phone browser.

## Features

| Must-have | Nice-to-have |
|---|---|
| Create trip and get a link | Edit/delete an expense with undo |
| Add and remove friends | Unequal splits (by share or amount) |
| Add expense: what, who paid, ₹, who shares | Expense categories and trip total |
| Per-person balance (owed / owes) | Mark a payment as settled |
| Simplest "who pays whom" list | Share settle-up as a chat message |
| Works well on a phone | Dark mode, other currencies |
| Saves in this browser | Online sync (the later step) |
