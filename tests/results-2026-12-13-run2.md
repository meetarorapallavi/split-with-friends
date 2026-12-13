# Acceptance test results: 2026-12-13-run2

App: http://localhost:8000. Browser: Microsoft Edge (visible window, phone-sized 390×844, fresh storage), driven by real clicks and typing.

**8 of 8 passed.**

| # | Check | Result | Notes | Screenshot |
|---|---|---|---|---|
| 1 | Create a trip | PASS |  | screenshots/2026-12-13-run2-01-check1.png |
| 2 | Empty trip | PASS |  | screenshots/2026-12-13-run2-02-check2.png |
| 3 | Add an expense | PASS |  | screenshots/2026-12-13-run2-03-check3.png |
| 4 | The main example (Meera pays Asha 1200, Ravi pays Asha 600) | PASS | saw: ME AS ₹1,200 Meera pays Asha To you Mark as paid // RA AS ₹600 Ravi pays Asha To you Mark as paid | screenshots/2026-12-13-run2-04-check4.png |
| 5 | Split between only some friends | PASS | Asha ₹450, Ravi ₹450, Meera nothing; Meera still -₹1,200 | screenshots/2026-12-13-run2-06-check5.png |
| 6 | The leftover rupee | PASS | shares 34 + 33 + 33 = 100; label "about ₹33 / person" | screenshots/2026-12-13-run2-07-check6.png |
| 7 | Bad input is refused | PASS | all three refused; still 4 entries | screenshots/2026-12-13-run2-09-check7.png |
| 8 | Nothing is lost on refresh | PASS | identical after refresh, total ₹4,600 | screenshots/2026-12-13-run2-10-check8.png |

Cleanup (test trip deleted through the app): ok
