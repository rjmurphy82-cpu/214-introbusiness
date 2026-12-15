/* How to run panel on /teacher. One entry per game, grouped by unit.
   learn, tell, strat print on the student one-pager. steps, need, tip are teacher only.
   Button names in <b> match the host screens, so update them here if a game's buttons change. */
"use strict";
const KAHOOT_TELL = [
  "Right answers earn 600 to 1,000 points. Faster right answers earn more.",
  "Wrong answers cost points (the default is −1,000), so don't just tap something.",
  "Read the whole question. Some need math."
];
const KAHOOT_STRAT = [
  "A careful right answer beats a fast wrong one: speed adds at most 400, a wrong answer costs 1,000.",
  "On math questions, work it out instead of guessing."
];
const KAHOOT_STEPS = (name) => [
  "Open " + name + ", pick questions per round, the penalty, and the time, then click <b>Create game</b>.",
  "Students open <b>" + name + "</b> on the student site and type the code and their name. Click <b>Start game</b>.",
  "Each question: <b>Show question</b>, <b>Show answer now</b>, then the next question.",
  "At the end, show the <b>Top 5</b>, then <b>Class results</b> for what to reteach first."
];
const CONSOLE_STEPS = (name, open, close) => [
  "Open the " + name + " console, go to <b>Games</b>, pick <b>Class game</b>, name it for the period, choose <b>Live</b> and a company, then click <b>Create and make active</b>.",
  "Students open <b>" + name + "</b> on the student site, tap <b>Join class game</b>, and create or join a team.",
  "On <b>Control</b>, click <b>" + open + "</b>. Put the brief on the board from its tab.",
  "When teams are in, click <b>" + close + "</b>, then <b>Standings so far</b>.",
  "Open the next round. After the last one, click <b>Show final standings</b>."
];
const HOW = [
 { id:"cduel", name:"Concept Duel", unit:"Unit Review", href:"/teacher/duel-concept",
   who:"Everyone, one device each, in pairs that change every round.", go:"Concept Duel",
   learn:["Review of the whole unit: management, economics, marketing, and accounting.","The same questions as the Unit Review Study Guide, plus more from each part's key facts."],
   tell:["You duel one classmate at a time. You both get the same questions in the same order.","+1 for a right answer, −1 for a wrong one.","A miss shows you the right answer and why. Read it: you can't move on until the time is up.","Only the top 8 ever show on the board. Nobody else's record is shown.","After class you can practice your 10 most missed, or play on your own against the computer."],
   strat:["A careful right answer beats a fast wrong one: a miss costs a point AND locks your screen.","Use the review at the end to practice your 10 most missed."],
   steps:["Open Concept Duel, pick the rounds and the time per duel, then click <b>Create game</b>.","Students open <b>Concept Duel</b> on the student site and type the code and their name. Click <b>Pair Round 1</b>.","Students find their table and opponent. Click <b>Start the duel</b>.","After each round, click the next <b>Pair Round</b> button (winners play winners, at shuffled tables).","After the last round, click <b>Most missed</b> to go over what the class missed, print the <b>Class worksheet</b> if you want it, then reveal the top of the standings."],
   need:["About 12 to 15 minutes for 5 rounds at 90 seconds."],
   tip:"<b>Download all records</b> saves everyone's record for your gradebook without showing it on the board."},
 { id:"mduel", name:"Math Duel", unit:"Unit Review", href:"/teacher/duel-math",
   who:"Everyone, one device each, in pairs that change every round. Calculators out.", go:"Math Duel",
   learn:["Marketing math: CPM, cost per click, cost per sale, and impressions from a budget.","Financial accounting: net income, ending retained earnings, the accounting equation, and total assets.","Managerial accounting: contribution margin, break-even, target profit, and profit."],
   tell:["You duel one classmate at a time. You both get the same problems in the same order.","Type the number. +1 for a right answer, −1 for a wrong one.","Round break-even and target profit UP to the next whole unit.","A miss shows you the worked steps. Read them: you can't move on until the time is up.","Only the top 8 ever show on the board."],
   strat:["Write the formula first, then plug in the numbers.","A careful right answer beats a fast wrong one."],
   steps:["Open Math Duel, pick the rounds, the time per duel, and the topics, then click <b>Create game</b>.","Students open <b>Math Duel</b> on the student site and type the code and their name. Click <b>Pair Round 1</b>.","Students find their table and opponent. Click <b>Start the duel</b>.","After each round, click the next <b>Pair Round</b> button.","After the last round, click <b>Most missed</b>, print the <b>Class worksheet</b> if you want it, then reveal the top of the standings."],
   need:["About 20 minutes for 5 rounds at 3 minutes."],
   tip:"Turn off a topic (for example Marketing) on the setup screen if you only want accounting practice."},
 { id:"ppoint", name:"Price Point", unit:"Accounting", href:"/price-point/teacher",
   who:"Groups of 3 (or pairs). Mixed after Round 1 and after Round 2.", go:"Price Point",
   learn:[
    "Fixed vs. variable costs, and why the difference matters.",
    "Contribution margin, break-even point (always round up), and units for a target profit.",
    "Using break-even to make real decisions: setting a price, and choosing a fixed or variable cost plan."
   ],
   tell:[
    "Everyone starts at $0. Your total is yours and follows you to every new group.",
    "Build: sort the costs, then find contribution margin, break-even, and target profit. Right on the first check earns $200 per step for everyone in the group, then $100, then $50.",
    "Decide: read the market research, answer the manager's question ($150), and lock in your price (and cost plan).",
    "Market day: the month's profit or loss goes to everyone in the group. Then write your reflection."
   ],
   strat:[
    "Compare break-even to the customers you expect. The gap is your profit cushion.",
    "A higher price lowers break-even, but customers leave. Check both.",
    "Fixed costs pay off when you're busy. Variable costs are safer when you're not sure.",
    "Always round break-even UP."
   ],
   steps:[
    "Open Price Point, pick group size and the minutes for building and deciding, then click <b>Create game</b>.",
    "Students join with the code. Click <b>Teach the intro first</b> to walk the 7 slides, then <b>Make the groups →</b>.",
    "Click <b>Everyone's seated: open Lube Lane Oil Change →</b>. Use <b>Answer key</b> and <b>+2 minutes</b> as needed.",
    "Building and deciding close on their own when every group is done, or click <b>Close building now</b> / <b>Close deciding now</b>.",
    "Market day, then <b>Teachable moment →</b>: talk through the lesson while students reflect (<b>Show 3 reflections</b> puts a few on the board, no names). Then <b>Standings →</b> and <b>Mix the groups</b>.",
    "After Round 3: <b>Final results →</b>, <b>Class results</b>, then <b>Reflections</b> to grade (or <b>Download CSV</b>)."
   ],
   need:["About 65 minutes with the default timers, plus 10 minutes for the intro."],
   tip:"Do the Intro to Managerial Accounting worksheet first. Its break-even and target profit tables are the same math as the build steps."},
 { id:"bboss", name:"Break-Even Boss", unit:"Accounting", href:"/break-even-boss/teacher",
   who:"Groups of 3 (or pairs). Mixed after Round 1 and after Round 2.", go:"Break-Even Boss",
   learn:[
    "Turning real bills into monthly fixed costs and per-unit variable costs (per week, per dozen, % fees), and leaving out costs already paid.",
    "Using contribution margin and break-even to judge marketing, pay plans, and capacity.",
    "Planning for risk: checking break-even against the low end of a forecast."
   ],
   tell:[
    "Everyone starts at $0. Your total is yours and follows you to every new group.",
    "Build: sort each cost as variable, fixed, or neither, then run the numbers. Right on the first check earns $200 per step for everyone in the group.",
    "Decide: price, cost plan, and marketing. Read the forecast: the month may not go the way the middle of the range says.",
    "Market day: profit or loss goes to everyone in the group. Then write your reflection."
   ],
   strat:[
    "Weekly × 4. Per dozen ÷ 12. A % fee is a % of the price.",
    "A cost paid last year doesn't belong in this month's break-even.",
    "Ads are only worth it if the extra customers × contribution margin beat the ad cost.",
    "If you're full, more customers don't help. Raise the price or add capacity."
   ],
   steps:[
    "Play Price Point first. Then open Break-Even Boss, pick group size and timers, and click <b>Create game</b>.",
    "Students join with the code. <b>Teach the intro first</b> (6 slides on messy costs, marketing, risk, and capacity), then <b>Make the groups →</b>.",
    "Click <b>Everyone's seated: open Squeeze Juice Bar →</b>. Use <b>Answer key</b> and <b>+2 minutes</b> as needed.",
    "Building and deciding close on their own when every group is done.",
    "Market day, then <b>Teachable moment →</b> while students reflect, then <b>Standings →</b> and <b>Mix the groups</b>.",
    "After Round 3: <b>Final results →</b>, <b>Class results</b>, then <b>Reflections</b> to grade (or <b>Download CSV</b>)."
   ],
   need:["About 70 minutes with the default timers, plus 10 minutes for the intro."],
   tip:"Round 2's demand lands at the LOW end of the range on purpose. It's the round where the careful groups win."},
 { id:"mgrlive", name:"Managerial Live", unit:"Accounting", href:"/managerial-live/teacher",
   who:"Everyone, one device each. Calculators out.", go:"Managerial Live",
   learn:["Fixed vs. variable costs.","Contribution margin, break-even (round up), and target profit.","Using the numbers to make the manager's call."],
   tell:KAHOOT_TELL, strat:KAHOOT_STRAT, steps:KAHOOT_STEPS("Managerial Live"),
   need:["About 10 to 12 minutes at 3 questions per round."],
   tip:"Good as a warm-up before Break-Even Boss, or a check after Price Point."},
 { id:"acctlive", name:"Accounting Terms Live", unit:"Accounting", href:"/accounting-live/teacher",
   who:"Everyone, one device each.", go:"Accounting Terms Live",
   learn:["Account types: asset, liability, equity, revenue, expense, and dividends.","Which statement each account goes on, and how the three statements connect.","The accounting equation and reading the numbers like an investor."],
   tell:KAHOOT_TELL, strat:KAHOOT_STRAT, steps:KAHOOT_STEPS("Accounting Terms Live"),
   need:["About 12 to 15 minutes at 3 questions per round."],
   tip:"Good as a midway check during the Intro to Accounting worksheet, before Bottom Line."},
 { id:"bline", name:"Bottom Line", unit:"Accounting", href:"/bottom-line/teacher",
   who:"Groups of 3 (or pairs). Mixed after Round 1 and after Round 2.", go:"Bottom Line",
   learn:[
    "The five kinds of accounts and which statement each one goes on.",
    "Building the Income Statement, the Statement of Retained Earnings, and the Balance Sheet, in that order.",
    "Reading the statements like an investor: net income, profit margin, dividends vs. earnings, debt, and cash."
   ],
   tell:[
    "Everyone starts with $10,000. Your portfolio is yours and follows you to every new group.",
    "Build: sort your company's accounts, then build the three statements. Right on the first check earns $300 per step for everyone in the group, then $200, then $100.",
    "Invest: read all four companies' books, answer two analyst questions ($150 each), and split your money in 10% blocks.",
    "Market day: each stock moves on what its books showed."
   ],
   strat:[
    "Build in order: net income feeds retained earnings, and ending retained earnings feeds the balance sheet.",
    "Dividends are not an expense. They go on the Retained Earnings Statement.",
    "The biggest revenue is not the same as the best company. Look at net income, debt, and dividends.",
    "If the balance sheet doesn't balance, something upstream is wrong."
   ],
   steps:[
    "Open Bottom Line, pick group size and the minutes for building and investing, then click <b>Create game</b>.",
    "Students join with the code. Click <b>Teach the intro first</b> to walk the 8 slides, then <b>Make the groups →</b>.",
    "Click <b>Everyone's seated: start Seed Round →</b>. Use <b>Answer key</b> and <b>+2 minutes</b> as needed.",
    "Building and investing close on their own when every group is done, or click <b>Close building now</b> / <b>Close investing now</b>.",
    "Market day, then <b>Teachable moment →</b>: talk through the lesson while students write their reflection (<b>Show 3 reflections</b> puts a few on the board, no names). Then <b>Portfolios →</b> and <b>Mix the groups</b>.", "After Series B: <b>Final results →</b>, <b>Class results</b>, then <b>Reflections</b> to grade (or <b>Download CSV</b>)."
   ],
   need:["About 70 minutes with the default timers, plus 10 minutes for the intro."],
   tip:"Games last 14 days. If the bell rings, type the code under <b>Resume a game</b> next class."},
 { id:"boss", name:"Boss Moves", unit:"Management", href:"/boss-moves/teacher",
   who:"Pairs, one student per iPad. New partner every round.", go:"Boss Moves",
   learn:[
    "The 10 leadership styles, and which one fits a real workplace problem.",
    "Reading a team's Situational Leadership level: how skilled and how committed they are.",
    "Saying it the way a leader would: one clear statement to the team."
   ],
   tell:[
    "Each round you get a new partner and a new workplace situation.",
    "Pick the leadership style that fits. The best style earns 300, a good fit earns 150.",
    "Write the statement you'd give your team. Then everyone votes for the class statement closest to the Perfect Statement.",
    "Each vote your statement gets is +50, the top statement is +200, and voting earns +25. Both partners get the pair's points."
   ],
   strat:[
    "Read the team first: new and excited, skilled but unsure, or experts who need room?",
    "Match the style to the problem, not to the style you like best.",
    "Write a statement with a goal, a reason, and what happens next. Vague statements don't get votes.",
    "Vote for the statement closest to the Perfect Statement, not your friend's."
   ],
   steps:[
    "Open Boss Moves, pick the situations and timers, then click <b>Create game</b>.",
    "Students open <b>Boss Moves</b> and enter the code. Click <b>Pair everyone up</b>.",
    "Click <b>Everyone's with a partner: start Round 1</b>. Use <b>Close it now</b> if pairs are done early.",
    "Reveal the best style and Perfect Statement, then <b>Open voting →</b> and <b>Close voting now</b>.",
    "Click <b>New partners for Round 2 →</b>. After the last round, <b>Final results →</b>."
   ],
   need:["About 8 minutes a round. Pick fewer situations for a short block."],
   tip:"Use ✕ to remove an absent student or hide a statement. Students who come back rejoin with the same name and keep their points."},
 { id:"culture", name:"Culture Launch", unit:"Management", href:"/culture-launch/teacher",
   who:"Random pairs (one group of 3 if odd), one device each.", go:"Culture Launch",
   learn:[
    "Organizational culture: how tone, leadership style, values, spending, policies, and discipline fit together.",
    "Why every choice has to match the culture you promise your crew.",
    "Presenting a plan and judging someone else's against a rubric."
   ],
   tell:[
    "You and your partner are the management team of a brand-new Sole Revival shop.",
    "Five stages: pick your tone, style, and values; spend up to $8,000 and 12 manager hours; set seven policies; build a discipline ladder; handle a crisis.",
    "The game turns your choices into an 8-slide deck. You present it from the board.",
    "Your score is alignment (how well every choice matches your tone, 0 to 100) plus the audience rubric (0 to 100)."
   ],
   strat:[
    "Pick your tone first and test every later choice against it.",
    "A strict policy can fit a friendly tone if you explain why. Choices that fight your tone cost alignment.",
    "Spend on what your tone promises. A \"we invest in people\" shop with no training budget won't add up.",
    "When you score other pairs, ask: do these policies match the tone they promised?"
   ],
   steps:[
    "Open Culture Launch, set the minutes for each stage, and click <b>Create game</b>. Students join with the code.",
    "Make the pairs, then click <b>Open Stage 1: Found it →</b>.",
    "Open each stage when the class is ready. Use <b>+2 minutes</b> if they need time.",
    "Click <b>Start presentations →</b>. Pairs present, the class scores, then <b>Next shop →</b>.",
    "After the last shop, click <b>Six months later →</b> for the alignment reveal and Top 5."
   ],
   need:["Building takes about 35 minutes. Presentations take about 2 minutes per pair.","Print the audience rubric backup in case devices act up."],
   tip:"Games last 14 days. Build one day, then click <b>Resume game</b> the next day to present."},
 { id:"turn", name:"The Turnaround", unit:"Management", href:"/turnaround/teacher",
   who:"Random pairs (one group of 3 if odd), one device each.", go:"The Turnaround",
   learn:[
    "Spotting management problems in real evidence: charts, quotes, notes, and policies.",
    "Connecting each problem to a unit concept: situational leadership, Herzberg, Maslow, Theory X and Y, culture, structure, and hiring.",
    "Prioritizing fixes when you can't afford to fix everything."
   ],
   tell:[
    "One year later, your company is losing people. You're the turnaround team.",
    "Stage 1: go through all 7 evidence cards. When a line shows a management problem, flag it and pick the problem. You get 10 flags.",
    "Flagging normal business costs points, so flag what the evidence shows.",
    "Stage 2: spend $15,000 on fixes. You can't fix everything.",
    "Your report stays on your device. You'll use it for your reflection."
   ],
   strat:[
    "Split up the cards with your partner, then compare.",
    "On the survey, look for the low bars.",
    "A problem that shows up on two cards is a bigger problem. Fix those first.",
    "Quick fixes like pizza or a bonus feel nice, but they don't fix the cause."
   ],
   steps:[
    "Open The Turnaround, set the minutes, and click <b>Create game</b>. Students join with the code.",
    "Click <b>Make the groups</b>, then <b>Open Stage 1: Investigate</b>.",
    "When most teams have 5+ flags, click <b>Open Stage 2: Fix</b>.",
    "Click <b>Reveal the results →</b> and walk through each company, or skip to the leaderboard.",
    "Show <b>Class results</b> for the most-missed concepts, then hand out the Management Reflection."
   ],
   need:["About 30 minutes of work plus the reveal. Plan a second block for the reflection.","Print the Management Reflection worksheet (one per student)."],
   tip:"The class results list of most-missed problems is your reteach list before the unit test."},
 { id:"hire", name:"Hire Power", unit:"Management", href:"/hire-power/teacher",
   who:"Random pairs (one group of 3 if odd), one device each.", go:"Hire Power",
   learn:[
    "Hiring: deciding what kind of employee fits a company before you look at anyone.",
    "Turning job responsibilities into the skills and experience you need, without two jobs doubling up.",
    "Designing an interview process that checks real skills, track record, and how people act at work.",
    "Grading a plan fairly against a rubric."
   ],
   tell:[
    "You and your partner are the CEO and HR director of a company that needs to hire four people.",
    "Four stages: pick three traits for the kind of employee you want; pick 3 skills and an experience level for each job; build your interview process (6 hours per candidate); rank the four candidates for each job.",
    "The game builds your slideshow as you go. You present it from the board.",
    "When other pairs present, you grade them on five rows. Your grade is how close you come to the engine: same number is 100, one off is 60, two off is 20."
   ],
   strat:[
    "Read the company description twice. The traits it needs are hiding in it.",
    "Give every job different skills. If two jobs ask for the same thing, you're paying twice.",
    "Pick interview steps that find problems a resume hides. Not every step catches something.",
    "Rank candidates by what you said you wanted, not by who has the most years.",
    "When you grade, compare their slides to their own plan. Don't grade them up because they presented well."
   ],
   steps:[
    "Open Hire Power, set the minutes for each stage, and click <b>Create game</b>. Students join with the code.",
    "Click <b>Make the groups</b>, then <b>Open Stage 1: Who we hire</b>.",
    "Open each stage when the class is ready. Use <b>+2 minutes</b> if they need time.",
    "Click <b>Start presentations →</b>. Pairs present, the class grades, then <b>Next company →</b>.",
    "After the last company, click <b>The verdict →</b>. Walk through each company, then <b>Sharpest graders →</b> for the Top 5 and <b>Class results</b>."
   ],
   need:["Building takes about 35 minutes. Presentations take 2 to 3 minutes per pair.","Plan on two blocks for a class of 28: build on day 1, present and reveal on day 2."],
   tip:"Games last 14 days. Click <b>Resume game</b> the next day. If a grader joins late, click <b>Rescore with late grades</b> on the verdict screen."},
 { id:"motive", name:"Motivation Live", unit:"Management", href:"/motivation-live/teacher",
   who:"1 student per iPad (Kahoot style).", go:"Motivation Live",
   learn:["Intrinsic vs. extrinsic motivation, Maslow's hierarchy, and Herzberg's hygiene factors and motivators.","Theory X and Theory Y managers.","Reading motivation data and making the manager's call."],
   tell: KAHOOT_TELL, strat: KAHOOT_STRAT.concat(["Herzberg: fixing a hygiene factor stops complaints, but only a motivator makes people want to work harder."]),
   steps: KAHOOT_STEPS("Motivation Live"),
   need:["Play it after Keep the Crew."],
   tip:"Each game draws a fresh mix of the 42 questions. A student who drops taps <b>Rejoin</b>."},
 { id:"crew", name:"Keep the Crew", unit:"Management", href:"/keep-the-crew/teacher",
   who:"Pairs (one group of 3 if odd). Same partner all six months.", go:"Keep the Crew",
   learn:[
    "Herzberg's two factors: hygiene factors stop people from quitting, motivators make them want to work.",
    "Intrinsic vs. extrinsic motivation.",
    "Different people need different things: Maslow's needs show up in every employee."
   ],
   tell:[
    "You and your partner run a Sole Revival shop for six months.",
    "Each month, read the crew survey and what each employee says, then make two moves within a $1,500 budget.",
    "Label each move Hygiene or Motivator, and Extrinsic or Intrinsic. Every correct label is +5.",
    "Each month you score profit ÷ 100 plus average crew morale. Anyone under 35 morale two months running quits (−25)."
   ],
   strat:[
    "Read the quotes. Each employee tells you what they need.",
    "Fix the complaints first. Motivators don't work while a hygiene problem is still hurting someone.",
    "Expensive moves aren't always better. Some cheap moves raise morale the most.",
    "Watch anyone near 35. One more bad month and they're gone."
   ],
   steps:[
    "Open Keep the Crew, pick 3, 4, or 5 minutes per month, and click <b>Create game</b>. Students join with the code.",
    "Make the groups, then click <b>Everyone's with a partner: open Month 1</b>.",
    "When shops are in, click <b>Close the month now</b> and talk through the results and any resignations.",
    "Click <b>Open Month 2 →</b>. After Month 6, <b>Final results →</b>.",
    "Click <b>Download scores (CSV)</b> for the gradebook."
   ],
   need:["About 40 minutes for six months."],
   tip:"Absent students can play solo later. Every student can print a Shop Report with the Exit Interview Memo."},
 { id:"shift", name:"Shift Manager", unit:"Management", href:"/shift-manager/teacher",
   who:"Pairs (one group of 3 if odd). New partners every two rounds.", go:"Shift Manager",
   learn:[
    "Situational leadership: reading an employee's development level, D1 to D4.",
    "Matching the style, S1 Directing to S4 Delegating, to that level.",
    "What a manager actually says to get someone going."
   ],
   tell:[
    "Each round your group manages one Sole Revival employee.",
    "Diagnose their level (3 points), pick the style (3), choose an opening line (2) and a follow-up (2). Close picks get partial credit.",
    "Then write your own one-liner to motivate them.",
    "The class votes for the line closest to the Perfect Line: +1 per vote, +3 for the top line, +1 for voting."
   ],
   strat:[
    "Two questions: can they do it, and do they want to? That gives you the level.",
    "New and excited needs direction. Skilled but unsure needs support, not more instructions.",
    "Your first two picks lock once you speak, so diagnose before you talk.",
    "Watch for the twist rounds: the same person on a new task may be a different level."
   ],
   steps:[
    "Open Shift Manager, pick the minutes per round and the vote time, then click <b>Create game</b>.",
    "Students join with the code. Make the groups, then click <b>Everyone's with a partner: start Round 1</b>.",
    "Click <b>Close it now</b> when groups are done, then reveal the true level.",
    "Click <b>The Perfect Line and the vote →</b>, then <b>Close voting now</b>.",
    "Go on to the next round. After the last, <b>Final results →</b>."
   ],
   need:["3 to 5 minutes a round plus a 45 to 90 second vote."],
   tip:"Use ✕ to hide a line during the vote."},
 { id:"blitz", name:"Marketing Blitz", unit:"Marketing", href:"/marketing-blitz/",
   who:"2 to 12 teams. Projector only, no devices.", go:"Nothing. Students watch the projector.",
   learn:["Review of the whole marketing unit: target marketing, emotional marketing, the media buy, ad channels, social media ads, and segmentation.","The math: CPM, impressions, cost per sale, and profit."],
   tell:["Your team agrees on ONE answer and writes it on your whiteboard.","Each right answer is 1,000. Gold questions are worth double: 2,000.","Streaks: +100 for each right answer in a row after the first, up to +500."],
   strat:["Do the math on paper. Most of the hard questions need it.","Profit is the score, not impressions or clicks.","Don't break your streak by rushing. A right answer every time adds up fast."],
   steps:[
    "Open Marketing Blitz, set the number of teams and their names, and click <b>Start game</b>.",
    "Read each question. Use <b>+10 seconds</b> or pause if teams need time.",
    "Click <b>Reveal answer</b>, then tap each team that got it right (or <b>All correct</b>).",
    "Click <b>Leaderboard</b> after each question. The podium shows at the end."
   ],
   need:["A whiteboard and marker for each team.","Calculators."],
   tip:"If the browser closes, click <b>Resume saved game</b> to pick up where you left off."},
 { id:"showdown", noqr:true, name:"Ad Buy Showdown", unit:"Marketing", href:"/ad-buy-showdown/teacher",
   who:"Agencies of 2 or 3, one device each.", go:"Ad Buy Showdown",
   learn:["Building a social media ad buy: objective, location, age groups, interests, creative format, and budget split.","Matching the platform and the targeting to the client's customers."],
   tell:["Six clients, six rounds. Each round you read a client brief and build their ad buy.","Every agency's campaign launches at the same time.","You're graded on each decision against the model answer."],
   strat:["Read the brief twice. The right audience is hiding in it.","Narrow targeting beats broad when the client sells to a specific group.","Put the budget where the customers are, not split evenly by default."],
   steps:[
    "Open the console, go to <b>Games</b>, pick <b>Class game</b>, name it for the period, and click <b>Create and make active</b>.",
    "Students open <b>Ad Buy Showdown</b>, tap <b>Join class game</b>, and create or join an agency.",
    "On <b>Control</b>, click <b>Open Round 1</b>. Use <b>Show the client brief</b> on the board.",
    "When agencies lock in, click <b>Close and launch</b>, then <b>Review every buy</b>.",
    "Open the next round. After Round 6, <b>Show final standings</b>."
   ],
   need:["The launch deck and opener worksheet from Schoology or Drive."],
   tip:"The <b>Review</b> tab grades every agency's buy decision by decision, with the model answer."},
 { id:"crisis", name:"Brand Crisis", unit:"Marketing", href:"/brand-crisis/teacher",
   who:"Pairs, one iPad per team.", go:"Brand Crisis",
   learn:["How a company protects its brand when something goes wrong.","Why trust matters more than one week of sales.","Weighing the cost of a response against what it saves."],
   tell:[
    "Round 1: you run Strider Sneakers. Round 2: you run a crisis PR agency, and every crisis is a new client.",
    "Each crisis has 8 responses. Pick one and lock in. Then a twist card shows what happened next.",
    "Trust, sales, and your crisis budget carry over to the next crisis.",
    "Brand value = weekly sales × 52 × trust + cash left. The top 3 teams make the Hall of Fame."
   ],
   strat:["Trust multiplies everything. Losing trust costs more than spending money.","The cheapest response isn't always the best, and the most expensive one isn't either.","Saying nothing sometimes works and sometimes blows up. Ask how bad the story will get."],
   steps:[
    "Open Brand Crisis, pick Round 1 or Round 2, the crises, the time to decide, and a class name, then click <b>Create game</b>.",
    "Pairs open <b>Brand Crisis</b>, type both first names, and tap <b>Join as a team</b>.",
    "Click <b>Start: first crisis</b>. When teams lock in, <b>Close voting now</b>, then <b>See the results →</b>.",
    "Click <b>Next crisis →</b>. After the last, <b>Final results</b>, then <b>Hall of Fame</b>."
   ],
   need:[],
   tip:"The Hall of Fame is at <b>/brand-crisis/winners</b>. Show it at the start to raise the stakes."},
 { id:"ladder", name:"Marketing Ladder", unit:"Marketing", href:"/marketing-ladder/teacher",
   who:"Tables of 3, one student per iPad.", go:"Marketing Ladder",
   learn:["Review of the whole marketing unit, segmentation included.","Set 1: terms and definitions. Set 2: scenario questions with new companies.","Making a $100,000 buy across segments, channels, platforms, or ad emotions."],
   tell:[
    "Each round: vocab questions, then a $100,000 buy in $10,000 blocks, then results.",
    "You compete against the two people at your table. 1st gets +150, 2nd gets +75.",
    "1st places move together, 2nds together, 3rds together. Points add up all game."
   ],
   strat:["Every block has to earn back more than $10,000. Unspent blocks are kept, not lost.","Don't put it all in one place. Returns shrink as an option fills up.","Speed counts on vocab, but a wrong answer costs more than a slow one."],
   steps:[
    "Open Marketing Ladder, pick the set, rounds, vocab per round, timers, and <b>Ladder</b> or <b>Regroup by place</b>, then click <b>Create game</b>.",
    "Students join with their first name. Click <b>Seat the tables</b>.",
    "Click <b>Everyone's seated: start Round 1</b>. Use <b>Show answer now</b> on each vocab question.",
    "Click <b>Close buys now</b>, then <b>Table results →</b>.",
    "Click <b>Seat Round 2 →</b>. After the last round, <b>Final results →</b>."
   ],
   need:["Tables numbered. <b>Print table signs</b> in the lobby makes them for you."],
   tip:"Use ✕ to remove an absent student. They rejoin with the same name and keep their points."},
 { id:"adlive", name:"Ad Buy Live", unit:"Marketing", href:"/ad-buy-live/teacher",
   who:"1 student per iPad (Kahoot style).", go:"Ad Buy Live",
   learn:["Social media ad terms and the math: CPM, impressions, clicks, and cost per sale.","Platform audiences, targeting, ad formats, and campaign calls."],
   tell: KAHOOT_TELL, strat: KAHOOT_STRAT.concat(["Impressions = budget ÷ CPM × 1,000."]),
   steps: KAHOOT_STEPS("Ad Buy Live"),
   need:["Play it after Ad Buy Showdown."],
   tip:"A student who drops taps <b>Rejoin</b> on their iPad."},
 { id:"lineup", noqr:true, name:"Build the Lineup", unit:"Marketing", href:"/build-the-lineup/teacher",
   who:"Teams of 2 or 3, one device each.", go:"Build the Lineup",
   learn:["Market segmentation: one product, three kinds of customers.","Building a version of a product for each segment and pricing it.","Fixing a lineup after seeing how customers reacted."],
   tell:["Read the case file. It describes three customer segments.","Build a version for each segment: pick its features and set its price.","Launch 1 shows how each segment reacted. Fix your lineup for Launch 2.","Most profit wins."],
   strat:["Give each segment its must-have features first. Without them, they won't buy.","A low price doesn't win if you lose money on every sale.","Use Launch 1 to learn. Check which segment didn't buy and why."],
   steps: CONSOLE_STEPS("Build the Lineup", "Open Launch 1", "Close and reveal"),
   need:["The launch deck and student guide from Class files below.","Print the case file for the company you pick."],
   tip:"Self-paced games let teams work through several companies and send you a report."},
 { id:"mediabuy", noqr:true, name:"Million Dollar Media Buy", unit:"Marketing", href:"/media-buy/teacher",
   who:"Teams of 2 or 3, one device each.", go:"Media Buy",
   learn:["Target marketing: picking which customer segments are worth the money.","Reading a brief to find the customers who actually buy."],
   tell:["Each year you split $1,000,000 across customer segments in $100,000 chips.","Four years. Each year brings news that changes the market.","Highest return wins."],
   strat:["Read the brief for who buys the most, not who sounds biggest.","Read each year's news before you buy. What worked last year may not work now.","Spread out a little. Market luck can swing any one segment."],
   steps: CONSOLE_STEPS("Media Buy", "Open Year 1 buying", "Close buying and reveal"),
   need:[],
   tip:"Put <b>The Brief</b> tab on the board while teams buy."},
 { id:"windy", noqr:true, name:"Windy City Ad Buy", unit:"Marketing", href:"/windy-city/teacher",
   who:"Teams of 2 or 3, one device each.", go:"Windy City",
   learn:["Advertising channels: which Chicago channels reach which customers.","Comparing the return on each channel."],
   tell:["Spend $1,000,000 across nine Chicago ad channels in $100,000 chips.","Four years. Each year brings news that changes the market.","Highest return wins."],
   strat:["Match the channel to where the company's customers actually are.","The biggest audience isn't the best buy if they won't buy the product.","Read each year's news before you buy."],
   steps: CONSOLE_STEPS("Windy City", "Open Year 1 buying", "Close buying and reveal"),
   need:[],
   tip:"Put <b>The Brief</b> tab on the board so everyone can see the nine channels."}
];
(function () {
  const sel = document.getElementById("howSel"), body = document.getElementById("howBody");
  if (!sel || !body) return;
  const groups = {};
  HOW.forEach(g => { (groups[g.unit] = groups[g.unit] || []).push(g); });
  sel.innerHTML = Object.keys(groups).map(u => '<optgroup label="' + u + '">' + groups[u].map(g => '<option value="' + g.id + '">' + g.name + '</option>').join("") + '</optgroup>').join("");
  const li = a => '<ul>' + a.map(x => '<li>' + x + '</li>').join("") + '</ul>';
  function show(id) {
    const g = HOW.find(x => x.id === id) || HOW[0]; sel.value = g.id;
    const go = g.go.startsWith("Nothing") ? g.go : '<strong>' + g.go + '</strong> on the student site' + (g.noqr ? '' : ', or scan the QR');
    body.innerHTML = '<div class="ttl">' + g.name + '</div>' +
      '<div class="meta"><div><b>Who plays</b>' + g.who + '</div><div><b>Students go to</b>' + go + '</div></div>' +
      '<h3><span class="scr">What they learn</span><span class="prt">What you will learn</span></h3>' + li(g.learn) +
      '<h3><span class="scr">Tell them before you start</span><span class="prt">Before you start</span></h3>' + li(g.tell) +
      '<h3><span class="scr">Strategy to share</span><span class="prt">Strategy</span></h3>' + li(g.strat) +
      '<div class="tchr"><h3>Steps</h3><ol>' + g.steps.map(x => '<li>' + x + '</li>').join("") + '</ol>' +
      (g.need.length ? '<h3>Before class</h3>' + li(g.need) : '') +
      '<div class="tip">' + g.tip + '</div></div>' +
      '<a class="open" href="' + g.href + '">Open ' + g.name + ' →</a>';
    try { localStorage.setItem("ibHowGame", g.id); } catch (e) {}
  }
  sel.onchange = () => show(sel.value);
  let saved = null; try { saved = localStorage.getItem("ibHowGame"); } catch (e) {}
  show(saved || HOW[0].id);
})();
