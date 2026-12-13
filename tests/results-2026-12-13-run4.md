# Acceptance test results: 2026-12-13-run4

App: http://localhost:8000/ (saving to the online database). Browser: Microsoft Edge (visible window, phone-sized 390×844, fresh storage), driven by real clicks and typing.

**10 of 10 passed.**

| # | Check | Result | Notes | Screenshot |
|---|---|---|---|---|
| 1 | Create a trip | PASS |  | screenshots/2026-12-13-run4-01-check1.png |
| 2 | Empty trip | PASS |  | screenshots/2026-12-13-run4-02-check2.png |
| 3 | Add an expense | PASS |  | screenshots/2026-12-13-run4-03-check3.png |
| 4 | The main example (Meera pays Asha 1200, Ravi pays Asha 600) | PASS | saw: ME AS ₹1,200 Meera pays Asha To you Mark as paid // RA AS ₹600 Ravi pays Asha To you Mark as paid | screenshots/2026-12-13-run4-04-check4.png |
| 5 | Split between only some friends | PASS | Asha ₹450, Ravi ₹450, Meera nothing; Meera still -₹1,200 | screenshots/2026-12-13-run4-06-check5.png |
| 6 | The leftover rupee | PASS | shares 34 + 33 + 33 = 100; label "about ₹33 / person" | screenshots/2026-12-13-run4-07-check6.png |
| 7 | Bad input is refused | PASS | all three refused; still 4 entries | screenshots/2026-12-13-run4-09-check7.png |
| 8 | Nothing is lost on refresh | PASS | identical after refresh, total ₹4,600 | screenshots/2026-12-13-run4-10-check8.png |
| 9 | The link works on another phone | PASS | second phone saw the same trip; its new expense appeared on the first phone (total ₹4,660) | screenshots/2026-12-13-run4-13-check9.png |
| 10 | A made-up link is refused | PASS |  | screenshots/2026-12-13-run4-14-check10.png |

Cleanup (trip removed from the test phone through the app): ok
