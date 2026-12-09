# District 214 Intro to Business

One site with every Intro to Business game, laid out like the District 214 Accounting site.

| Address | What it is |
|---|---|
| `/` | The hub: Live Class Games and Simulations, filter by unit |
| `/teacher` | Teacher home: every console and the class files in one place (not linked from the student site) |
| `/media-buy/` | Million Dollar Media Buy (students) |
| `/media-buy/teacher` | Media Buy teacher console |
| `/windy-city/` | Windy City Ad Buy (students) |
| `/windy-city/teacher` | Windy City teacher console |
| `/build-the-lineup/` | Build the Lineup (students) |
| `/build-the-lineup/teacher` | Build the Lineup teacher console |
| `/ad-buy-showdown/` | Ad Buy Showdown (students) |
| `/ad-buy-showdown/teacher` | Ad Buy Showdown teacher console (Review tab grades every buy) |
| `/ad-buy-live/` | Ad Buy Live review game (students join with a code) |
| `/ad-buy-live/teacher` | Ad Buy Live host screen |
| `/marketing-ladder/` | Marketing Ladder unit review (students join with a code) |
| `/marketing-ladder/teacher` | Marketing Ladder host screen |
| `/marketing-blitz/` | Marketing Blitz projector review game (teacher screen only, linked from `/teacher`, not the hub) |
| `/brand-crisis/` | Brand Crisis simulation (students join with a code) |
| `/brand-crisis/teacher` | Brand Crisis host screen |
| `/brand-crisis/winners` | Brand Crisis Hall of Fame (all-time top teams) |
| `/boss-moves/` | Boss Moves management simulation (students join with a code, new partner every round) |
| `/boss-moves/teacher` | Boss Moves host screen |
| `/leadership-style/` | Leadership Style Finder: 24-question Goleman leadership styles survey with results and a reflection one-pager (self-paced, no teacher console) |
| `/culture-launch/` | Culture Launch unit project (random pairs build and present a culture guide; the class rates tone alignment; games last 14 days) |
| `/culture-launch/teacher` | Culture Launch host screen (can resume a game after a reload or on another day) |
| `/turnaround/` | The Turnaround, the Management unit final project (random pairs investigate a struggling company's case file, flag problems, buy fixes; games last 14 days) |
| `/turnaround/teacher` | The Turnaround host screen (can resume) |
| `/hire-power/` | Hire Power hiring simulation (random pairs are the CEO and HR director of 14 different companies; the graders are graded against the engine; games last 14 days) |
| `/hire-power/teacher` | Hire Power host screen (can resume a game after a reload or on another day) |
| `/mgmt-jeopardy/` | Management Jeopardy whole-unit review (students scan the QR or enter the code; random teams of 2 to 8) |
| `/mgmt-jeopardy/teacher` | Management Jeopardy host screen (board, steals, Daily Doubles, Final Jeopardy; can resume) |
| `/motivation-live/` | Motivation Live review game (students join with a code) |
| `/motivation-live/teacher` | Motivation Live host screen |
| `/price-point/` | Price Point intro to managerial accounting game: fixed vs. variable costs, break-even, target profit, and pricing decisions across three businesses, groups mixed twice (students join with a code) |
| `/price-point/teacher` | Price Point host screen (can resume a game for 14 days) |
| `/break-even-boss/` | Break-Even Boss: the harder managerial accounting game (messy costs, price + cost plan + marketing, capacity), groups mixed twice (students join with a code) |
| `/break-even-boss/teacher` | Break-Even Boss host screen (can resume a game for 14 days) |
| `/managerial-live/` | Managerial Live review game: fixed vs. variable, contribution margin, break-even, target profit, manager's call (students join with a code) |
| `/managerial-live/teacher` | Managerial Live host screen |
| `/accounting-live/` | Accounting Terms Live review game: account types, statements, key terms, the equation, reading the numbers (students join with a code) |
| `/accounting-live/teacher` | Accounting Terms Live host screen |
| `/bottom-line/` | Bottom Line intro to accounting game: intro slides, then groups build the three statements and invest across three rounds, mixed twice (students join with a code) |
| `/bottom-line/teacher` | Bottom Line host screen (can resume a game for 14 days) |
| `/market-live/` | Market Basics Live review game: stocks, sectors, and basic ratios (students join with a code) |
| `/market-live/teacher` | Market Basics Live host screen |
| `/keep-the-crew/` | Keep the Crew employee motivation simulation (pairs run a shop for six months, same partner all game; Play Solo for absent students) |
| `/keep-the-crew/teacher` | Keep the Crew host screen |
| `/shift-manager/` | Shift Manager situational leadership simulation (students sign up individually, pairs with one group of 3 if odd, new partners every two rounds) |
| `/shift-manager/teacher` | Shift Manager host screen |

Each game's start screen offers **Live in Class** (joins the game you run from its teacher console) and **Open Play** (always open, students work on their own and send you a report). The teacher consoles have no password and are not linked from the hub. Bookmark `/teacher`, which links to all of them, and keep that address to yourself.

## Folders

| Folder | What it is |
|---|---|
| `index.html` | The hub page. To add a game, add an item to the `SITE_ITEMS` list with `cat: "Accounting"`, `cat: "Investing"`, `cat: "Management"`, or `cat: "Marketing"`; the card and the sidebar menu link both come from it. The two groups themselves are in `SITE_CATS`. |
| `site.css`, `site.js` | The hub's look (black sidebar, District 214 logo, red accents) and its menu and text size control, matching the Finance & Investing site |
| `media-buy/` | Media Buy pages, styles, and game logic |
| `windy-city/` | Windy City pages, styles, and game logic |
| `build-the-lineup/` | Build the Lineup pages, styles, game logic, and the 12 company case files (`js/data.js`) |
| `api/mb/` | Media Buy server code (join, live state, buys, Open Play, teacher controls) |
| `api/wc/` | Windy City server code |
| `api/bl/` | Build the Lineup server code |
| `ad-buy-showdown/` | Ad Buy Showdown pages, styles, and game logic (`js/model.js` holds the six clients and the market math) |
| `api/ab/` | Ad Buy Showdown server code |
| `ad-buy-live/` | Ad Buy Live: same engine as the Accounting site's live games. Questions are in `live.js` under QUESTION BANK |
| `api/live.js` | Ad Buy Live server code (game codes stored under `ibl:`) |
| `marketing-ladder/` | Marketing Ladder: tables-of-3 unit review. Set 1 terms, Set 2 scenario questions (QBANK), and every client buy are in `data.js`. Uses the same `api/live.js` as Ad Buy Live, so it adds no server function |
| `brand-crisis/` | Brand Crisis: crisis simulation with two rounds (Round 1 Strider Sneakers, Round 2 Lakeshore Crisis Group with six client companies). The crises, their 8 responses, and the twist cards are in `data.js`. Also runs on `api/live.js` |
| `boss-moves/` | Boss Moves: management and leadership simulation. The 10 leadership styles, the four Situational Leadership levels, and the 11 workplace situations (each with its best style, good fits, and Perfect Statement) are in `data.js`. Runs on `api/live.js` |
| `mgmt-kit/` | Shared code for Shift Manager and Keep the Crew: groups of 2 or 3 with few repeat partners, join screen, timers, lobby, finale (`kit.js`) and their extra styles (`kit.css`) |
| `shift-manager/` | Shift Manager: the 10 Sole Revival employees (8 regular, 2 twists), each with a true development level, four opening lines, three follow-ups, and the Perfect Line the class votes against, are in `data.js`. Runs on `api/live.js` |
| `culture-launch/` | Culture Launch: tones, styles, values, the 10 investment levers, 7 policies, 6 infractions, 6 crisis cards, the audience rubric, and the alignment engine are all in `data.js`, with the model explained at the top. `culture.js` has the 8-slide deck builder. Runs on `api/live.js` as a 14-day game (`kind: "engagement"`) |
| `turnaround/` | The Turnaround: the 12 problem types (each tied to a unit concept, with evidence templates and a fix), the quick fixes, the case builder (reuses the 14 Hire Power companies from `/hire-power/data.js`, which must load first), and scoring are in `data.js`, with the model explained at the top. `turnaround.js` has the screens and the report |
| `hire-power/` | Hire Power: the 12 traits, 8 interview steps, the 14 companies (each with 4 jobs, responsibilities, key skills, and candidate backgrounds), the candidate builder, the 5-row rubric, and the hiring engine are all in `data.js`, with the model explained at the top. `hire.js` has the 9-slide deck builder and grader scoring. Runs on `api/live.js` as a 14-day game (`kind: "engagement"`) |
| `mgmt-jeopardy/` | Management Jeopardy: the 30 clues and Final Jeopardy are at the top of `jeopardy.js` under CLUES. The teacher screen scores everything; a wrong answer picks a random team that hasn't tried the clue to steal. Runs on `api/live.js` (game type `mjep`) |
| `motivation-live/` | Motivation Live: same engine as Ad Buy Live. The 42 questions (six rounds: intrinsic vs. extrinsic, Maslow, Herzberg, Theory X/Y, motivation data, Manager's Call) are in `live.js` under QUESTION BANK. Runs on `api/live.js` (game type `motive`) |
| `price-point/` | Price Point: the three businesses, their costs, prices, market research, customers at each price, the manager's questions, lessons, and intro slides are in `data.js` (every answer, break-even, and profit is computed from the costs, never typed). `pp.js` has the screens (Bottom Line engine). Runs on `api/live.js` (game type `ppoint`, 14-day game) |
| `break-even-boss/` | Break-Even Boss: businesses, costs (per week, per dozen, % fees, sunk costs), research ranges, actual customers, marketing lift, capacity, lessons, and intro slides in `data.js` (all answers and profits computed). `bb.js` is the Price Point engine with three decisions and capacity. Runs on `api/live.js` (game type `bboss`, 14-day game) |
| `managerial-live/` | Managerial Live: same engine as Accounting Terms Live. The 40 questions (five rounds) are in `live.js` under QUESTION BANK. Runs on `api/live.js` (game type `mgrlive`) |
| `accounting-live/` | Accounting Terms Live: same engine as Motivation Live. The 95 questions (Set 1: 50, Set 2: 45 marked `v:2`; the host picks Set 1, Set 2, or both mixed; six rounds: Name That Account, Where Does It Go, Know the Words, The Three Statements, Equation Check, Read the Books) are in `live.js` under QUESTION BANK. Runs on `api/live.js` (game type `acctlive`) |
| `bottom-line/` | Bottom Line: the four companies, their three years of accounts, each year's market move and reason, the analyst questions, and the intro slides are all in `data.js` (statements, cash, and retained earnings are computed, so every balance sheet balances). `bottom.js` has the screens. Runs on `api/live.js` (game type `bline`, 14-day game) |
| `market-live/` | Market Basics Live: same engine as Motivation Live. The 52 questions (seven rounds: stock basics, gain and loss math, fund and sector, what's inside each fund, defensive vs. confident, basic ratios, Investor's Call) are in `live.js` under QUESTION BANK. Runs on `api/live.js` (game type `mktlive`) |
| `keep-the-crew/` | Keep the Crew: the 6 crew members, 7 survey items, 15 moves (with their Hygiene/Motivator and Extrinsic/Intrinsic answers), the 6 monthly events, and the Herzberg engine are all in `data.js`, with the full model explained at the top. Runs on `api/live.js` |
| `api/crisis-board.js` | Brand Crisis Hall of Fame. When a game ends, the server re-scores it from the saved picks and keeps the top 3 teams (stored under `bcrisis:`) |

Each game's server code runs through one file, `[route].js`, which hands each request to the matching `_` file. Vercel's free plan allows only 12 server functions per site, so this keeps every game at one. When you add a game, give it one `[route].js` the same way.
| `vercel.json`, `package.json` | Vercel settings |

## Setup

1. **GitHub:** create a new repository named `214-introbusiness`. Upload in two rounds so no folders get dropped:
   - Round 1: `index.html`, `README.md`, `package.json`, `vercel.json`
   - Round 2 (in Chrome): drag the `api`, `media-buy`, `windy-city`, and `build-the-lineup` folders in together. Before committing, check that file names show folder paths like `api/mb/login.js` and `media-buy/js/game.js`.
2. **Vercel:** Add New > Project, import `214-introbusiness`, Framework Preset **Other**, leave the build settings empty, and click Deploy. Vercel names the site from the repo, which gives you `214-introbusiness.vercel.app`. If that name is taken, rename it under Settings > Domains.
3. **Storage:** Storage > **upstash-kv-lime-flask** > Connect Project > pick `214-introbusiness`. Then go to Deployments > ⋯ > **Redeploy**.

Each game keeps its data under its own label (`mdmb:`, `wcab:`, `bltl:`, `abs:`), so they share the database with Bond Desk safely. If the old stand-alone Media Buy site used this same database, its saved games and Open Play reports show up here too.

## Retiring the old sites

Once this site works, you can delete the separate `media-buy` and `windy-city` projects in Vercel (Settings > Delete Project). Do not delete the Redis database.

## Keep class handouts out of this repo

This repository is public and everything in it is served on the site. Keep slide decks, case files, and answer keys in Google Drive or Schoology, not here.
