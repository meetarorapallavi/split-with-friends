# AI workflow: Split with friends

A phone-friendly web app for splitting trip expenses, built in one session by a product manager working with an AI coding assistant. Live at https://split-with-friends-gamma.vercel.app.

## 1. AI tools used

| Tool | What it was for |
|---|---|
| Claude Code (Sonnet 5.5), inside VS Code | The AI assistant. Wrote the PRD, all the app code, the tests and the database; ran commands; proposed plans for my approval before building. |
| A design tool (not named in the conversation; the export folder is called "stitch_group_expense_splitter_app") | Produced the five screens and the "Fresh Mint Ledger" design system that I exported and the app follows. |
| Claude "skills" (reusable instructions) | `write-prd` and `ai-workflow-doc`, saved in my personal folder so I can reuse them in any project. |
| GitHub | Stores the code and its history (3 commits). Public repository: meetarorapallavi/split-with-friends. |
| Vercel | Publishes the live website automatically whenever the code on GitHub changes. Connected by me outside this conversation (not recorded how). |
| Supabase | The online database that stores trips, friends, expenses and payments. Created and set up through the AI. |
| Microsoft Edge, driven by a testing tool (Playwright) | A real, visible browser window the AI typed and clicked in, so I could watch the acceptance checks run. |
| Node.js and a small Python web server | Node ran the maths tests; Python served the app on my computer while building. |

## 2. Key prompts

1. **"Create CLAUDE.md in this folder, under 10 lines, saying who I am and how to work with me."** (I'm a product manager, not a developer: plain English, ask product questions not tech questions, short answers.)
   *Produced:* `CLAUDE.md`, the standing instructions the AI reads every session. Later extended with the project's folders, rules and live link.

2. **"I want to build 'Split with friends'… Write a PRD of at most 2 pages… Then propose a step-by-step build plan. Don't write any code yet."** (with the folder structure and plain HTML/CSS/JS rule)
   *Produced:* `docs/PRD.md` (nine sections), the folder structure, and a 9-step build plan that I approved before anything was built.

3. **"My design export is in my Downloads folder… Unzip it into design/… short clear names… treat [HTML] only as pictures… Delete any reference screenshots of other apps."**
   *Produced:* five screens in `design/` (create-trip, trip-home, add-expense, settle-up, empty) and `design/DESIGN.md`. The AI didn't copy the design's code; it wrote its own.

4. **"Build version 1 from the plan, matching the screens in design/… save everything in the browser (localStorage), not online… Then start the app for me and give me the link."**
   *Produced:* `index.html`, `css/styles.css`, and `js/` (maths, saving, screens). 13 maths checks and 24 simulated click-through checks passed; the app ran at localhost:8000.

5. **"Write docs/ACCEPTANCE.md: 6 to 8 checks… test the app… clicking and typing like a real user so I can watch… Fix anything that fails and test again."** (I supplied the exact Goa example: Asha ₹3,000, Ravi ₹600.)
   *Produced:* `docs/ACCEPTANCE.md`, a test script, dated results and screenshots in `tests/`. The first run found one failure (the screen said "Meera pays you" instead of "Meera pays Asha"); it was fixed and the second run passed 8 of 8.

6. **"Propose how the app's data should be stored online, in plain words… There is no login… the long random code… is not real privacy: say this plainly… Don't create anything yet."**
   *Produced:* a plan for five tables, who can see/add/change/delete what, and a plain statement of what the link does and doesn't protect.

7. **"Go ahead and create these tables in supabase and create a new project."**
   *Produced:* a Supabase project (Mumbai region), five locked tables, nine "trip-code" actions, size limits, and tests showing a stranger with no login can't read or change the tables directly.

8. **"Yes" (connect the app online), then "Save this version to GitHub… goes live on Vercel by itself. Add the live link to CLAUDE.md."**
   *Produced:* the app now saves online and the trip link works on any phone, with a "Who are you?" screen. All 10 acceptance checks passed against the real database, and the code was published to GitHub and the live site.

## 3. What I changed or decided myself

- **Who the AI works for:** plain English, product questions only, short answers, and the AI picks technology and tells me in one line why.
- **The product:** no login; rupees; equal splits; the link is the only key; phone-first; plain HTML, CSS and JavaScript with nothing to install; version 1 saved in the browser, online later.
- **Whole rupees, no paise.** This overrode the PRD's earlier assumption about rounding to the paisa.
- **Never put passwords or secret keys in any file.** Written into `CLAUDE.md`.
- **Approved the build plan** and set the folder structure myself.
- **Chose the design.** Picked the export, named the screens, excluded the other app's reference screenshots, and required that all screens follow `design/DESIGN.md`.
- **Wrote the main acceptance check** (the Goa example) and asked for a visible, human-style test.
- **Public GitHub repository, with my personal Claude settings left out.**
- **Asked for the database plan in plain words first**, and insisted the privacy limits be stated honestly before anything was created.
- **Declined** a database change that would let a whole trip be deleted in one step, and declined the commands to finish deleting two leftover test trips.
- **Approved publishing** the online version to the live site.

**Left to defaults (I didn't answer these, so the AI used its recommendation):** nobody can delete a whole trip; trips never expire; the AI chose the Mumbai region; the AI added "Mark as paid", tap-to-delete an expense, and removing a friend. The PRD still says paise-rounding, which is now out of date.

## 4. Key trade-offs

| Choice | What we gained | What we gave up |
|---|---|---|
| Saved in the browser first, online second | A working, testable app quickly, with no database yet | The share link didn't work across phones until the online step |
| No login, a long random code in the link | Friends can join in seconds | Anyone with the link can see and change the trip; no record of who did what; a leaked link can't be cancelled |
| Database tables locked; only "trip-code actions" open | Strangers can't list or read other trips; rules enforced by the database itself | Every new feature needs a new action written first |
| Plain HTML, CSS and JavaScript, no frameworks | Nothing to install; anyone can open the files | More code written by hand; screens built from scratch, not the design export's code |
| Whole rupees only | Exact maths, no rounding surprises | Can't record paise; a leftover rupee goes to the first people in the list |
| Equal splits and a "shortest list" of payments | Simple to use and explain | No uneven shares; the shortest list may not match how friends would settle |
| Screens refresh every 15 seconds, not instantly | Simple and reliable | Up to a 15-second delay before a friend's change appears |
| A public key inside the app's files | Every phone can reach the database | Safe only because the rules sit in the database; the admin key must never be added |
| Tests run against the real online database | Proves the real thing works on two "phones" | Tests create real test trips; two are still in the database because the cleanup was declined |

## 5. Technical concepts used

| Concept | In plain English | Where it shows up here |
|---|---|---|
| PRD (product requirements document) | A short plan saying who the product is for, what problem it solves and what is in scope. | `docs/PRD.md` |
| CLAUDE.md | A note the AI re-reads every session so it remembers who I am, the rules and where things are. | `CLAUDE.md` |
| Skill | A saved set of instructions the AI follows whenever I ask for a certain job. | `write-prd` and `ai-workflow-doc`, in my personal skills folder (outside this project) |
| Design system | One agreed set of colours, fonts, spacing and tone so every screen looks like the same product. | `design/DESIGN.md`; applied as colour and size settings in `css/styles.css` |
| HTML, CSS, JavaScript | HTML is the page's content, CSS is how it looks, JavaScript is how it behaves. | `index.html`, `css/`, `js/` |
| localStorage | A small notebook inside your web browser that keeps data on that one device. | Version 1 saved everything here. Now `js/store.js` uses it only to remember which trips this phone opened and which friend you are. |
| Route / link address | The part of a web address after the `#` can tell the app which screen to show. | The trip link `…/#/trip/<code>` |
| Git, commit, push | Git records snapshots of the project (commits) with a note each; pushing sends them to GitHub. | 3 commits: "First commit", "Save trips online", "Connect the app to the online database" |
| GitHub repository | A shared online folder holding the code and its full history. | github.com/meetarorapallavi/split-with-friends (public) |
| .gitignore | A list of files git must never save, such as personal settings or secret files. | `.gitignore` (leaves out `.claude/` and key files) |
| Deployment | Putting the app on the internet so anyone can open it. Vercel does this automatically after every push. | The live site, https://split-with-friends-gamma.vercel.app |
| Database table | One tab of a spreadsheet: each row is one record (a trip, a friend, an expense). | Five tables in Supabase: trips, friends, expenses, who shares each expense, payments |
| Database rules (row-level security) | Rules inside the database about who may read or change what, applied even if someone bypasses the app. | Tables are locked; only nine trip-code actions are open; limits of 20 people and 500 expenses; payers must belong to the same trip |
| Public key vs admin key | A public key lets any visitor's browser talk to the database but only within its rules; an admin key can do anything and must stay secret. | Public key in `js/config.js`; the admin key is in no file |
| Long random code | A hard-to-guess code in the link. It stops guessing, but it is not privacy: anyone given the link can get in. | The 64-character trip code; the app warns about it in three places |
| Migration | A database change saved as a named, repeatable step. | `create_tables`, `create_trip_code_functions` |
| Settle-up algorithm | A method: work out each person's balance, then match the person who owes most with the person owed most, repeating until everyone is square. It never needs more than (people − 1) payments. | `js/logic.js` |
| Acceptance checks and end-to-end tests | Plain "when I do X, I should see Y" checks, then a test that does them in a real browser like a person would. | `docs/ACCEPTANCE.md`, `tests/` (results and screenshots per run) |
| Polling | The app asking the database "anything new?" on a timer. | Home and settle-up screens re-check every 15 seconds (`js/app.js`) |
