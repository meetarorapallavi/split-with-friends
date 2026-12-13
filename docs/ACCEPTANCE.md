# Acceptance checks: Split with friends

The app is ready when all of these pass. Amounts are whole rupees.

1. **Create a trip.** When I open the app with no trips, type the trip name "Goa", my name "Asha", add friends Ravi and Meera, and tap Create trip, I should see the Goa trip page with "3 friends", ₹0 spent, and everyone settled.

2. **Empty trip.** When I open a trip that has no expenses, I should see "No expenses yet", a button "Add first expense", and no "Settle up" button.

3. **Add an expense.** When I tap Add expense, type "Hotel", enter 3000, choose Asha as the payer and leave all three friends ticked, and tap Save, I should see Hotel ₹3,000 in the list, total spent ₹3,000, and Asha owed ₹2,000.

4. **The main example.** With trip "Goa" and friends Asha, Ravi, Meera: Asha pays 3000 for the hotel and Ravi pays 600 for dinner, both split between all three. When I open Settle up, I should see: **Meera pays Asha 1200, Ravi pays Asha 600**, and "2 payments clear all debts".

5. **Split between only some friends.** When I add a ₹900 expense paid by Ravi and untick Meera, I should see ₹450 next to Ravi and Asha, nothing next to Meera, and Meera's balance unchanged.

6. **The leftover rupee.** When I add a ₹100 expense split between all three, I should see the shares ₹34, ₹33 and ₹33 (adding up to exactly ₹100), and the "per person" label say "about ₹33".

7. **Bad input is refused.** When I try to save an expense with no description, with 0, or with paise like 10.50, I should see a clear message each time and nothing is saved.

8. **Nothing is lost.** When I refresh the page, I should still see the trip, its expenses and balances exactly as before.

9. **The link works on another phone.** When a friend opens the trip link on a different phone, I should see "Who are you?" with the friends listed; after they pick Ravi, I should see the same trip, the same ₹4,600 total, and "You owe ₹183". When Ravi adds an expense, I should see it on the first phone after a refresh.

10. **A made-up link is refused.** When I open a link with a wrong code, I should see "We couldn't find this trip" and no one's data.
