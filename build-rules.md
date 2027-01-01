# Build rules carried as files (Build Stack v4 ch.41 item 1) — each a Chair ruling, dated
- Item 381 (9 Nov 2026): a public repository holds no governance records. State files, ballots and briefs go to the Complete Package; build-config.json points the state file outside the repository tree.
- Item 368 (2 Nov 2026): the app roster (`_councilRoster()` in Dash) is the council ballot: 72 seats, 725.0. Superseded 11 Dec 2026 by Item 559: 72 seats, 737.0, with the Board of Advisors.
- Google/Gmail (Chair ruling, 10 Nov 2026): the Chair does not use Google. Dash names no Google or Gmail product as a firm channel, tool or connector; everything Google and Gmail is struck. Kept and named: the voice-guard names, the icon-font definitions, the data matchers on other parties' data, and the one roster career fact.
- Gate (5 Nov 2026): raw plus a fresh clone agreeing; the API tree is third when it answers, its refusal recorded with status and time; exit codes are read from the program.
- A Chair's figure is a claim, and so is the build session's: measure it before acting on it.

## The standing sweep (Item 485, 27 Nov 2026)
- `python3 sweep/sweep.py --control` first: it plants a missing link and a thrown error in a copy, and must catch both.
- `python3 sweep/sweep.py` before every delivery that touches the CEO area or a standalone: every standalone clicked, every link target checked, every download opened, all 54 CEO screens exported to Excel and opened, and the CEO pack opened. Exit 1 means do not ship.
- `.github/workflows/sweep.yml` runs both on every push to `branch`. A red run is a fault to fix, not a warning.
- The live read-back after a push still applies: the sweep proves the build, the read-back proves what is served.

## Item 494 Pass A (28 Nov 2026): no dead button
- Every screen has its own address, #screen-id, derived from the sidebar. An address the sidebar does not hold is ignored.
- A button that only flashes a line is a fault. Row buttons open the record behind them; a refusal carries its route (the missing field is focused, or a panel offers the screen where the set-up lives).
- Every screen ends with a Continue bar: the next screen in its dropdown, back to the dropdown's first screen, Ask Brain, Second Seat.
- sweep/deadbtn.js re-clicks every control in sweep/dead-controls.json and fails on nothing, flash-only or error. The control run plants a row button that flashes again and must catch it.

## Item 494 Passes C to I (28 Nov 2026)
- Theme: DashRite dark, colours read from dashriteadvisory.com (navy #0d1526, red #e0304a / #c8102e, link blue #6fb4ff) and navy 243B66 from the Word standard. New colour goes in as a token, never a hand-typed hex.
- Charts: one engine. An element with class dr-chart and data-chart JSON is drawn as SVG with axes, hover values, entry animation and a source line. Empty and Blind render as words, never as a zero bar.
- Print: printNode adds the letterhead, title, print date, source line and page numbers; cards never split across pages.
- Live charts (Dash Brain › Brain) derive every figure from the book, example rows excluded. The 48 static dashboard pages are labelled snapshots of 19 October 2026 and link to the live charts.
- ERP registers on the shared engine: Vendor register, Purchase orders, Budget vs actual (actual read from the expense ledger, never typed), Inventory.

## Item 494 remainders (28 Nov 2026)
- Labels live in the templates: every input, select and textarea carries aria-label, and every icon-only button carries one from its title or icon. The render watcher is throttled (never starved by constant updates) and re-applies names the renderer strips.
- Generic row buttons show the row they act on: Open, View, Read and Review become, for example, "Open Gross margin".
- sweep/a11y.js runs axe-core on the screens in sweep/a11y-screens.json; critical and serious findings above sweep/a11y-baseline.json fail the sweep. The control plants a low-contrast Continue label and must catch it.
- dash-cloud.js is the firm account layer. It shows nothing while dash-api reports accounts off. Keys live only in Vercel.
- Charts (Item 494 remainder): every existing chart mark that carries its own value label grows in, brightens under the pointer and shows its label in one styled tip. Bar columns built from styled blocks grow in. The data each chart draws is unchanged; new charts use the engine (dr-chart).

## Item 495 (28 Nov 2026)
- Brand blue from the canonical files: Monogram 1 royal #3051A2, Logo 4 cyan #24C5EB. The ground, header band, sidebar and cards use them; status colours (red, amber, green) are never replaced by blue; print stays white with the letterhead.
- One name per screen. A standalone copy that has no screen of its own is a twin (DR_TWINS): it takes the sidebar screen's name, its address opens the sidebar screen. sweep.py names() fails on two non-twin screens sharing a title; the control plants one.
- Email links open a new Outlook message; a modified click keeps the plain mail link.
- A dated record offers Add to calendar (.ics, RFC 5545).
- The service worker serves each page from the device's copy first and refreshes it in the background; a newer build is announced with Reload now.
- The firm book saves section by section; each person's screen state (view, tabs, filters, drafts) never goes to the firm.

## Item 559 (11 Dec 2026) — Board of Advisors
- Three tiers, read from the roster and never typed: the Council of 63 seats at weight 10 (630.0), the Board of Advisors of 8 seats at 92.0 (Chief Advisor mindset 13; platform and velocity 12; L1, L2, A1, A2 and sales 11 each), and the Chair at 15. Total 737.0.
- The Board may veto out a passed motion or veto in a refused one. A veto needs more than half of the Board's 92 (the line is 46.5). On a tie the Chief Advisor's side decides. A Board seat that reads Blind casts nothing. The Chair rules last on everything.
- No single seat vetoes. The Brain and Second Seat answer from the same Board record.
- sweep/board559.js reads the seats, the line and six fixed cases; the control run plants a council seat on the Board and must catch it.

## Item 561 (12 Dec 2026) — Dash Mentorship, the final build brief
- Eleven seats, read from one list (SEATS in standalone-extras.js, the page cards, the Members and Office hours selects, and mentxSeats in Dash): AI and Automation; Technology and IT Systems; Operations and Process Excellence; Growth, Scaling and Entrepreneurship; Sales and Revenue; Marketing, Brand and Visibility; Finance, Capital and Tax; Leadership and Executive Coaching; Health, Longevity and Wellness; Mindset, Relationships and Resilience; Human Resources and People Operations.
- The Dash CRM is private to the Chair and carries the full pricing structure: the three member tiers (approved 1 Dec 2026), the mentor rates (ratified 12 Dec 2026), the Pricing structure panel and the CEO workbook's Mentor rates and Events P&L tabs. No price appears on dashriteadvisory.com.
- New registers: Mentor candidates, Member pipeline, Dash Executive Leader Program, Certificate register (issued only with mentor sign-off and Chair confirmation; a completion certificate, never a certification), Development credits, Mirror Review, WhatsApp decisions, Advisory Bench decisions, Magazine features (consent first), Events and gatherings (go or no-go at eight confirmed; net for Dash Books). Panels: Pricing structure, Seat availability, Events P&L. The Mentors register caps capacity at three.
- sweep/standalones.js expects 18 tools with 18 sample sets on Dash Mentorship.

## Item 560 (12 Dec 2026): Dash CRM · A World-Class ERP Software Program
- The product name rides the tab of every screen (screen first, then the name), the sidebar under the mark, every standalone and every dashboard, and the website Dash page.
- The sidebar runs in the Chair's order: Work, CEO, Performance, Dash Brain, Clients, Sales, Business Development, Delivery, Money in & out, Books, Dash Tax, Dash Payroll, People, Learn, Tech & continuity, Owner, then the standalones. Proposals & Contracts folds into Sales and Marketing & Brand into Business Development. No screen address changed; DR_HOME, nav-screens.json and ceo-screens.json are regenerated from the app by the build, never typed.
- New registers ride the x473 engine (connectors.x473.<key>) with `x5: 1` and a line prefix `pre`. Reads and the tool card come from `_x560`. A read with nothing on file says Empty; a read that cannot be computed says Blind with its reason.
- The Rulebook seed is not in this repository: it is governance text, so it lives in the Complete Package and the Chair imports it. A customer book's Rulebook starts empty.
- Dash prepares; the Chair pays, sends and files, and the CPA and the payroll provider file. Nothing in Item 560 sends, pays, files or enters a credential.
- No client name on a public page: the standalones and dashboards carry none. The firm book's own seed in the app bundle still names the client (sweeps read it); that is the Chair's to rule on.
- The chart kit (ck560.js, and the same code inside the app) gives every chart a name, keyboard focus, View as table (T or Enter), CSV and PNG export, reduced motion and a 390 px fit.
- The model layer runs through dash-api /api/intent by kind (draft, find, ocr). With no key it reads Not run with the reason.
- Sweep: sweep/i560.js by known answer; control plants 163 firmdec560 and 164 ask560.

## Item 562 · Dash Mentorship across Dash (12 Dec 2026)

- The in-app Dash Mentorship overview reads Mentors Who Build Together and the eleven seats, two or three mentors in each set; the launcher and the offering card say eleven seats.
- The price catalog carries the three member tiers and the mentor rates ($49, $79, $149 a month, or $490, $790, $1,490 a year), with the Founding Six and founding-member rules. Prices stay in Dash only, never on the website.
- Dash Books: `_ruling1212m` adds 4040 Dash Mentorship memberships after 4030 on the firm book (never in a customer book). `fracAcct` posts Dash Mentorship invoices to 4040, which counts as recurring revenue in every revenue and recurring read.
- The Rulebook takes the Dash Mentorship addendum seed (DM1 to DM40), so Ask the Brain and the Second Seat answer from the Chair's rulings and the ratified Council decisions. The seed lives in the Complete Package, never in this repo.
- The chart kit (ck560.js) leaves keyboard focus to Dash's own Item 553 chart kit inside Dash, so the control plant kittab is caught again.
- Sweep: i560.js checks the eleven-seat card and 4040 on the chart of accounts.

## Item 565 · Dash Mentorship: ten seats (12 Dec 2026)

- Chair ruling: Technology and IT Systems is folded into AI and Automation. Every seat list now reads ten seats, numbered 1 to 10: the standalone's seat cards, the Members and Office hours selects, SEATS in standalone-extras.js, mentxSeats in Dash, the overview card, the launcher note, the offering card and the Seat availability panel.
- The CEO workbook's Seats tab reads The ten seats; AI and Automation covers the business technology underneath it. Recalculated with zero errors.
- Sweep: i560.js reads the ten-seat card.
- The website and the Complete Package carry the same ten seats; the website shows no prices.
- Chair confirmed (12 Dec 2026): Human Resources and People Operations sits beneath the Chair in an advisory form, held by the Executive HR Board Advisor, with no further candidates. The Seats tab reads so. Featured seats for the 2027 gatherings and the tagline are confirmed; event venues sit in the Complete Package.
- Council (12 Dec 2026): Moe Falah leads Growth, Robert Griffith second, David Meltzer invited through the Chair's LinkedIn. Gathering target dates (Thursday and Friday) and the sales-tax recommendation sit in the Complete Package; the CPA confirms sales tax, Texas first.

## Item 566 · Dash People Performance (12 Dec 2026)

- Eleven registers under People, in the People Performance folder: People read, Review cycles, Reviews & 360, Feedback & recognition, Talent grid, Growth & performance plans, Succession, Engagement surveys & eNPS, Compensation cycle, Skills & competencies, Weekly updates. They join the existing Check-ins & 1:1s, Engagement pulse, Reviews, Growth & ladder, Compensation, Pay equity and OKRs.
- People rate people: Dash counts, compares and flags, and never writes a rating, a potential call or a pay decision. A rating with no evidence reads Blind and stays out of calibration; the grid counts only calibrated lines; survey results under five answers are held.
- Known answers (sweep/i560.js): 5 promoters, 2 passives and 1 detractor of 8 answers from 10 invited read eNPS +50 and 80%; pay $90,000 on a $100,000 midpoint at 5% against a $4,000 pool reads compa-ratio 0.90 and $4,500 of $4,000 (113%), over the pool; a rating with no evidence reads 1, left out of calibration.
- The package lives in the Complete Package, Dash Packages, Dash People Performance - 12 Dec 2026 (14 Word documents and the workbook), never in this repo.

## Item 567 · Dash Ascend (12 Dec 2026)

- Chair rulings: People Performance is renamed Dash Ascend; it is a sidebar header (after People, subtitle "Image First. Pulsing Momentum."), not a standalone; it is the performance management system for everyone who works for DashRite (employees, fractional operators, mentors, contractors) and the product installed for clients.
- Four sub-folders: Pulse (asone, pfupdate, pffeed, pfsurvey, aswarn), Ascend (pfcycle, pfreview, pftalent, pfplan, pfsucc, aspromo, pfcomp, pfskill, asassist), Momentum (pfread as the Ascend scorecard, asgoal, asqbr, asteam), Lean & value (asleader, astier, askaizen, asvcp, asint, asexit, aschange). Screen addresses of Item 566 are kept.
- Manager Effectiveness Score: 30 check-in completion (asone held), 30 team survey ((eNPS + 100) / 2), 20 retention (100 less leavers over headcount, asteam), 20 upward reviews ((average − 1) / 4 × 100); Blind until all four exist. Location and brand views on the scorecard.
- Fractional operators: never an improvement plan or the pay guide; a wrong plan type raises a flag in the plans register and in Early warning.
- Ascend Assist: drafts only; every feature off until a Switch line turns it on; drafts logged with a named reviewer; never rates or decides.
- Dash Books: `_ruling1212a` adds 4050 Dash Ascend packages and subscriptions after 4040; `fracAcct` posts Dash Ascend invoices there; recurring in every read. Price catalog entry with five packages marked Chair to set.
- Known answers (sweep/i560.js): Plant M with one-on-ones 1 of 2 held, team eNPS +50, 1 leaver on 10, upward rating 4 reads 71 of 100; Assist reads None before any switch; Dash Ascend is a sidebar header.
- The content folder lives on the Chair's Desktop (Dash Ascend - 12 Dec 2026), never in this repo; the Rulebook seed addendum AS1 to AS30 is imported into the live Dash.

- Item 567 follow-up: the 4040 and 4050 rulings re-add their account when a restored book lost it, even if the ruling already ran.

- Item 568: Dash Ascend prices set by the council (Pulse $1,500/$2,500/$3,500; Momentum $1,750/$2,950/$3,950; Full $4,950/$8,950/$13,950; Subscription $395/$695/$1,095 a month; Coaching Track $495/$895 a month); DashRite's text check-in number (786) 972-1252 on the Weekly updates screen.

## Item 571 · Dash Mentorship gatherings and sales tax in Dash Books and Dash Tax (12 Dec 2026)
Closes section 12 of the Dash Mentorship build-out brief (12 Dec 2026).
- `_ruling1212g` (firm book only): adds 6045 Dash Mentorship gatherings after 6040 and re-adds it if a restored book loses it; maps the expense category "Dash Mentorship gatherings — venue, AV, streaming, captions" to 6045; seeds once 18 classes (ten seats DM-S01–S10, eight 2027 gatherings DM-G…), six nexus states (FL, GA, TX, IL, NY, NV, each "CPA to rule") and 15 Taxability matrix lines (Texas memberships first).
- New register `dmtax` Taxability matrix under Dash Tax › Tax registers. Nexus gains a Note field.
- fracAcct: DM-EVT and "gathering ticket" route to 4040. `Component.dmAnnual`: a yearly mentor rate (DM-MEN-Y, DM-FEAT-Y, or "yearly"/"annual" on a 4040 line) posts Dr 1100 / Cr 2200 and opens a 12-month Deferred revenue schedule that recognizes to 4040; deposit release never touches it.
- Project / class P&L adds class rows (seat or city) when a class has revenue or tagged cost.
- Catalog: the gathering ticket line (price set per gathering in the Events P&L) and the DM invoice codes.
- Standalone: the Events tool carries the eight 2027 gatherings (seeded once per browser via `seed`, a new standalone-kit feature), cost lines to 6045, Net from the total or the lines; the HR seat card reads "held in an advisory form beneath the Chair by the Executive HR Board Advisor".
- Rulebook seed: Dash Mentorship Addendum 2 (DM2A, DM39A, DM41–DM59) is on the Chair's Desktop, never in the repo.
- Known answers (sweep/i560.js): 6045 on the chart; matrix "15 across 7 states", "15 · first: Texas memberships"; nexus ≥ 6 states; Classes "18 active".
- Fixes to the Item 568 Sweep failure (run 49032267039):
  - The load merge rebuilt the chart from the default accounts and kept only `_ruledAccounts` (6090), so 4040, 4050 and 6045 were dropped on every load and the rulings re-added them with a new audit line each time (roundtrip faults; the live book "losing" 4040). `_ruledAccounts` now carries 4040, 4050 and 6045, each kept in its saved place; the 6045 expense category survives the merge.
  - The Dash Ascend screen `aswarn` is "Ascend early warning", so no two screens share a name (Bella goes to the right one).
  - app-mentorship.html: a stray fragment of the removed Technology and IT seat (a topics line and two closing tags) closed the page wrapper before the tools, so Ask this page read no figures. Removed.
  - sweep.py mentorcat compares only the member-tier lines with the page's tiers; the mentor rates and the gathering ticket are catalog lines the page does not publish.

## Item 572 · The Master Comprehensive Build Brief (12 Dec 2026, 7:00 pm MT)
Closes gaps M1 to M19 of document 0 of the Seventh Edition. M20 (Dash Publishing LLC) is held for the Chair.
- 27 new x473 registers: Owner › Executive Team (`exteam`, `critrole`, `capmatrix`); Delivery › Executive Recruiting (`exsearch`, `excoach`) and Tickets & critical care (`dtickets`); Business Development › Networking (`netreg`); Dash Brain › Mirror (`mirrorst`, `mirrorcit`); Performance › Diagnostics (`leaddiag`, `opshealth`), Capacity & expansion (`capplan`, `stategate`), Monthly report & export (`monthrpt`, `pbiexp`); Tech & continuity › ERP implementation (`erpimpl`); Clients › Service (`svclog`, `svcstd`) and Retention (`clretain`); People › Onboard & org (`onbcheck`, `activate`); Dash Ascend › Ascend (`asnine`, `aslevel`, `asscore`, `asroot`, `asrole`) and Momentum (`asmeet`).
- `_ruling1212h` (firm book only, once): seeds the nine offices (the Chair carries them), ten directorates, three EVPs and the Chief of Staff (OPEN, Not built); the Founder, Chair and CEO critical role with all six classes Blind; the ten ERP instruments as the template; the four state-opening gates.
- Figures are worked, never typed: search fee = basis × compensation; people needed = ceil(volume ÷ productivity) + backup; the monthly report reads invoices, payments and expenses; the Power BI export writes six CSV tables whose revenue ties to the invoices.
- Quick links gain a Command Centers group (the launcher and sixteen centers); links.html gains The Command Centers section. The Everlast center is reached through the launcher only.
- Sweep: plant 148 re-laid as the standalone ranked first (the index order alone left the removed sort unread on run 49045732193); the planted share's limit raised to 130 minutes. i560.js carries the Item 572 known answers.

## Item 573 · A tab never writes an older book over a newer one (12 Dec 2026)
The Chair's requirement after the live loss of 12 Dec 2026: the 17 Master Build rules imported in one tab were written over by another Dash tab still holding the older book. Restored the same night; a record-by-record comparison of the live book against the autosave and every set-aside copy found nothing else missing.
- Each tab stamps the book it saves with its own tab id. Before saving, a tab reads the stored book: if another tab saved after this tab opened or last saved, it refuses, marks itself stale and says so. A `storage` event from another tab's save marks it stale at once. A stale tab writes no autosave (refresh, close, or the two-minute timer).
- Books saved before Item 573 carry no tab id, so the first save after the update is never refused. A switch of company (a different store key) is not checked against the old key.
- `sweep/staletab.js`, step `staletab` in the full sweep, by known answer: tab B saves two rules, tab A (older) changes; the stored book is sampled every 250 ms and must keep B's rules; A says it is out of date and writes no autosave; a reload reads B's rules; a single tab still saves. Plants 165 `stalesave` and 166 `staleauto`. Against the build before Item 573 the step reports the loss within 750 ms.
- Item 573b: the live book was overwritten again at 06:26 UTC by a Dash tab still running the code from before Item 573, which saves without a tab id. A save carrying no tab id that is newer than what this tab saw now counts as another tab's, and any storage event for the book marks this tab stale. `staletab.js` adds the known answer (an unstamped newer save is never written over); plant 167 `staleold`.
- Item 573c: plant 149 (`custnav`) went uncaught on run 49077487048, twice. Removing `_bellaHere` alone left `_bellaPre`'s own "open" path, so the customer Ask control still opened 55 of 56 screens locally and all 56 on the runner. Re-laid as the Ask control losing Bella to the copilot (which opens nothing): 1 of 58 opens. In normal use `_bellaHere` runs first and checks `_custAllowed`; `_bellaPre`'s open path is only reached when `_bellaHere` finds nothing, and it uses the same finder, so it opens nothing more.

## Item 574 · Dash Ascend, the standalone with its own sign-in (13 Dec 2026)
- Chair ruling (13 Dec 2026): Dash Ascend is also its own app with its own login, app-ascend.html, beside the Dash Ascend header in the Dash CRM (Item 567), built for client companies. This adds to the Item 567 ruling; the header stays.
- Sign-in is by emailed link (Supabase Auth), read from dash-api /api/public-config exactly as the other standalones. While accounts are off, the page says so and offers the sample company.
- The data lives in dash-api supabase/004_ascend.sql, never in a browser: companies, people (admin, manager, employee, with a reporting line), items (check-ins, one-on-ones, goals, reviews, recognition, development plans), anonymous survey answers and a trail no one can edit. Row-level security decides who reads what; the page never decides access on its own.
- DashRite operators (ascend_operators, seeded with tedick@dashriteadvisory.com) set up each client company and its first admin. The company admin adds people; a person's sign-in is linked to their record only when they sign in with that email. DashRite reads a company's performance records only while that admin has support access switched on (off by default).
- Reading rules: an employee reads their own records and a manager review once it is shared; a manager reads everyone below them in the line; the admin reads the whole company; recognition and company and team goals are read by everyone in the company. Survey answers carry no person, one answer a person a round, and results are held under five answers.
- People rate people: the page counts, compares and flags. A rating with no evidence reads Blind. The Manager Effectiveness Score reads Blind until its four inputs exist (Item 567). Empty means nothing is on file.
- Prices and invoices stay in the Dash CRM (Item 568, account 4050); the page shows none.
- The sample company runs in the browser only, saves nothing, and applies the same reading rules, so each role can be seen as it really is.
- Known answers: dash-api supabase/test_004.sh (53 checks on Postgres 16, including a stranger, a peer, a teammate, the five-answer hold and the trail); sweep/ascend.js, step `ascend` in the full and navonly sweeps. Plant 168 `ascendshare`: an employee reads a manager review before it is shared.

## Item 575 · Dash Ascend, the world-class pass (13 Dec 2026)
- Every person edits their own name, title and location on My profile, downloads their own records, and can sign out here or on every device. Access, manager and email stay with the company admin.
- Managers record one-on-ones (notes and actions), read by that person; the next My week shows "From my last one-on-one".
- Talent & readiness (Ascend Full, managers and admin): readiness and potential with evidence, a three-by-three grid, and per-cycle calibration counts. Readiness is never read by the person it is about.
- Goals carry a status (On track, At risk, Off track, Done) and the goal they support; the scorecard reads goals on track or done, six weeks of check-ins and mood, and a By location table.
- Admins add many people at once from pasted lines, rename the company, and export people, check-ins, goals, reviews and plans to Excel. Only DashRite changes a package or pauses a company (dash-api supabase/005_ascend_v2.sql, company guard).
- How it works explains Pulse, Momentum, Ascend, who reads what, Empty, Blind and Held, and the RITE anchors used in reviews.
- Known answers: test_004.sh now 59 checks; sweep/ascend.js adds readiness privacy, profile save, goal status, CSV import and By location.

## Item 577 · The Standalone Standard, modelled on Dash Ascend (13 Dec 2026)
- Chair ruling (13 Dec 2026): Dash Ascend is the first build of the standard every standalone follows, in the image of DashRite Advisory and of Lattice. What is proved here carries to every app-*.html.
- The kit: `dash-theme.css` (tokens, the navy rail shell, the family's own class names restyled, print, phones) and `dash-shell.js` (window.DashShell: light/dark switch, Jump to on Ctrl+K, toast, the newer-build Reload, CSV and calendar downloads, print). Adopt it with `<link rel="stylesheet" href="dash-theme.css?v=577">` after the page's own style, `<script src="dash-shell.js?v=577"></script>` in the head and `<body class="dk">`. Bump `?v=` on every kit change: sw.js serves any other file from cache until its address changes.
- Look: the DashRite palette only (navy #0D1625 rail, steel #18599A actions, blue #0094C5 focus, cyan #00D2E5, crimson #C6001A), Poppins headings. DashRite dark by default (Chair ruling 13 Dec 2026, Item 578: navy #0D1526, red #E0304A, link #6FB4FF, as Item 494), light one click away and remembered. The spectrum is used once: the rail's top stripe and the active marker. The CRM's own theme ruling (Item 494, DashRite dark) is unchanged.
- The ten parts every standalone carries: (1) a left rail with grouped sections and a top bar holding the page title, Needs you, Jump to, the theme switch and who is signed in; (2) a home that opens on Needs you, each line opening the screen that clears it; (3) a page for every person or record, reached from any name and from Jump to; (4) the database decides access, never the page, and the sample shows each role; (5) reports with Empty, Blind and Held as words, six-period trends, a location view, Print this report and Excel export; (6) anonymous answers held under a threshold (survey five, upward three); (7) AI only as drafts, off until the admin switches it on, names taken out, the saved record naming its reviewer; (8) a Data & privacy screen and Download my records; (9) the rhythm as a calendar file; (10) invite-only sign-up through the Before User Created hook, the page marking its sign-ups with user_metadata.app.
- Proof for each standalone: a known-answer sweep step with plants that must be caught, database tests with a mutation control, no sideways scroll at 390 px, a label on every control, and a live read-back.

## Item 577 · Dash Ascend on the standard (13 Dec 2026)
- Shell and kit as above; the CRM's Dash Ascend header gains "Open the app" (app-ascend.html).
- Manager Effectiveness Score live by manager, Item 567 weights: one-on-ones held over four weeks 30, team eNPS 30, retention over twelve months 20, upward reviews 20; Blind until all four exist, naming what is missing. Known answer: 1 of 2 held, eNPS +50, 1 leaver on 10, upward 4 reads 71.
- New screens: Upward review (twice a year, anonymous, held under three), Org chart, a page for each person, Data & privacy. Needs you on My week and in the top bar.
- Survey bank: the admin adds up to three of ten bank questions; answers anonymous, held under five. Ascend Assist: review evidence and one-on-one agendas, drafts only, off by default (dash-api /api/intent kind "ascend").
- dash-api supabase/007_ascend_v3.sql: leaving day (left_at), company settings checked by the company guard, survey bank answers, upward review tables and functions, ascend_done, and the hook dash_before_user_created. test_004.sh: 91 checks.
- Known answers: sweep/ascend.js adds the kit, MES 71 and Blind, retention, Jump to, org chart, person page, upward hold, survey bank, Assist off then on with names taken out, Needs you, Data & privacy, the calendar file and the sign-up mark.

## Item 576 · Dash Publishing, the standalone with its own sign-in (13 Dec 2026)
- Chair ruling (13 Dec 2026, Rulebook MB19): Dash Publishing LLC stays outside the Dash CRM and gets its own standalone in the Dash family, built the way Dash Ascend was: app-publishing.html, its own sign-in by emailed link (Supabase Auth, read from dash-api /api/public-config), its own records in dash-api supabase/006_publishing.sql. Nothing reads or writes DashRite's firm book. The only link is its card on apps.html under "With its own sign-in".
- Council principles (ballot not run): containment (the publisher's money never shares a book with DashRite's; each role reads only what it needs), simplicity (a few screens that each answer one question), cash as the scoreboard (royalties, costs and profit by title from the statements), people, process, product (the Ascend process, set to a publisher's work).
- Roles, decided by row-level security: owner (everything), staff (titles, launch tasks, readers, rights; never a royalty or a cost), author (their own titles, those titles' tasks and rights, the royalty lines of their titles; adds launch tasks on them; never a cost or the reader list). The operator list is seeded with the Chair's own address, timothyedick@outlook.com, kept apart from DashRite's; the operator who sets up a house with their own email is its owner at once.
- Every record is one row in pub_items (title, sale, cost, task, reader, right). A royalty line needs its month (YYYY-MM), units and amount as numbers; an author's share is a percent 0 to 100; only the owner moves a title to another author; a stale write is refused; the trail cannot be edited. Only whether the EIN is on file is kept, never the number.
- Figures are worked, never typed: royalties and units added from the lines; an author's share = royalty × the title's percent (Blind when the percent is missing, never $0.00); profit by title = its royalties less its own costs; house costs count against the house. Empty when nothing is on file.
- Brand: Dash Publishing's own marks from its Brand Guide (the reversed logo on Ink Navy #1B2A41, Dash Amber #C9711C, Signal Teal #1A7F8E; icons/pub-*.png), not DashRite's monogram.
- Known answers: dash-api supabase/test_006.sh (40 checks on Postgres 16); sweep/publishing.js, step `publishing` in the full and navonly sweeps: profit to date −$447.70 on the sample, Book One $212.70 to earn out, author A's share $418.65, author B Blind, staff read no money, the reading rules, an author's launch task, a royalty line refused with a word for its amount, the last owner, the six-file export, 390 px, labels, and the signed-in writes. Plant 169 `pubstaffmoney`: staff read the royalty lines.
- With the Chair: run 006_publishing.sql in the Supabase SQL editor (as 004 and 005 were), allow https://196969.github.io/dash-app-/app-publishing.html as a redirect URL (Authentication → URL Configuration), then sign in at app-publishing.html with timothyedick@outlook.com and set up the house.

## Item 578 · Dash Ascend, the council review (13 Dec 2026)
- Chair rulings: DashRite dark is the default; email runs through Resend from mail.dashriteadvisory.com (Supabase's own sender sends two an hour and only to the project team; the Microsoft 365 mailbox is refused for automated sending, 550 5.7.708); Supabase Pro waits; the repositories stay public.
- Feedback: private, colleague to colleague, given or asked for; read by the person it is about, their managers, the admin and its writer. A request shows on the asked person's Needs you until answered.
- The admin opens the review cycle (name and due date); Needs you, the review form and the reminders follow it.
- Email: the admin switches reminders on (off by default); Fridays a check-in reminder, the first Monday the survey, seven days and one day before the cycle is due the self review. Only to people who have signed in once and kept reminders on (My profile). Each send is claimed once in ascend_mail_log. The admin emails a sign-in invite to anyone not yet signed in. Vercel runs /api/ascend-run daily at 14:00 UTC; it is safe to call any number of times.
- Check-ins carry "For my next one-on-one", read by the manager; each goal update keeps a "What changed" note.
- Accessibility: axe-core finds no serious or critical issue on any Ascend screen in either theme (the readiness grid is a labelled group; light green #15693F and amber #8A5A00 meet AA).
- Known answers: dash-api test_004.sh 106 checks (008_ascend_v4.sql) and test_578.mjs (the reminder plan, once a person a period, admin-only invites); sweep/ascend.js adds dark by default, feedback privacy, requests, the cycle, the agenda, goal notes, reminders off and the signed-in invite.
## Item 576b · Dash Publishing on the Standalone Standard (Item 577), 13 Dec 2026
- Chair direction (13 Dec 2026, 07:01 MT): Dash Publishing is built in the same format as Dash Ascend, with the council principles. It now follows every part of the Item 577 Standalone Standard: dash-theme.css?v=577 and dash-shell.js?v=577, body.dk, the rail with grouped sections (Money, Books, The house, Help), the top bar with Jump to (Ctrl+K: screens, titles, and people for the owner), Print, Launch calendar and the theme button.
- Home opens on Needs you, each line opening the screen that clears it: overdue launch tasks, tasks due within 7 days, a title with no author share (owner), a live title with no royalty line in two months (owner), a licence ending within 90 days.
- A page per title: about, the author and share (owner edits), six months of royalties, by channel, profit and earn-out, its launch tasks, rights and readers — each read under the same reading rules.
- Data & privacy: what is kept (the EIN is kept as on file or not, never the number), who reads what, what leaves the browser, and Download my records. The launch calendar downloads as an .ics file. Updates arrive through the kit's update bar.
- Invite-only sign-up: the sign-in link marks its sign-up `app: publishing`; dash-api 009_publishing_signup.sql extends the Before User Created hook so only the operator or a person a house owner has added can sign up. Dash Ascend's branch is unchanged word for word (test_006.sh, 47 checks, includes it).
- Palette (Chair ruling, 13 Dec 2026, 08:46 MT): Dash Publishing uses the Dash family palette, the same as Dash CRM and Dash Ascend (kit v=578, Poppins, DashRite dark by default); the Dash Publishing logo and icons stay. The earlier Dash Publishing brand-colour override is removed. Operator (Chair ruling, 08:43 MT): the work address tedick@dashriteadvisory.com only; the house Dash Publishing LLC is live with the Chair as owner. Item 576d (13 Dec 2026): with one house, the page opens it at once, operator or not; an operator who already has a house sees "Set up another publishing house" instead of the open form. Short link: dashriteadvisory.com/publishing (the website repo's publishing/index.html) forwards to this page.

## Item 576e · Dash Publishing, the full upgrade (13 Dec 2026)
- Chair direction (13 Dec 2026, 10:24 MT): check everything live and upgrade Dash Publishing to a world-class publishing system with the council lenses (applied as principles; ballot not run): every button a publisher needs, a Refresh, no broken links, cosmetics, how it all works together.
- Where you are is kept: the address holds the screen (#launches, #title/<id>), so Back, Forward, a reload and a shared link return to the same place; this browser also keeps the last place in each house (localStorage key dash-publishing-place, wrapped in try/catch), so opening Dash Publishing again resumes where you left off. The address wins over the stored place; any stored value that is not a known screen, or a title that is gone, falls back to Today or Titles. Proved clean and with seven worst stored values (Core Build Standard, stored state is a hidden input).
- Refresh (top bar): reads the latest records again and stays on the same screen, with a toast of the time.
- Title page: a way back to all titles; status, publication date and countdown at the top; pen name in the byline; notes; store-page and free-sample links (https only, opened in a new tab with noopener); Edit the details (title, series, number, date, pen name, pages, prices, ISBNs, links, notes) folded behind a toggle; launch tasks ticked done and added right on the page; Remove this title for the owner.
- Remove, everywhere it belongs: launch tasks, costs, readers, rights, people (deactivate and Restore; never yourself, never the last owner), titles. Remove takes two clicks (Confirm remove within five seconds), never a browser dialog.
- Readers and rights change status in place. Titles and Launches run in publication order; Titles shows days to publication; an author's share with no royalty yet reads Not set, and Blind only where a figure cannot be worked.
- Today adds Next publication (opens that title); Due soon names link to their titles.
- Lists widened to the Couch plan: channels add Barnes & Noble Press, Google Play Books, Lemon Squeezy and Payhip; costs add proofreading, copyright registration, author copies, marketing, launch events, store and payment fees, LLC and state filing, business tax receipts, registered agent and professional fees.
- Settings: Your profile (your name, email, role); Set up another publishing house for the operator. Data & privacy shows You to every role. Switch house shows only with more than one house.
- Cosmetics: no focus ring drawn around the whole page after a screen change; the skip link no longer changes the address; the Add a title form folds away once titles exist.
- Known answers added to sweep/publishing.js (step 7c, 8b); plant 170 pubresume (opening again forgets where you left off) is laid in sweep.py and caught.
- Known answers added to sweep/publishing.js: the kit loads; Needs you lists the overdue task and opens Launches; Jump to opens Book One's page reading $212.70 to earn out; the launch calendar and Download my records each give a file; the sign-in link carries options.data.app = publishing. Plant 169 is still caught.
- With the Chair: also run 009_publishing_signup.sql after 006 and after 008_ascend_v4.sql in the Supabase SQL editor.


## Item 579 · Dash Ascend, the four Chair decisions and the first test person (13 Dec 2026)
- Chair rulings: the weekly team-channel post, Microsoft sign-in, phone access and Ascend's own address are built now; compensation stays out of Ascend (pay lives in the Dash CRM payroll) and is a later paid add-on only when a client asks.
- People records carry worker type (employee, contractor (1099), fractional), schedule, work mode and start date. Pay and birth dates are never kept in Ascend; test 103 refuses any such column.
- New starters (start date within the last 60 days or next 30): a "Your first 30 days" card on their My week, a "New starter" mark on My team, and "Welcome X: hold a first one-on-one" on the manager's Needs you until one is held.
- Team channel: the admin saves a Teams workflow address or a Slack webhook (checked against the vendor's address patterns; unreadable from any browser). Fridays one post a week: the count of check-ins in, never a name.
- Microsoft sign-in: provider azure through Supabase; the "Before User Created" hook enforces the company list for Microsoft accounts as it does for email links. The button shows only when MICROSOFT_SIGNIN is on.
- Phone: Dash Ascend installs from the browser (Add to Home Screen); the My profile card gives the iPhone and Android steps. No App Store app. Phone push waits for a signing key the Chair pastes.
- Address: ascend.dashriteadvisory.com, a Cloudflare Worker that serves only Ascend's own files from the Dash build; the server allows the address by default.
- Known answers: test_004.sh 119 checks (010_ascend_v5.sql; 009 is Dash Publishing's sign-up and its gate is kept), test_578.mjs adds the Friday post; sweep/ascend.js adds the contractor, new-starter, work-details, channel and Microsoft checks.
- Chair ruling (13 Dec 2026, 09:54 MT): Dash Ascend signs in by email link only. Microsoft sign-in is switched off (Vercel MICROSOFT_SIGNIN=off, Supabase Azure provider disabled); the code, the Entra app "Dash Ascend" and the gate's verified-email rule stay in place, dormant, should a client ever ask for it.
- Sign-in email: Resend from dash@mail.dashriteadvisory.com through Supabase custom SMTP; the Magic link and Confirm sign up templates carry the Dash band and the subject "Your Dash sign-in link". Microsoft 365 quarantined the first one; it was released with an allow entry.
- Opening screen (13 Dec 2026): everyone, DashRite included, opens straight into their company: the one they last used on that device, or their only one. The company list and DashRite's "Set up a client company" form sit under Switch company, the form behind its own button. Known answer: cloud.py checks the operator lands in the company, a reload reopens it, and the form appears only when asked.
- One way home (13 Dec 2026): the Dash Ascend brand at the top left of the rail goes to My week from any screen (keyboard too), and the company list carries "Back to <company>". Known answer: cloud.py clicks the brand from Goals and from the company list, and the Back button.

## Item 580 · Dash Ascend, the pre-launch audit and second Council review (13 Dec 2026)
- Audit: a click crawl of every screen as the admin, a manager and three employees (190 buttons, 67 screens), a second pass over Needs you, Jump to, the theme, every select, keyboard focus and person pages, and a read-only pass over the live site signed in as the Chair (16 screens) and signed out (desktop and 390 px). No script error, no dead button, no sideways scroll; security headers on the address.
- Settling in: someone who joined under 60 days before the review cycle closes is not asked for a self, manager or upward review that cycle (they may still write one). Needs you, the manager's review count ("1 settling in") and the review picker all follow it; the reviews screen tells the person.
- Honest anonymity: a company under five people is not asked for the monthly survey, and the survey screen says results stay held until five answer; an upward review is not asked for, and is explained, while the manager has under three reports.
- First 30 days: "Read how Dash Ascend works" ticks once the person opens How it works.
- Exports: the people file carries worker type, schedule, work mode and start date; one-on-ones, and recognition and feedback, export too, so the company can take everything it can read.
- Polish: no double full stop after a company name ending in one; the sign-in page is titled Sign in.
- Known answers: sweep/ascend.js adds ten checks; against the version before this item all ten fail.

## Item 581 · Dash Ascend goes live: settings, the old address, phone notifications (13 Dec 2026)
- Chair rulings: Edward Edick is 1099; email reminders stay on for DashRite Advisory LLC; review cycle H1 2027, due 30 Jun 2027; nothing is held back (only the Chair has access); phone notifications built; the unused Microsoft secret deleted (Entra shows none).
- The old GitHub address of Dash Ascend forwards to ascend.dashriteadvisory.com, keeping a sign-in link's token; the forward fires only on 196969.github.io, never on the Cloudflare address or a test server.
- Phone notifications (Web Push): the server makes its own signing key pair on first use and keeps it in ascend_push_keys, which no browser can read (dash-api 012_ascend_push.sql); no one pastes a key. My profile turns notifications on or off per device, sends a test, and says plainly when the browser blocks them or, on iPhone, that Dash Ascend must be on the Home Screen first. Reminders go by email and to each device; a person's reminders switch covers both; a notification carries a title, one line and the address, never a record. sw.js shows the notification and opens Dash Ascend from it.
- Known answers: dash-api test_581.mjs (the notification decrypts with the phone's key and not another's; non-members and other people's devices refused; gone devices dropped; three plants caught), test_004 125 checks; sweep/ascend.js adds the sample note, the turn-on button, the plain failure and sw.js's handlers.

## Item 582 · Sign in with the code from the email (13 Dec 2026)
- The sign-in email ("Your Dash sign-in link", both the Magic link and Confirm sign up templates in Supabase) now also shows a one-time code: "If the app asks for a code instead, type this one-time code".
- The Dash Ascend sign-in screen has "Code from the email" and "Sign in with the code" (verifyOtp, type email). It signs in on the device where it is typed, which the iPhone Home Screen app needs: a link tapped in Mail opens in Safari, not in the Home Screen app.
- Plain messages: email first; numbers only; a wrong or expired code says to ask for a new email and use the newest code.
- Checks: sweep/ascend.js (code path present) and sweep/ascend_code.py (signed-out fake: email check, format check, wrong code, good code signs in). The good-code check fails if the type is changed.

## Item 583 · Dash Software pricing, the first build under Revision 2 (13 Dec 2026)
- Chair direction (13 Dec 2026, 15:36 MT): the Master Standalone Build Brief, Revision 2 (the Dash family of nine) is approved in its entirety and built start to end with no stops. Council: applied as principles and balloted (Chair ruling, 13 Dec 2026). The ballot on the brief was run by the app's own rule (sweep/ballot.js, probe 0 misses); its record files with the governing set, never in this repository (Item 381).
- Catalog: the Dash Retail Services and Dash Self-Serve Software families are retired and replaced by one family, Dash Software: Dash CRM $15 / $35 / $65 per user; Dash Ascend software $4 / $7 / $10 per person ($75 minimum); Dash Books $29 / $69 / $129; Books Payroll preparation $19 add-on on Starter, included on Growth and Pro; Dash Legal $99 / $199 / $349 with Transactions; Dash Client Portal $29 / $79 / $149; Dash Learning and Development $69 / $159 / $299; Dash Suite 15% off three and 25% off all six; annual billing two months free; Founding 25 held 24 months; 14-day trial, no card. Dash Mentorship and the Ascend installs are unchanged.
- Prices live in Dash House only (Chair ruling 3). The standalones show none: the kit's buy card now offers the 14-day trial on the product's own address, or, for a retired standalone, says where it went. The Command rollup no longer quotes a retail price.
- Revenue accounts on the firm book (never a customer book): 4055 Dash CRM, 4060 Dash Books, 4065 Dash Legal, 4070 Dash Client Portal, 4075 Dash Learning and Development subscriptions, beside 4040 and 4050; invoice codes DCRM-, DBK-, DLG-, DCP-, DLD- post to them; all five count as recurring revenue in every revenue and recurring read. A restored book that lost any of them gets them back (connectors.r1213s).
- The owner card's bundle list reads the Dash Suite terms from the Dash Software family.

## Item 584 · Dash House: the private system's name (13 Dec 2026)
- Chair ruling (13 Dec 2026): the GitHub Dash CRM is the Chair's private house, Dash House, for the CEO and the Founders only; "Dash CRM" now names only the new customer product at crm.dashriteadvisory.com.
- Renamed everywhere the private system is meant: the product name on every tab (Dash House · A World-Class ERP Software Program), the sidebar mark, Dash Brain and the Second Seat, the council and lens screens, every standalone and dashboard footer, the apps page, the links page, the manifests and the sweeps (181 places in 83 files); dash-api comments and the model layer; the HOT Leads briefing and links pages.
- Kept as Dash CRM, because they name the customer product: the Dash Software catalog rows, account 4055 Dash CRM subscriptions, its invoice codes and the kit's new-home links.
- Build records above this item keep the name used on their day; they are history.
- The website still describes the old Dash CRM page; it becomes the Dash family page in Item 594.

## Item 585 · Dash Core: one DashRite sign-in across the family (13 Dec 2026)
- dash-api supabase/013_dash_core.sql: a customer company (dash_companies), its people and roles (dash_members: owner, admin, manager, member, guest), the products it holds (dash_entitlements: trial, active, lapsed, cancelled) and a trail no one can edit (dash_audit). One company never reads another's rows. A browser cannot write a product row or mark itself paid; only the trial function and the billing webhook (service role) do.
- The 14-day trial: dash_start_trial (a new company, its owner, 14 days of Growth, no card; three new companies a day at most), dash_add_trial (one trial per product per company, ever). Dash Mentorship has no self-serve trial (invitation only).
- People: dash_set_member (owners and admins; nobody changes their own access; only an owner makes or changes an owner; a company keeps one owner). Support access: dash_support_access, owner only, 0 to 14 days, off by default; DashRite support reads and never writes. Export: dash_export (owner or admin). The switcher: dash_my_products.
- The Before User Created hook keeps the Dash Publishing and Dash Ascend branches word for word and adds Dash Core: an invited person signs up; a stranger signs up only when starting a trial (trial = start); Dash Mentorship by invitation.
- Server: the product list, accounts (/api/me), checkout (company, product, tier; owner or admin only) and the Stripe webhook (writes dash_entitlements) are on Dash Core. /api/public-config names the products and their addresses and sends no price. Every family address is an allowed origin.
- Proof: test_013.sh 53 checks with a mutation control; test_014.sh 31 with a mutation control; test_585.mjs 12 (no price sent, with a planted price caught); test_004.sh 125 and test_006.sh 47 run against the new hook.

## Item 586 · Dash CRM, the customer CRM (13 Dec 2026)
- dash-api supabase/014_dash_items.sql: one items table for every customer product (as Dash Publishing keeps one), with who may read, write and remove each kind in dash_kind_rules. An ended trial still reads (so the records can be downloaded) but writes nothing; a stale write is refused; a record keeps its company, product, kind and creator; a guest reads only records shared with them; DashRite support reads only while switched on. Dash CRM's twelve kinds are seeded.
- dash-product.js and dash-product.css: the engine every customer product runs on, carrying the ten parts of the Standard, the 576e additions and Dash Core (sign-in with the emailed link or code, the trial, the product switcher, People, Plan with no price shown, Data & privacy with support access and Download my records, getting started). Records are drawn with DOM nodes and text only.
- app-crm.html: Dash CRM. Today (Needs you: a deal with no next step or a late one, overdue tasks, renewals within 90 days, a sent quote past its date, open quality items, a possible duplicate contact; figures: weighted pipeline (Blind until every open deal has a value and win chance), win rate (Blind until five deals close), renewals in 90 days, open tasks); the owner dashboard (quarterly priorities, decisions to review, company rollup); deals, the pipeline board and the forecast by month; companies and contacts (with email consent); quotes with totals from the price list; renewals; tasks; activities; quality checks; quarterly priorities; the decision log; the deliverability check; lead-capture forms. Absorbs Dash Command's owner dashboard, priorities, decision log and rollup, Dash Growth's pipeline, quotes, renewals and deliverability, and Dash Operations' quality checks.
- Held, said on the screen: the embed code that posts website leads straight in waits for the intake address (a server function; Vercel's Hobby plan is at its twelve); email and calendar sync is version 2.
- Address: crm.dashriteadvisory.com through the Cloudflare Worker workers/dash-products-worker.js (one Worker for all six product addresses, serving only that product's page and the kit, with security headers). The apps page lists Dash CRM under With its own sign-in.
- Sweep: sweep/product.js runs every product in sweep/products.json by known answer (sweep/crm586.json); plant 171 crmnext (a deal with no next step left off Needs you) is laid in the control and caught.

## Items 587–591 and 593 · the product family on Dash Core, and the old launchers retired (13 Dec 2026, Master Standalone Build Brief Revision 2)
- Item 587, Dash Mentorship (app-mentorship.html): seats, mentors, candidates, members, pairings, sessions, posts, eight gatherings, registrations, certificates, features, decisions and the mirror, with the program report. Member-only: no price appears on the page; the House keeps Mentorship pricing, and the catalog tiers are swept as never shown.
- Item 588, Dash Client Portal (app-portal.html): clients, messages, files, intake, tasks, invoices, reports and deal views. A guest reads only the records shared with their email.
- Item 589, Dash Books (app-books.html): sixteen kinds, including employees, pay bands, timesheets and pay runs, with reports, the register and the 1099 view (the 1099 threshold note reads $2,000 for 2026 payments, to be confirmed with the CPA). Payroll is preparation only: no SSN, bank account number or full EIN is stored, and nothing is filed or paid from Dash.
- Item 590, Dash Legal (app-legal.html): twelve kinds with Transactions (from Dash Deals), the signature page with sign or decline, and the radar. On screen: not legal advice, and never a valuation opinion. Built-in e-signature waits on counsel review.
- Item 591, Dash Learning and Development (app-learn.html): nine kinds, the leaders view and procedure read-and-sign. Completions reach Ascend by CSV in version 1.
- Every product runs on dash-product.js and Dash Core (one sign-in, a product switcher, a 14-day trial with no card, an owner may self sign up, everyone else is invited), with database scripts 015 to 019 in dash-api. Each is swept by sweep/product.js by known answer (sweep/mentor587.json, portal588.json, books589.json, legal590.json, learn591.json).
- Item 593, retirement: app-command, app-growth, app-projects, app-connectors, app-people, app-acquisitions, app-brain, app-one, app-founders, app-offerings, app-compliance and app-fractionals are forwarders that open their new home. The launcher kit (standalone-kit.js, standalone-extras.js, standalone-cloud.js), the eleven CEO workbooks, the retired manifests, sweep/standalones.js and sweep/ask.js are removed. sweep/sweep.py sweeps the forwarders and the six products in their place.
- The registry (APPS in the House) now lists the customer family of seven: Dash CRM, Dash Ascend, Dash Books, Dash Legal, Dash Client Portal, Dash Learning and Development and Dash Mentorship. apps.html and links.html are regenerated from it; Dash Publishing sits apart (its own company, gate.py OUTSIDE). gate.py reads the House's own areas from its read bus, so the bus, census, dropdown and actions map are checked against the House, not the family.
- Dash House naming: the House's areas read House Command, House Growth, House Operations, House People, House Systems, Dash Legal · Transactions (was Dash Deals), Dash Learning and Development (was Dash Learn), and Books · Payroll (was Dash Payroll; there is no Dash Payroll product). The sidebar group Eleven standalones reads Dash family.
- Offerings: the catalog reads seven offerings (Interview Readiness, Dash CRM, Dash Books, Dash Client Portal, Dash Ascend, Dash Learning and Development, Dash Legal). offering-crm.html and offering-ascend.html are new; the Command, Growth, Operations, People and Systems offering pages forward. No offering page carries a price.

## Item 592 · Dash Ascend additions: Dash People merged in (13 Dec 2026, Master Standalone Build Brief Revision 2)
- New in Ascend: 1:1s (a shared agenda either side adds to, and what was agreed), Time off (asked in hours, decided by the manager or the admin, the year's approved hours added up), Policies (each person signs each policy version; a signature records the time and cannot be changed; the admin sees who has signed), Offboarding (a manager or the admin, never for oneself, with the last day and five dated steps), the HR calendar (admin: compliance dates with owners, overdue first) and the Safety log (admin: the OSHA 300 log by its columns, 301 details, the 300A year summary, a privacy case withholds the name, a CSV of the 300 log). Pulse surveys (held under five answers) and praise were already in Ascend.
- Pay never appears in Ascend: a record carrying a pay or identity field is refused in the page and in the database. Pay bands and pay runs live in Dash Books (Item 589); final pay for a leaver is run there.
- Database: dash-api supabase/020_ascend_v6.sql (the six kinds, the write rules, the guard, ascend_hr_due, ascend_osha_300a, ascend_timeoff_hours), proved by test_004.sh tests 120 to 148 (154 pass), including a deactivated person reading no one's hours. Counsel reviews the safety log before it is relied on.
- Sweep: sweep/ascend.js reads who sees each HR screen (admin six, manager four, employee three), that an employee has no Approve, that the manager's approval holds, the safety log's privacy case and its 300A summary, and a policy signature.
- Ascend's page and the family page now read "The Dash family by DashRite Advisory LLC"; the House name stays on the Chair's own pages.
- Item 593 repair: the House keeps its own area list (_houseAreas: House Command, Dash Books, House Growth, House Operations, House People, Dash Learning and Development, Dash Client Portal, Dash Legal, Dash Legal · Transactions, House Systems, Dash Mentorship). The read bus, the editions, the Brain map, the apps dropdown, the launcher map and the playbooks on Live Links read it; the customer family stays in _liveLinks().apps for apps.html and links.html. Every Brain map node opens its House screen again.
- Item 593 repair 2: the Dash Software family arrives in a book by the load merge (Item 463), as the retired families did, not in the seed; the ledger sweep's first-load check reads Dash Mentorship and Dash Software, so plant firstcat is caught again.

## Chair ruling, 13 Dec 2026 18:41 MT · Dash Books holds everything financial, payroll included
- The House sidebar runs Books, then Books · Money in & out, Books · Tax and Books · Payroll, together. Each heading carries Dash Books beneath it (Books · Payroll had read House People).
- Nothing was removed: the payroll registers (new-hire reporting, garnishments, workers' comp, 941 and 940 worksheets, PTO accrual, the payroll mirror), pay runs and paystubs, and fractional payroll with its posting codes stand as they were.
- Sweeps renamed in step: nav-screens.json, i560.js (the Chair's order), ledger.js, sweep.py.

## Chair ruling, 13 Dec 2026 19:08 MT · Books is one header; Executive Recruiting has its own
- Books is one sidebar header holding everything financial: Banking & reconciliation, Ledger & close, Reports & analysis, Tax, Close & controls, Money in, Money out, Controls, Tax registers and Payroll registers. The Books · Money in & out, Books · Tax and Books · Payroll headers are folded in (the firm book; the customer book keeps its own Dash Books menu).
- Executive Recruiting leaves Delivery and stands as its own header after Delivery, with Executive searches and Readiness, coaching & transition under Searches & coaching. People › Hire keeps the firm's own hiring.
- Sweeps in step: nav-screens.json (15 dropdown headers), i560.js (the Chair's order). 310 screens open from the sidebar.

## Chair rulings, 13 Dec 2026 19:21 and 19:24 MT · the Dash family leads the menu; Work folds into Performance
- The menu opens with two marked groups. "Dash family · sellable" (gold) lists the sellable products, each opening its House area: Dash CRM, Dash Ascend, Dash Books, Dash Legal, Dash Legal · Transactions, Dash Client Portal, Dash Learning and Development, Dash Mentorship. "Dash House · in-house" (navy) lists House Command, House Operations, House People and House Systems. The old group at the bottom is gone.
- The Work header is folded into Performance; its sections (Today & inbox, Daily & weekly, Plan ahead) follow Performance's own, in the same order.
- Sweeps: i560.js reads that the family and the House lead the menu and the family's eight entries; nav-screens.json regenerated (14 dropdown headers); 310 screens open.

## Chair ruling, 13 Dec 2026 19:40 MT · the Dash philosophy at the top of Dash, and Open the app links
- The top of every House screen carries "The Dash philosophy" with two tabs. Each opens a reading drawn from the post the Chair shared (Jack Dorsey's reorganization of Block around a company-wide AI model), set down in DashRite's own words:
  - 1 · One living brain: make what the company knows queryable (Dash Brain, the Rulebook, the decision log, Ask the Brain); bring agents into the shared work (the Second Seat roster, delegations, boundary); one record behind every app (the Dash family).
  - 2 · People and judgment: individual contributors (Today, 1:1s, weekly updates); directly responsible individuals (the strategy chain, Executive Team, critical roles); player-coaches (reviews, Dash Mentorship, Dash Learning and Development); judgment as the scarce capability (the Founders council, the firm decision ballot, the one thing). Every part names where it lives in Dash and opens that screen.
- The philosophy drives the Brain: Ask the Brain answers from its seven parts (PH-1 to PH-7), naming the tab as the source, alongside the Rulebook. Component.PHILOSOPHY holds the text once.
- The Dash family header carries Open the app links to the seven customer apps.
- Sweep: sweep/philosophy.js (two tabs, each reading, a link opening its screen, seven app links, axe clean); i560.js reads the app links.

## Item 596 · Dash Growth, Dash Legal on its own, and the gaps (13 Dec 2026, the Chair's ruling of 8:01 PM)
- Dash Growth (app-growth.html, growth.dashriteadvisory.com) is the eighth Dash family product and the front of selling, before Dash CRM:
  - target accounts
  - prospects, each with the date and the way it was verified
  - outreach cadences and touches
  - markets and territories
  - networking and referrals
  - campaigns and the content calendar
  - the funnel
  - Acquisitions and exits (moved from Dash Legal's Transactions): a sale, a purchase or a raise; the data room; buyer questions; confidentiality; the 100-day integration. Never a valuation opinion.
- Nothing is sent from Dash Growth. Prospects hand to Dash CRM by CSV in version 1. Database: dash-api 021_growth_and_gaps.sql.
- Price (council and competitive analysis): $19 / $39 / $69 per user per month. Benchmarks: Apollo, lemlist and HubSpot. Revenue posts to 4080 Dash Growth subscriptions; posting code DGR-.
- Dash House mirrors the product:
  - the Business Development header reads Growth, and holds Acquisitions and exits (acqhub)
  - the Dash family lists Dash Growth after Dash CRM
  - "Dash Legal · Transactions" is gone, and the area reads Growth · Acquisitions and exits
- Dash Legal stands on its own. Transactions left it, and it adds:
  - entities
  - resolutions and minutes
  - trademarks and IP
  - disputes and claims
  - insurance
  - privacy requests (screen privreq; the built-in Data & privacy keeps its name)
- Gap records, each with a screen, the rules and a Needs-you line:
  - Dash CRM: service cases with an answer time by priority
  - Dash Books: fixed assets (depreciation choices confirmed with the CPA) and expense claims
  - Dash Client Portal: client approvals and meeting requests
  - Dash Learning and Development: live sessions and the skills matrix
  - Dash Mentorship: measured goals (the one number, baseline, 90-day target, latest reading) and session feedback
- Sweeps:
  - sweep/product.js reads all seven products by known answer (growth596.json is new; the others are updated)
  - i560.js reads the Dash family's eight entries and nine app links
  - philosophy.js reads eight app links
  - nav-screens.json is regenerated (Growth header, 311 screens)
  - gate.py reads area names starting Dash, House or Growth

## Item 597 · Pay and payroll in Dash Books, and the HOT Leads link (13 Dec 2026, the Chair's ruling of 8:32 PM)
- People's "Pay & payroll" dropdown (Compensation, Pay equity & risk, Payroll, Paystub, Compensation plans) moves into Dash Books as its last dropdown, beside Payroll registers. People keeps Hire, Onboard & org, Engage and Perform & grow. Nothing was removed; breadcrumbs read Books › Pay & payroll.
- The Dash House label carries a "Work the leads:" row with a link to the HOT Leads workboard (https://196969.github.io/hotleads-repo/), opening in a new tab.
- Sweeps: nav-screens.json moves the dropdown to Books; nav 311 screens, navmap, philosophy and i560 clean.

## Item 598 · Legal in Dash House, the gaps, and the Dash family joined up (13 Dec 2026, the Chair's ruling of 8:49 PM)
Council balloted first: the brief read 18 agree, 36 neutral and 18 dissent (188, 363 and 186 of 737). It is applied as principles:
- containment: links write drafts only, log each one, and can be switched off
- privacy: mail bodies are never read; no identity numbers or résumés are kept
- finish before starting: Ascend joins Core before anything new
- the books dissent (no bank reconciliation recorded) stands with the Chair

**House Legal header** (between Books and People), mirroring Dash Legal:
- Company & governance: `lgentity`, `lgminutes`, `lgowner`
- Protect the firm: `lgip`, `lginsure`, `lglicense`
- Contracts & risk: `lgoblig`, `lgdispute`, `lgprivacy`
- Counsel: `lgcounsel`
- One generic reader (`Component.X598`, in `_x560`) for all of these: dates are read against today (due within 60 days, past due), missing lines are flagged, and figures are worked from the entries. An ownership register that does not total 100% is flagged.

**House gaps:**
- People › Leave & benefits: `hrleave`, `hrbenefit`
- People › Policies & paperwork: `hrhandbook`, `hrpaper` (dates only)
- Delivery › Project control: `dchange` (work started before the client signed is flagged), `dlesson`
- Clients › Retention: `cloff`
- Sales › Pipeline & deals: `winloss` (the win rate is worked, never typed)
- Executive Recruiting: `exslate`, `explace` (the fee is basis × compensation; a placement with no Books invoice is flagged; the guarantee end date is worked)
- Growth › Outreach: `grdnc`

**App gaps:**
- CRM: help articles, a customer satisfaction score when a case closes, duplicate companies and contacts flagged
- Growth: a do-not-contact list checked against prospects, message templates, and a lead score (fit × 10 plus the strongest signal)
- Books: recurring invoices, credit notes, invoices in other currencies with a rate to USD (otherwise "Owed to you" reads Blind), and a figure for the next 13 weeks of cash in less cash out
- Legal: an ownership register and licenses and permits
- Portal: satisfaction surveys (a recommend score once there are five answers) and help articles (the pay-now link was already there)
- Learning and Development: required training with due dates, and outside certifications with continuing-education credits
- Mentorship: mentor availability and cohort progress
- Ascend: Hiring, Benefits and Paperwork (admin only, names and dates only), and a learning record on My profile

**Version 2** (dash-api 022_links_capture_sync_ascend.sql):
- Six automatic links, drafts only, logged in `dash_link_log`, each switched in Connected apps (a new built-in screen in each app that takes part):
  - growth_to_crm
  - crm_won_to_books
  - crm_won_to_portal
  - books_to_portal (Paid follows)
  - learn_to_ascend
  - ascend_to_books
- The website form: `capture.js`, and `dash_capture_lead` for visitors who are not signed in (a live form only, 30 an hour, a hidden field for bots), with the form code shown in CRM › Website form code.
- Email and calendar:
  - a BCC address per person (`workers/dash-mail-log-worker.js` reads headers only)
  - Microsoft 365 (mail headers and calendar) and Google Calendar sync through `/api/sync/*` on `/api/hooks`, still within the twelve functions
  - refresh tokens sealed with SYNC_KEY
  - CRM › Email and calendar
- Ascend on Dash Core:
  - each Ascend company has a Dash Core company, one member list (a role is never lowered) and an `ascend` entitlement
  - the records stay in Ascend's tables because they carry the manager-line privacy rules

**Proved:**
- test_022 45/45, test_004 154/154 with 022 applied, test_013, 014 and 015 pass, and test_598 20/20
- Sweeps: i598, ascend598, capture598, the seven product sweeps, nav (332 screens), navmap, i560, philosophy, brainmap, signals, the gate and names

## Item 599 · The Chief Executive People Officer and Dash Legal as DashRite's governing authority, across the whole ERP (13–14 Dec 2026)

Approved by the Chair on 13 Dec 2026 at 10:02 pm MT ("approved and begin… use the Founders along the way"). Built from the final master brief (Desktop: "Item 599 - CEPO and Dash Legal - Final Master Brief - 13 Dec 2026.docx") and 31 AIHR reference graphics, rewritten in DashRite's own words; no AIHR text, branding, salaries or prices.

**House (index.html):**
- 45 new registers under Legal, after Counsel, in ten dropdown groups: CEPO Office, Compliance, CEPO · People strategy, · Analysis & decisions, · Policy & HR build, · Talent, · Onboarding & growth, · Reports & succession, · Capability; plus 7 under Executive Recruiting (search intake, finalist scorecards, references and background checks, offers, placement quality, HR leadership profiles, client HR advisory). `static get X599()` holds their specs; the X598 generic reader reads both, with new calcs (group, avg, memo, counsel, comply, gate, soar, vrio, raci, policy, ready, work, funnel, score, onboard, review, skill, promo, success, gap, engage, exitr, measures, intake, refs, offers, quality) and guide rows.
- `_ruling599` seeds once (connectors.r599): the CEPO office on the Executive Team (reports to the Founder, Chair and CEO), the charter (10 decisions), people roles, operating system, 13-stage life cycle, ten models, trends, the eleven HR build steps, TA map, nine strategies, a vetted question bank (one question held for counsel), 18 templates, the 22-report schedule, the coverage map, five HR leadership profiles, two succession lines, the federal baseline (15 lines, 9 verified at official sources on 13 Dec 2026) and the 27-state register (14 areas × 27; Florida 9 of 14 verified; the other 25 states and the 27th market Blind).
- Sidebar counts on Legal gate log, Counsel memos, Succession plan and Report schedule; a CEPO seat in Call a Seat.

**Dash Legal app:** People and employment (people charter, workforce plan, HR plan, policy formulation, employment documents, contractor checks, succession plan, RACI and DACI) and States and compliance (state requirements, legal gate, counsel memos, counsel of record); privacy requests gain an email and "Stop contacting me". **Ascend:** onboarding, manager's 30-60-90, annual reviews, improvement plans, skill-will, stay and exit interviews, promotions, applicant scorecards, people reports, leader library, My development. **Other apps:** Growth recruiting campaigns and applicants; Books pay changes and final pay; Learning training needs and development paths (kind `devpath`, the existing `path` is Learning paths); Mentorship new-hire buddies; Portal search status and HR advisory; CRM people needed.

**dash-api 023_cepo_legal_erp.sql:** 22 kind rules; 14 links (crm_staffing_to_legal, legal_workforce_to_ascend, growth_applicant_to_ascend, ascend_hire_onboard, ascend_hire_books, ascend_start_to_legal, ascend_review_to_learn, ascend_promo_to_books, ascend_risk_to_legal, ascend_exit_to_books, legal_policy_to_ascend, legal_req_to_gate, legal_privacy_to_growth, portal_advisory_to_crm); Ascend kinds onboard, mgr90, annual, pip, skillwill, promo, stay, exitint, score with the read rule (exit interviews admin only) and write rule (manager or admin, never self, for onboard/pip/skillwill/stay/annual).

**Proved:** test_023 38/38; test_004 154/154, test_013 53/53, test_014 31/31, test_015 36/36 with 023; test_022 45/45. Sweeps: i599 0, ascend599 0, the seven product sweeps, nav (384 screens), navmap, i598, ascend598, i560 (Executive Team now 10 · 2 standing), philosophy, brainmap, signals, the gate and names.

**Not legal advice.** Dash keeps the record and the dates; licensed counsel advises; the Chair acts. Engaging counsel of record is the Chair's step.

## Item 600 · The Performance register re-measured for the Dash family (14 Dec 2026)

**Why:** the Item 476 capability register still listed eleven standalones and checked a shared file (standalone-kit.js) that no longer ships, so the Performance board read Not run and the perf sweep failed. That failure predated Item 599.

**What changed:** capability-register.json now measures the eight sellable apps: Dash CRM, Ascend, Books, Legal, Growth, Client Portal, Learning and Development and Mentorship, 14 capabilities each, 112 cells. Every built or partial claim carries a code probe found live in the shipped page, dash-product.js, dash-product.css or app-ascend.html. A capability that is not built is marked none and makes no claim: it reads grey and counts as zero. Sign-in, multi-user and checkout read partial until the Chair switches on the server steps. Mentorship's price row is none, since its prices are never public. Command, Operations, People, Deals and Systems move to a retired list. The board's grey reads "Not built or needs a server", and it reads "the eight sellable app pages".

**Measured outside the app:** 35 built, 45 partial, 32 not built or needing a server, 0 claimed without code; coverage 51.3%.

**Council:** agree 18 (188), neutral 36 (363), dissent 18 (186) of 737.

**Proved:** the perf sweep shows 112 cells at 51.3% coverage, matching the figure worked out outside the app. It also passes its GitHub fixtures, the Excel download, the 390 px layout and the service-worker read. checks.py passes.

**Still open:** the Brain map's standalone list and its "eleven standalones" wording still read the pre-merge apps. Charts, targets, Excel workbooks and an AI assistant are not built on the shared app engine.

## Item 606 · The old Dash Deals address opens Dash Growth (14 Dec 2026)

**Approved by the Chair:** 14 Dec 2026, 1:33 PM MT ("yes"), after Item 605 found the forward still pointed at Dash Legal.

**What changed:** app-acquisitions.html now forwards to app-growth.html, where Acquisitions and exits has lived since Item 596, and its note names Dash Growth. sweep.py's RETIRED map expects app-growth.html for it.

**Proved:** the forwarders check reads 11 retired pages, each opening its new home.

## Item 610 · The apps carry the support route and answer times set by the Chair (14 Dec 2026)

**Asked by the Chair:** 14 Dec 2026, 2:53 PM MT: bring the Dash apps and the hard-copy standalones (Complete Package › Dash Packages › Dash Standalones) level in both directions.

**Council:** 13 agree, 37 neutral, 22 dissent (138, 373 and 226 of 737), on the final sweep ballot; applied as principles.

**What changed:** How it works in every Dash Core product (dash-product.js, v=610) and Data & privacy in Dash Ascend gain Getting help: write to TEdick@dashriteadvisory.com; Urgent the same business day, High the next business day, Normal within 3 business days; support reads records only when the owner switches it on. The words match each product's Support and Escalation Runbook.

**Proved:** the seven product sweeps meet every known answer; ascend, ascend598 and ascend599 show 0 faults; How it works on Dash CRM shows the section.

## Item 621 · Dash CRM: the private system takes its name back (18 Dec 2026)

**Ruling:** the Chair, 18 Dec 2026, 12:12 PM ET: the name change is not to be used. The private system is called Dash CRM again, not Dash House (and not "home"). The tag "A World-Class ERP Software Program" stays. This reverses the naming of Item 584; the entries above keep the name used on their day.

**What changed:** the product name on every tab, the sidebar mark, Dash Brain, the Second Seat, the dashboards, the links and apps pages and the sweeps read Dash CRM · A World-Class ERP Software Program. The in-house menu group is keyed In-house and shows "Dash CRM · in-house". Its areas read CRM Command, CRM Growth, CRM Operations, CRM People, CRM Systems and CRM Legal (each was "House …"), a one-for-one change so no two screens share a name. 307 places in 74 files; gate.py accepts the "CRM " area prefix beside "House ".

**Left as they were:** House Format, House voice and House rule (the house style, not the product); the publishing house in Dash Publishing; internal keys and icons. "Dash CRM" in the Dash family still names the customer product (catalog rows, account 4055, the product page).

**For the Chair's ruling:** the private system and the customer product now share the name Dash CRM; the menu tells them apart by group (Dash family · sellable, Dash CRM · in-house). The area names CRM Command to CRM Legal are the builder's choice and change in one pass if he names others.

**Proved:** the template round-trips byte for byte; the logic script parses; sc-if and sc-for balance; sweep/i560.js on a local copy reads the name on the tab and the sidebar with 0 faults. The full sweep runs on the push.

**Council:** applied as principles; the ballot runs on the push.

## Item 622 · The outbound sequence in Dash CRM: scores, router, touches and six views (18 Dec 2026)

**Ruling:** the Chair, 18 Dec 2026, 12:12 PM ET: what the handoff brief of 18 Dec leaves for the CRM is approved to build now, beginning to end. Built from the handoff brief's account of the Sequence Fields and Views Build Brief; the 13-page Build Brief itself was not given to this build.

**What changed:** Growth gains a dropdown, Outbound sequence, with six screens on the register engine: Router (sqrows), Touches due today (sqtouch), LinkedIn by hand (sqli), Replies (sqreply), Parked and revive (sqpark) and Score review (sqreview). One model, _sq622, works every figure from what is logged:
- Score: four typed factors and reachability from the email and phone lines, 0 to 2 each; an unread factor scores 1; 9–10 is score 5, 7–8 is 4, 5–6 is 3, 0–4 is 2; a rule-out, or a logged STOP, forces 1.
- Router: 5 to S5 · The Chair's Touch, 4 to S4 · The Six Weeks, 3 to S3 · Fit Check, 2 parked, 1 never worked.
- A logged touch moves the step and sets the next touch date; weekends roll to Monday. A reply stops the sequence. A STOP (08) is permanent. A bounce (07) turns email off and keeps the call track. The last step parks a score 4 or 5 row with a revive date 45 days on and closes a score 3 row. A new signal on a parked row queues one revive touch.
- Each view opens with one number and the next action. The counts the playbook names are there: rows by score, touches by sequence, replies by sequence and score, revives sent and answered. A rate reads Blind until ten sit in the denominator.
- Nervous system: every entry writes its event by name to the audit trail (score.set, touch.logged, reply.logged, stop.logged, bounce.logged, row.parked, row.revived, score.reviewed), and the sidebar badges carry touches due, LinkedIn rows waiting, replies open and revives due.

**Declared, for the Chair to confirm:** the six weeks run seven days apart and Fit Check on day 0, 3 and 7, as the handoff brief says. The four hand steps before WK1 in S5 are set one working day apart, and the calls and LinkedIn messages take no day gap of their own; the brief did not give these. row.parked is written when a signal is filed on a parked row, because parking itself is worked out, not typed.

**Not in this item:** Dash never sends, never automates LinkedIn or Facebook, never scrapes and never reverses a STOP. No row was loaded: the registers start empty. The database script, the HOT Leads fields and the tracker columns are separate.

**Proved:** sweep/i622.js, 0 faults on a local copy: six screens open with no page error and hold at 390 px; 10 points is score 5 on S5; a rule-out forces score 1; five unread factors score 5 points; a touch moves the step; Thursday 17 Dec plus three days rolls to Monday 21 Dec; seven touches park S4 with a revive date of 15 Nov 2026; STOP, bounce and reply each read as ruled; the audit trail carries each event. The sidebar map, the naming sweep and the home-address sweep read 0 faults. The full sweep runs on the push.

**Council:** applied as principles; the ballot runs on the push.

## Item 623 · One-to-ones, the RACI matrix, succession depth and the STOP link in Dash CRM (18 Dec 2026)

**Ruling:** the Chair, 18 Dec 2026, 12:56 PM ET: the recommendations made on the three sheets he sent (a one-to-one playbook, five ways to pressure-test succession depth, a RACI matrix) and on the handoff brief are approved, beginning to end. The sheets are other people's published work: the method is used, in DashRite's own words and layout; nothing is copied and no author is named in the product.

**What changed, in the in-house Dash CRM:**
- Dash Ascend gains One-to-ones (otoone). Each one-to-one is logged on the day. Dash works a score out of ten from what was logged (agenda agreed, last actions checked, an open question, their share of the talking at half or more, listened before replying, a specific thank-you, actions with an owner and a date, sent in writing the same day, one thing to do differently, the next one booked), carries the actions to the next one, and names an overdue one-to-one, a missing next date, a talking share under half and actions not sent in writing. The share of talking is the manager's own note: declared, not measured.
- Delivery gains RACI matrix (raciact), one line for each activity: exactly one Accountable and at least one Responsible, with both faults named and the Responsible load counted by person. The one-line RACI & DACI register under Legal stays for decisions.
- Succession plan (cpsuccess) gains six fields (reviews at this readiness, nominated by, evidence beyond the nomination, interest confirmed on, constraints, from outside the function) and the pressure tests: stalled readiness, one person on more than one plan, one opinion, interest not confirmed, no outside candidate, and stated depth against realistic depth for each role. Every line it read before is unchanged.
- Replies (sqreply) names a STOP whose company is not yet on the do-not-contact list.
- Events on the audit trail: oneone.logged and raci.set. Sidebar badges: one-to-ones overdue and RACI activities to fix.

**Not in this item:** the standalones. Dash Ascend, Dash Mentorship, Dash Legal, the Client Portal, Dash Growth and the customer Dash CRM are their own build; Dash Ascend keeps its records in Supabase, so its fields need a database script the Chair runs.

**Proved:** sweep/i623.js, 0 faults on a local copy: a full one-to-one scores 10 and an empty one 0; the overdue, no-next-date, talking-share and not-sent lines each name the right person; two Accountable names and a missing Responsible are named and the load reads Bo 2; three named successors read as two people for three slots, one stalled, one on two plans, one on one opinion with interest unconfirmed, and depth reads 2 named with 1 holding up and 1 named with 0; a STOP off the do-not-contact list is named; 390 px holds. i622 still reads 0 faults. Sidebar map, naming sweep and home-address sweep (733 screens) read 0 faults. The full sweep runs on the push.

**Council:** applied as principles; the ballot runs on the push.

## Item 624 · The handoff brief and the people practices in the Dash family (18 Dec 2026)

**Ruling:** the Chair, 18 Dec 2026, 12:56 PM ET, the same word as Item 623: the standalones take what the handoff brief and the three sheets give them. The sheets are other people's published work: the method is used, in DashRite's own words and layout; nothing is copied and no author is named in the product.

**Built, seven products, no new record type and no database script:**

- **Dash Growth.** The prospect takes a rule-out and four typed factors (decision maker, owner-led, size fit, pressure signal, each 0 to 2) and a LinkedIn-activity read. The fit score is worked from them, with email and phone each worth a point: 9 or 10 points is 5, 7 or 8 is 4, 5 or 6 is 3, under 5 is 2; a rule-out is 1; a factor not read counts 1; with no factor read no score is shown. The score sits in the record's title. Today names a score-5 prospect with no touch yet. The typed "Fit (1 to 5)" field stays for firms that already use it. The rule-outs are worded for the customer's own firm, not DashRite's.
- **Dash Mentorship.** The session takes the loop: agenda agreed beforehand, last session's actions checked, the member's share of the talking, actions sent in writing on, next session booked for. Today names a session whose actions were agreed and not sent in writing.
- **Dash Ascend.** The one-on-one form takes the four loop habits and the next date; "My one-on-ones" and the export carry them, with the loop read as "n of 4". Talent & readiness asks whether the person wants the role, and refuses "Ready now" with no evidence. Dash Ascend keeps each item's detail as one data field, so these fields needed no database script (the note in Item 623 that it would is corrected here by measurement).
- **Dash Legal.** The succession line takes the pressure test: evidence of readiness, whether the successor has said they want it, who named them, planning rounds named without moving up, what could stop the move, and whether an outside hire was weighed. Today names "Ready now" with no evidence, a named successor who does not want the role, and three or more rounds without moving up. RACI and DACI takes an activity line, so a project is built as a matrix, one line per activity; Today names a line with no one responsible.
- **Client Portal.** The shared task takes Responsible, Accountable, Consulted and Informed. A separate "Project roles" screen was built and withdrawn in the same pass: a new record type needs a row in the access-rules table in the database, and the fields on the shared task give the client the same answer without it.
- **Customer Dash CRM.** The contact takes a fit score and a next touch date; Today names a touch that is due.
- **Learning and Development.** The sample course "Leading your first team" takes two sample lessons, the one-on-one loop and the four roles.

**Fixed on the way:** sweep/books589.json read 31 screens; Dash Books has had 33 since Item 617 added two. The answer file now reads 33.

**Left open:** the Florida prospects are not loaded into the Router; the playbook's message text and its ten opening questions wait on the playbook document; HOT Leads' nine fields are their own build.

**Proved:** sweep/i624.js, 0 faults on a local copy, 10 cases: Dash Growth reads score 5 at 10 points, 2 at 3 points, 1 on a rule-out and none unread, and names only the score-5 prospect; Dash Mentorship, Dash Legal (four lines), the customer Dash CRM and the Portal task each read their known answer. Dash Ascend's one-on-one saved with the loop, and "Ready now" with no evidence was refused, then saved with evidence, in the sample. The seven product sweeps and the Dash Ascend sweeps read 0 faults. The full sweep runs on the push.

**Council:** applied as principles; the ballot runs on the push.

## Item 625 · Four rulings applied: the Dash area names, one touch a week, the $100 million ceiling, who sends (18 Dec 2026)

**Ruling:** the Chair, 18 Dec 2026, 1:36 PM ET, on the five questions put to him after Items 621 to 624.

1. **Sending.** "Claude never sends that is correct unless I authorize it." Nothing goes to a prospect without the Chair's word. The two lines in the outbound sequence that read "The Chair sends every prospect message" now read "No prospect message goes out without the Chair's word". Dash itself still never sends.
2. **One touch a week.** Every step in S5, S4 and S3 is seven days after the one before it, with a weekend rolled to Monday. S5 runs thirteen weeks, S4 seven, S3 three. The playbook's shorter gaps (Fit Check on day 0, 3 and 7; the S5 hand steps one working day apart; a call on the same day as WK3) are not used. The S3 steps are named week 1, week 2 and week 3. The Router states the rule and its source.
3. **Sign-off.** Read as "With thanks, Timothy", the sign-off the built drafts already carry. No message text sits in Dash CRM yet, so nothing changed in the product; the playbook's "Tim" is not used when the message text is loaded.
4. **Revenue ceiling.** "Hasn't changed": it stays at $100 million, the figure the Chair set on 17 Nov 2026. The rule-out reads "Published revenue over $100M" and the top revenue factor reads "Published, up to $100M" (both read $150M from the rubric in Item 622).
5. **In-house area names.** "CRM Command", "CRM Growth", "CRM Operations", "CRM People" and "CRM Systems" (the builder's choice in Item 621) become "Dash Command", "Dash Growth", "Dash Operations", "Dash People" and "Dash Systems". "CRM Legal" becomes "Dash Legal" on the same pattern; the Chair's message stopped before a sixth name, so this one is the builder's reading and is named to him. 118 replacements in the app; three in the sweeps.

**Named to the Chair:** the in-house area "Dash Growth" now shares its name with the sellable Dash Growth, as the in-house Dash CRM does with the customer Dash CRM. The naming sweep reads no shared screen title.

**Fixed on the way:** sweep/i622.js held a fixed date (a touch on 17 Dec 2026, next touch 21 Dec 2026) that would have read a fault from 21 Dec 2026 on, when that row fell due. Its dates are now worked from the day the sweep runs.

**Not changed:** build-rules history (Items 621 to 624 keep the names they were built with); the ICP Scoring Rubric and the Outbound Sequence Playbook, Word documents from the outbound-sequence chat, still read $150M, the shorter gaps and "Tim" until they are re-issued.

**Proved:** round trip true; acorn parse and sc-if/sc-for balance pass. sweep/i622.js, 0 faults on a local copy: a touch today puts the next touch seven days on in S4 and in S5, a Saturday touch in S3 puts the next touch on the Monday nine days on, and the Router states the rule. i623, i598 and the ledger sweep read 0 faults. Sidebar map 0, naming sweep 0 shared titles, home-address sweep 733 screens, 0 faults. The full sweep runs on the push.

**Council:** applied as principles; the ballot runs on the push.

## Item 626 · The revenue ceiling is $150 million (18 Dec 2026)

**Ruling:** the Chair, 18 Dec 2026, 2:25 PM ET: "I already confirmed it's 150 million ceiling." The ICP Scoring Rubric he approved on 18 Dec sets it, and "hasn't changed" in his 1:36 PM ruling meant unchanged from that rubric.

**Corrected:** Item 625 read "hasn't changed" as the $100 million of the Apollo profile and wrote $100M into the rule-out and the top revenue factor. That reading was the builder's error. Both read $150M again: "Published revenue over $150M" and "Published, up to $150M". The $100M text was live for about an hour, with no row scored against it (the Router holds no rows).

**Stands from Item 625:** the Dash area names, one touch a week, the wording on who sends. The sign-off is "With thanks, Timothy".

**Open with the records office, not the Chair:** the Apollo company profile still reads up to $100 million and is brought to $150 million at the next Apollo session.

**Proved:** round trip true; acorn parse and sc-if/sc-for balance pass; sweep/i622.js, 0 faults on a local copy with the $150M option. The full sweep runs on the push.

**Council:** applied as principles; the ballot runs on the push.

## Item 627 · The year plan in Dash Ascend, Dash CRM, Dash Mentorship and Learning and Development (18 Dec 2026)

**Ruling:** the Chair, 18 Dec 2026, 8:53 PM ET: build the yearly reset (look back, goals against vision, fresh alignment, meaningful goals, staying on track, staying the course) into Dash Ascend, the standalone first and the copy inside Dash CRM, and into anything else people-related in the standalones, with the council applied. The outline is another person's published work: the method is used, in DashRite's own words and layout; nothing is copied and no author is named in the product.

**The method, as built.** One plan for each person each year, in six steps: (1) look back: what is working, what is missing, what is holding you back; (2) the vision: where the year is heading and why, no number; (3) up to three priorities, each with its reason; (4) goals with a measure and a date; (5) the rhythm: how often, with whom, and the next date; (6) obstacles, each with the response decided now. Dash counts the steps on file out of six and names the ones missing. The count is of what was written down; it is not a rating of the person.

**Built, four products, no new record type and no database script:**

- **Dash Ascend (standalone).** A Year plan screen under Performance, on the Momentum engine beside Goals. The plan is kept as an item of kind `update` with `type: 'year-plan'`, one for each person and year, so it follows the access rule already proved for items about a person: the person, their manager and the admin read it. The plan year is next year from October on, this year before. Goals stay on the Goals screen; the plan reads the person's own goals dated in the plan year, and step 4 is met by one with a measure. A priority with no reason is refused on save. "Hold a check" records the date, the result (still the right plan, or plan adjusted), a note and the next date, which is offered from the rhythm (7, 14 or 28 days). A goal with no update inside the rhythm is marked. A manager sees each report's count and next check. My week asks for a plan when there is none, for the check when its date has passed, and for a goal when a vision is on file with no measured goal. How it works and the drafting notes carry the plan. The sample company has two plans.
- **Dash CRM (in-house).** A Year plan register under Dash Ascend (`yrplan`, calc `yrp`, event `yearplan.set`): the six steps on one line for each person or team, two goals with measure and date, the rhythm, the checks and two obstacles. It reads: checks overdue, no next check booked, steps on file out of six for the latest plan of each person with the gaps named, a vision with no measured and dated goal, goals with no vision, priorities with no reason, goals with no measure or no date, obstacles with no response, and three standing lines (the six steps, vision against goals, questions for the look back). The badge counts overdue checks.
- **Dash Mentorship.** The match takes the year behind the 90 days: where the member wants to be a year from now and why, what is likely to get in the way, and the response. Today names a match with a vision and no 90-day goal, and an obstacle with no response; a completed or ended match is left alone.
- **Learning and Development.** The sample takes a course, "The year reset", in six lessons, one for each step.

**Not built, and why:** a company vision line above the company goals in Dash Ascend would need its own place to live (a goal row would show in every goal list and count); it is left for a ruling. The customer Dash CRM, Dash Growth, Dash Books, Dash Legal and the Client Portal hold no people-planning record that this method changes.

**Proved:** round trip true; acorn parse and sc-if/sc-for balance pass; sidebar map 17 headers, 15 dropdown headers, 0 faults. sweep/i627.js, 0 faults on a local copy: in Dash CRM a full plan reads 6 (complete), a plan with a vision and nothing under it reads 1 with five gaps named, a plan with goals and no vision reads 2, and each of the eight lines reads its known answer; in the Dash Ascend sample the screen is in the menu, the bare priority is refused, the saved plan reads 2 of 6, My week moves from asking for the plan to asking for a goal, the check is recorded, the manager sees both reports and an employee sees no team card; Dash Mentorship names both lines for one match and neither for the other; the course shows its six lessons. The Dash Ascend sweeps (ascend, ascend598, ascend599), the seven product sweeps, i623 and i624 read 0 faults; every screen opens by address, 734 screens, 0 faults; no two screens share a title. The Year plan screen holds at 390 px. The full sweep runs on the push.

**Answer file changed:** sweep/learn591.json reads 3 courses, not 2: the sample gained the course.

**Council:** applied as principles; the ballot runs on the push.

## Item 628 · Edward removed from Dash Ascend's code (19 Dec 2026)

**Ruling:** the Chair, 19 Dec 2026, 8:37 and 8:38 AM ET: Edward Edick was only a test subject in Dash Ascend; remove every trace of him from Dash Ascend, the standalone and Dash CRM.

**Found in the code:** Dash Ascend (app-ascend.html, offering-ascend.html, the manifest) and the in-house Dash CRM (index.html, decoded) name no Edward. The only trace was the Ascend sweep's test person, "Edward Sample" (8 places) with edward@sample.test (1). Renamed "Sample Starter", starter@sample.test.

**Left alone, outside Dash Ascend:** founders-council-example.html (a Founders council example), sweep/sweep.py (the guard that fails a build if the retired roster name comes back), sweep/bella-eval.json ("Edwards Smokehouse", a different business), and this file's history.

**Live data:** Edward's own record in the live Dash Ascend database is not in the code. Removing it is a permanent deletion and is staged for the Chair, not run.

**Proved:** sweep/ascend.js 0 faults with the renamed test person; no "Edward" left in any Dash Ascend file. Council: applied as principles; the ballot runs on the push.

## Item 629 · Dash Publishing and Dash Ascend: Help, a glossary with links, a refresh that runs by itself, no screen that can trap you, and more to pick from (19 Dec 2026)

**Ruling:** the Chair, 19 Dec 2026, 8:43 AM ET: Dash Publishing does not look complete; broken tabs; Help does not work; it needs an auto refresh; he gets stuck and cannot get out. In both Dash Publishing and Dash Ascend: relevant content, no broken links, more options to pick from, a glossary with links, and a refresh that works.

**Found:** every Publishing tab opened with content and no error, on the Chair's own signed-in session and in the sample. "Help" was a menu heading that did nothing when tapped, and there was no Help button. Neither app refreshed by itself. A screen that failed to draw left the page blank, with no way back.

**Built, both apps:**
- **Help** in the top bar, opening a new **Glossary & links** screen.
- **The glossary:** 28 terms in Publishing and 27 in Ascend, searchable, each with an Open button to the screen that uses it.
- **Important links:** the app's own screens, outside sites that matter, the other Dash app and support. Every outside address answered when checked from the Chair's Chrome.
- **Stuck? card:** how to get back.
- **Refresh:** Refresh now reports "Up to date as of" or says plainly that it could not read. Both apps also refresh by themselves every minute and each time you come back to them. They hold off while someone is typing or has an unsaved form, and keep your place on the page.
- **Safe recovery:** a screen that fails to draw puts you back at the start with a note saying why.
- **Menu:** the menu headings are now buttons; Publishing's Help heading opens the glossary.
- **Phone width:** the top-bar buttons wrap at 390 px.
- **Publishing only:** a Home button.

**Publishing content:**
- Channels 12 → 20, costs 20 → 35, rights 7 → 14, reader kinds 5 → 11.
- Territory suggestions, launch-task suggestions, and **Add the standard launch plan**: ten tasks dated from a title's publication date, skipping any the title already has.

**Not touched:** the database (no new record type and no script).

**Proved:** sweep/i629.js (both apps, desktop and phone, no page errors); sweep/i629auto.js (the refresh fires after a minute, not at 30 seconds, and holds off while typing, in both apps); ascend, ascend598, ascend599, publishing, i624, i627 and products: 0 faults. Council: applied as principles; the ballot runs on the push.

## Item 630 · Password sign-in for Dash Ascend and Dash Publishing (19 Dec 2026)

The Chair's ruling: no more signing in through an emailed link. Both apps now sign in with **email and password**.

- **Sign in:** email + password, a Show password tick, Enter to submit. Wrong details say so plainly; an unconfirmed email says to click its confirm link first.
- **First time here? Create your password:** for someone already added. Passwords need at least 10 characters, typed twice. One confirm email is sent; after that it is email and password only. An email that already has an account is told to use Forgot password.
- **Forgot password?:** sends one reset email; its link opens a Choose your password screen. This is also how anyone who used the old link sign-in sets a first password.
- **Change it any time:** a Password card on My profile (Ascend) and on Data & privacy (Publishing).
- **Unchanged:** sign-ups stay invite-only (the sign-up is still marked with the app's name), the Microsoft button stays in Ascend, and two-factor stays off. Passwords are held by Supabase sign-in, never by the apps.
- **Sweeps updated:** the ascend sweep now checks password sign-in in place of Item 582's code entry (a password works inside the iPhone Home Screen app with no email step); the publishing sweep creates a password and checks the invite-only mark.

**Wording:** every on-screen mention of the old emailed link now speaks of the password (people list, privacy, reminders).

**Not touched:** the database and the Supabase sign-in settings (email sign-in with password was already on).

**Proved:** ascend, publishing, i624, i627, products: 0 faults; i629 and i629auto pass in both apps; a stand-in sign-in test covers sign in, wrong password, too short, create, already registered, forgot and the reset screen, with no page errors.

## Item 631 · One-to-ones in Dash Ascend, one place (19 Dec 2026)

The Chair's approval of the 19 Dec gap list ("do all you recommended"). The 18 Dec one-to-one method, in DashRite's own words, now lives in the standalone Dash Ascend.

- **One screen, renamed One-to-ones** (was 1:1s). Pulse check-ins keeps "Mark held" and now points here to record.
- **Prepare:** agenda lines; a question bank of eight openers and six "instead of, ask" swaps, each one tap into the agenda; open actions from the last one-to-one are shown and carried in as the first agenda line.
- **Close:** notes, actions each with one owner and one due date (refused without a date), their share of the talking, the next date, and a ten-habit check scored out of ten with three bands (8-10 keep the rhythm; 5-7 close one gap; 0-4 book the next one now).
- **Who closes:** the manager side. If the employee opened it, closing writes a closed copy that replaces it, because the database lets only a record's author change it. An employee's agenda addition to a one-to-one they did not open is saved as its own line.
- **Follow-up:** Open actions list with Mark done; My team's one-to-ones table (last held, score, talk balance over 3 months, next booked); Needs you names late actions, a missing or passed next date, and a score of 4 or under. A closed one-to-one counts as held for that week.
- **Fixed on the way:** managers could not see their reports' one-to-ones on the old screen, and an employee's "Add" to a manager's agenda would have been refused by the database.
- **Glossary:** One-to-one loop, One-to-one score, Question bank, Talk balance.

**Not touched:** the database (kind oneonone already exists).

**Proved:** sweep/i631.js at 1200 and 390 px (carry-in, bank, refusals, live score and band, close, Needs you, Pulse pointer, employee view): 0 faults; ascend, i624, i627: 0 faults.

## Item 632 · RACI and the succession pressure test in Dash Ascend (19 Dec 2026)

The 18 Dec RACI and succession methods, in DashRite's own words, now in the standalone Dash Ascend (Manage).

- **Project roles (RACI)**, managers and the admin: start a project (name, people, activities, review date); a grid gives each person R, A, C or I on each line. Checks: exactly one Accountable per line (two or none are named), at least one Responsible. Needs you names a project with gaps and a passed review date. The page says who can see it (the maker, their managers, the admin), because the database reads it that way.
- **Succession**, managers and the admin (full package): one slate per role, started from the person who holds it. A candidate carries readiness with a dated history of rounds, who named them, evidence beyond the nomination, a second view, interest (confirmed in a career conversation, with the date), constraints, and an outside or less-obvious flag. Outside names can be typed.
- **Five pressure tests on every slate:** stalled readiness (same level two rounds running), one person on several slates, thin evidence (no evidence or no second view), interest not confirmed, no outside candidate. Each has its questions to ask and what to do. Ready now is refused without evidence.
- **Depth:** stated depth (names on the slate) against realistic depth (those passing, each person counted once across slates), per slate and company-wide with different people against places.
- **Talent & readiness** now keeps a dated history of readiness rounds instead of overwriting.
- **Glossary:** RACI, Stated depth, Realistic depth, Pressure test.

**Not touched:** the database (both are update records, like the year plan).

**Proved:** sweep/i632.js at 1200 and 390 px: 0 faults; ascend, i631, i624: 0 faults.

## Item 633 · Dash Ascend against the market leaders (19 Dec 2026)

Gap list items 7 to 14, in DashRite's own words.

- **Performance and potential** (Talent & readiness): a three-by-three grid, latest manager rating across, potential down, each box named; anyone missing a rating or a potential is listed as not placed.
- **Peer input:** a manager asks up to three peers for review input on a person; requests reach the peers' Needs you; answers show only to the manager beside the review.
- **Review cycle tracker:** per person for the current cycle: self review, peer input (answered of asked), manager review, shared, signed.
- **Signing:** a shared manager review or an improvement plan is signed by the person ("I have read it", not "I agree"), with an optional comment; Needs you asks for it; a signature cannot be changed.
- **Role ladders** (new screen): four levels for every role, Starter, Skilled, Advanced, Leading, read against RITE; the manager review records level now and level next; the person sees theirs.
- **Survey heat map:** the admin sees each team's eNPS, clear expectations, workload and support for the round; a team under five answers reads Held. (The six-month eNPS trend already existed.)
- **Edit a saved line:** every People screen built on the shared form (onboarding, improvement plans, skill-will, stay and exit interviews, promotions and the rest) now has Edit this line, for the author or the admin, keeping required fields.
- **Activity trail:** already on People & settings (latest 100); no change needed. The gap list counted it in error.

**Not touched:** the database.

**Proved:** sweep/i633.js at 1200 and 390 px: 0 faults; ascend, i631, i632, i624, i627: 0 faults; i629 no page errors.

## Item 634 · Dash Publishing against the market (19 Dec 2026)

Gap list items 18 to 31, compared with ScribeCount, PublishDrive Abacus, Crealo, Familiar and Klopotek; DashRite's own words.

- **Import a sales report** (Royalties): upload a CSV from KDP, IngramSpark, Draft2Digital, ACX or any store; the columns are guessed and can be changed; rows match titles by ISBN or ASIN, then by title, are added up by title, month, currency and format, and the unmatched rows are counted. Other currencies need their rate before anything is added.
- **Statement line:** format, what the units are (copies, Kindle Unlimited page reads, audiobook), the currency and the rate; the amount is kept in US dollars with the original beside it.
- **Rates by format** on the title (ebook, print, audio, page reads), seen by the author; a blank rate falls back to the title's share. Every author share now uses them.
- **Author statements** (new screen, owner and author): per quarter, the lines with rate and earnings, then balance brought forward, earned, applied to the advance (with what is left to earn back), reserve held and released, paid, and the balance due; print or save as PDF. The author sees their earnings.
- **Author payments** (new screen): amount, date, method, period; this year's total per author, what is owed now, W-9 status and the 1099-MISC flag (royalties of $10 or more, box 2; confirmed from 2026 sources; the app says to confirm with the CPA). No bank or tax numbers kept.
- **Contracts** (new screen, owner): signed date, term, advance, reserve, rights granted, reversion terms, review date, W-9 status; earned-back status.
- **Title page:** formats and editions (ISBN or ASIN, price, pages, trim; owner also print cost and royalty per copy), store listing (description, three categories, seven keywords, audience, AI use told to the store), budget and break-even copies, author copies in stock with a reorder point.
- **Costs & profit:** profit now takes off the authors' share at their rates; a title with no rate reads Blind, never a zero share. Sales from ads on an ad cost; an Advertising card with ad cost of sales and spend as a share of royalties. Contracts and author payments never count as costs.
- **Royalties:** series read-through from book 1.
- **Settings & export:** the monthly summary for the accountant (CSV): income by channel, costs by kind, author royalties earned and paid.
- **Today:** contract review within 60 days, a W-9 needed, stock at the reorder point.
- **Glossary:** ACoS, Advance, Break-even, Form 1099-MISC, Kindle Unlimited page reads, Metadata, Rate by format, Read-through, Reserve, W-9.

**Not touched:** the database (contracts and payments are owner-only cost records; the rest sits on titles and sale lines).

**Proved:** sweep/i634.js at 1280 and 390 px (pound line converted, import with an unmatched row and a missing rate refused, title cards, statement lines, W-9 and 1099 flags, contract listed, payment not a cost, accountant CSV): 0 faults; publishing sweep 0 faults with its known answers moved to after the authors' share ($590.70 to earn out on Book One); i629, i629auto and products pass. A sample statement was checked by hand: $459.30 earned, $300 advance applied, 10% reserve $15.93, $50 paid, $93.37 due.

## Item 635 · Dash Ascend and Dash Publishing tied into Dash CRM and Dash Books (19 Dec 2026)

Gap list items 15 to 17 and 32, on the Chair's approval of the separate-company route for Dash Publishing LLC.

- **Database (dash-api 030, staged for the Chair; tests test_030.sh 22 passed on Postgres 16):**
  - Dash Publishing LLC becomes its own company in Dash Core, holding its own Dash Books; the Chair is its owner; the publishing house is joined to it. Its money never posts into DashRite Advisory LLC's books or DashRite's QuickBooks.
  - pub_to_books: a royalty line becomes a Sent invoice to that store (dated the month end, due three months on); a cost a Paid bill; an author payment a Paid royalty bill to the author as a 1099 supplier. A contract posts nothing.
  - ascend_people_to_books: a person added in Ascend appears in DashRite's Books, an employee on payroll with no rate, a contractor or fractional as a 1099 supplier; the owner is never put on payroll; once per person.
  - mentor_to_ascend: a mentorship session for a member who is an Ascend person lands on their development record.
  - dash_people_summary: counts for Dash CRM (people, contractors, one-to-ones in 30 days, no next date, late actions, slates and stated depth, candidates not yet proven, RACI gaps, time off waiting); managers and above only.
  - Each link is logged and can be switched off by the owner. Already in place from 022 and 023: hire, promotion, exit and time off to Books; review to Learning; flight risk to Legal; learning to Ascend.
- **Dash CRM owner dashboard:** a People, from Dash Ascend table (counts only), reading dash_people_summary.
- **Dash Publishing, Settings & export:** a Dash Books and QuickBooks card saying whether the house is joined and how its QuickBooks is kept separate.

**Proved:** test_030.sh 22 of 22; products, publishing and i634 sweeps 0 faults; the Dash CRM sample shows the new section asking to sign in.

## Item 636 · QuickBooks: never for Dash Publishing LLC; always mirroring DashRite's Dash Books (19 Dec 2026)

The Chair, 10:54 AM ET: no QuickBooks for the publishing company; QuickBooks mirrors Dash Books at all times.

- **Database (dash-api 030, section 6, staged):** dash_no_qbo marks Dash Publishing LLC; the mirror queue skips it; a QuickBooks connection or queue record for it is refused; any already queued are removed; dash_qbo_allowed(c) answers the apps. test_030.sh 27 of 27.
- **Server (dash-api api/qbo/_mirror.js):** the mirror asks dash_qbo_allowed before reading anything and refuses a No-QuickBooks company. test_636 3 of 3.
- **Dash Books:** mirrors by itself while open and signed in (owner, admin or manager): anything waiting goes to QuickBooks at most once a minute, checked every two minutes, and stops for the session if QuickBooks is not connected. The QuickBooks mirror screen of a No-QuickBooks company says so and has no buttons. sweep/i636.js 0 faults.
- **Dash Publishing:** the Dash Books card says there is no QuickBooks for Dash Publishing LLC.

**Proved:** test_030 27/27, test_636 3/3, i636 0 faults, products and publishing sweeps 0 faults.

## Item 637 · Sign out always signs out (19 Dec 2026)
- The Chair could not sign out of Dash Publishing after resetting his password in Dash Ascend. The password change ended the sign-in on the server; Publishing still held the old one in the browser, Supabase refused to end a session it no longer had (403 "Session ... does not exist") and left it stored, so every reload came back signed in.
- Both apps (Dash Publishing, Dash Ascend): Sign out and Sign out on every device now end the sign-in on this device even when the server has already ended it, clear the stored sign-in, then reload to the sign-in screen.
- At start, a stored sign-in the server no longer knows is ended on the device and the sign-in screen says why: "Your sign-in ended, for example after a password change." A network failure never signs anyone out.
- sweep/i637.js: dead sign-in at start and Sign out with a dead sign-in, both apps; it fails on the old code (6 faults) and passes on the new.

## Item 638 · The playbooks inside their apps (19 Dec 2026)
- The Chair: anyone with access to Dash Ascend or Dash Publishing can get that app's playbook there.
- playbooks/Dash-Ascend-Playbook.docx (54 pages) and playbooks/Dash-Publishing-Playbook.docx (24 pages), the 19 December 2026 editions with the sign-out and password-change pages. The file names stay fixed, so a new edition replaces the file and the link never changes.
- Help (Glossary & links) in each app now opens with a card, The Dash … playbook, and Download the playbook, for everyone signed in. The sample does not show it.
- Both playbooks say where they live: Help, then Download the playbook (What is new, the top bar, the Quick Reference).
- The file sits on the public GitHub Pages address, as every other app file does: the button shows only to people signed in, but the file itself is reachable by anyone who has its exact address. It holds no records, names or figures.
- sweep/i638.js: signed in, Help has the download in both apps; the sample does not. 0 faults; all other sweeps 0.

## Item 641 · Dash Raptor: the new name for Dash CRM (19 Dec 2026)

**Ruling:** the Chair, 19 Dec 2026, 2:13 PM ET: "I want to call -CRM a different name… -Raptor. It's the new name for the CRM… the main name for it going forward." Dash Raptor, A World-Class ERP Software Program, houses everything; Raptor, the website and HOT Leads read the same.

**What changed:** every place the product is named now reads Dash Raptor — the tabs, the sidebar mark and the in-house group ("Dash Raptor · in-house"), the Dash family list, the product page, the apps and links pages, Dash Brain, the Second Seat, the dashboards, the standalones, the sweeps, the website, HOT Leads ("Hand to Dash Raptor") and dash-api. In the database (dash-api 031, run by the Chair) the hand-off stage reads "Handed to Dash Raptor", a deal moving a HOT Leads row back reads "Dash Raptor deal", and records a link makes read linked_from "Dash Raptor"; the old stage name is still accepted and stored under the new one.

**Left as they were:** file names and addresses (app-crm.html, offering-crm.html, the crm product key), so every link and bookmark still opens; the entries above keep the name used on their date; migrations already run keep their text, 031 supersedes them; the generic word CRM where it means the kind of software (a connector, Zoho CRM).
- Scrub, same day: the HOT Leads figures in Raptor re-read from HOT Leads (index_measure.py): 26 markets, 78 files, 3,684 verified companies, 428 verified in the expansion files, 959 Tier A rows, 2,187 archived rows; Chicago reads as Illinois; deepest bench Illinois (303), Wisconsin (201), Iowa (194); markets worked Florida, Georgia, Illinois and Texas. Dashboards whose other figures stay the 19 October snapshot say so on their snapshot line. The sidebar's app button reads Raptor. The Social accounts card no longer states a LinkedIn service count (the website is the canon, 199).

## Item 642 · Dash Raptor stands alone (20 Dec 2026)

**Order:** the Chair, 20 Dec 2026, 9:35 AM ET: a Raptor standalone CRM "just like Ascend ... can be worked by myself, by anyone that can log in ... full functionality ... a world-class operating CRM system, standalone, that can eventually be sold ... creating a login, everything that is the same setup as the current Ascend, but in the image of Raptor CRM." His answers: rebuild to Ascend depth; DashRite's own records (DashRite Advisory LLC is company one); address raptor.dashriteadvisory.com.

- **app-raptor.html** (one file, the dk shell, dash-theme.css and dash-shell.js) with app-raptor.webmanifest. Its own sign-in, Item 630's password flow with app key crm (sign in, First time here? Create your password, Forgot password?, recovery, My account password card, sign out). The company is read from dash_my_products (product crm); one company opens, several ask, none says so.
- **Records:** Dash Core items, product crm, for the company. Every save carries the version it read; a stale save is refused and the record read again. The database's rules decide who reads, writes and removes; the page only hides what a role cannot do.
- **Twenty screens:** Today (Needs you: overdue task, touch due, no or late next step, close date passed, gone quiet, quote past its date, renewal within 90 days, lead not worked in two days, possible duplicate; tiles with Blind weighted pipeline until every open deal has a value and Blind win rate under five closed deals), Touches due, Tasks, Pipeline (drag or pick the stage), Deals, Leads (convert makes company, contact and deal; disqualify asks why), Companies, Contacts (consent; Asked to stop is permanent), Activities, Sequences (one touch a week, weekends roll to Monday; Dash never sends; Sent, They replied, Asked to stop), Quotes (from the deal's products, numbered Q-year-nnn, print, accepted offers won), Price list, Renewals (offered a year out on a win), Forecast (commit 80%+, best case 40%+, pipeline, weighted, six months), Reports (stage value, deals reaching each stage from stage history, lost reasons, sources, touches by person, sales cycle Blind under three wins), Import and export (CSV mapping, preview, dedupe on email or name; duplicates merge; CSV per kind and one JSON of everything), Team (dash_set_member invite, role, remove, restore), Settings (stages and win chances, lost reasons, sources, touch types, quiet days), My account, Help (Download the playbook, glossary, how-tos).
- Refresh by itself each minute while shown and nothing is open; unsaved form changes kept on the device with Put them back; Jump to (Ctrl+K); hash addresses per screen; the sample company in the browser only.
- **dash-api 032_raptor_standalone.sql (the Chair runs it):** kinds lead, sequence, enrollment, setting with their rules; DashRite Advisory LLC holds crm pro active with one audit row; a deal at Meeting held or Proposal sent moves its HOT Leads row back (031's function with the two stage names added). test_032.sh 112 of 112 (every 024-031 test plus 16).
- **dash-api:** Dash Raptor's origin is https://raptor.dashriteadvisory.com; crm. stays allowed (it serves the same page); the sync default back address reads raptor.; QuickBooks allowed sites add raptor. test_585 adds the raptor origin; all 14 node tests pass.
- **workers/dash-products-worker.js:** raptor. and crm. serve app-raptor.html, with playbooks/Dash-Raptor-Playbook.docx as raptor's own file. The Chair deploys it and adds the custom domain.
- **playbooks/Dash-Raptor-Playbook.docx:** 24 pages, the 20 December 2026 first edition, built on the Publishing playbook's layout (pbraptor/), verify: no faults.
- apps.html: Dash Raptor, standalone, under Also built on Dash. app-crm.html is left as it was (the sweep's plant 171 reads it).

**Proved:** sweep/i642.js 0 faults (20 sample screens; known answers for Needs you, win chance, Blind win rate, open pipeline $56,500; a sent touch clears; a stopped contact is never enrolled; a lost deal needs its reason; phone 390 px; signed in on a fake Dash Core saves as crm with the header naming person and company; no seat says so; the sign-in card whole; the playbook link). axe WCAG 2 A and AA: 0 on every screen, light and dark.

## Item 643 · Dash Books stands alone (20 Dec 2026)

**Order:** the Chair, 20 Dec 2026, 10:19 AM ET: "create dash books ... every single step that we just did ... in the image of ... the overall dash CRM". His answers: rebuild to Raptor depth; DashRite Advisory LLC first, then Dash Publishing LLC as its own company with no QuickBooks; keep the QuickBooks mirror; books.dashriteadvisory.com.

- **app-dashbooks.html** with app-dashbooks.webmanifest: the Dash Raptor shell and sign-in (app key books), Dash Core items of product books with the Item 589 field names, so the books already on file (and every hand-off from Dash Raptor, Dash Ascend and Dash Publishing) read the same. app-books.html is left as it was (the sweep's product test reads it).
- **Thirty-five screens:** Today (Needs you; cash, net profit, owed both ways, runway, closed through; 14 days in and out), Close the month (eight checks, close, reopen with a reason, history), Reports (P&L cash and accrual, balance sheet with an agree check, trial balance, cash flow, budget against actual, invoiced by sales tax place), Invoices (mark sent, record a payment, paid in full reads Paid, print, void), Recurring (issue the draft, next date moves), Credit notes, Payments, Who owes you and What you owe (aging), Bills (mark paid), Receipts, Expense claims (approve, decline, paid back), Suppliers, Subscriptions, Cost by market, Bank and card lines (CSV import with dedupe and closed-month guard, categorise and reconcile in place, categorise every matching line), Chart of accounts (balances), Journal (balanced entries only), Budget, Fixed assets (straight-line schedule, post a month once), Sales tax, People on payroll, Pay bands, Time, Payroll register (preview, export, record, approve, post), 1099 totals, Pay changes (owner approves), Final pay, Inventory, QuickBooks mirror (as Item 636; never for Dash Publishing LLC), Import and export, Team, Settings, My account, Help.
- Money to the cent; Blind wherever the records cannot support a figure; screens a role cannot read are not in its menu.
- **dash-api 033_books_standalone.sql (the Chair runs it):** kinds setting and close; closed months enforced in the database for every dated books record (insert, change, remove), hand-offs from other Dash apps excepted. test_033.sh 129 of 129.
- **workers/dash-products-worker.js:** books. serves app-dashbooks.html and playbooks/Dash-Books-Playbook.docx.
- **playbooks/Dash-Books-Playbook.docx:** 22 pages, first edition, verify: no faults.

**Proved:** sweep/i643.js 0 faults (35 sample screens, cash $38,977.65, both profit bases, Needs you, unbalanced entry refused, month close locks, signed in saves as books, no seat, sign-in card, phone); a planted fault (the balance check removed) is caught. axe WCAG 2 A and AA 0 on every screen, light and dark. i642 still 0 faults after the shared company-list fix.

## Item 644 · Dash Publishing gets its own address (20 Dec 2026)
- The Chair: "dash publishing needs its own address, same as the other ones." publishing.dashriteadvisory.com is served by the dash-products Worker: app-publishing.html, its manifest, its playbook and its own icons (pub-180, pub-192, pub-512), plus the shared kit; any other page answers 404.
- dash-api allows the address (api/_ss.js origins). Dash Publishing is not a sold product, so it is not added to PRODUCTS.
- The Chair deploys the Worker, adds the custom domain and adds https://publishing.dashriteadvisory.com/** to the Supabase sign-in redirects. The GitHub address keeps working until the new one is proved live.
- Proved live 20 Dec 2026, 11:15 ET: publishing.dashriteadvisory.com shows the Dash Publishing sign-in; its manifest, playbook and icons answer 200; app-books.html and app-raptor.html answer 404 there; dash-api public-config answers it. The GitHub address of app-publishing.html now forwards to it, keeping a sign-in link's token, as Dash Ascend's does.

## Item 645 · One sign-in, the Dash apps menu, My account and the in-house links (20 Dec 2026)
- The Chair: each app linked to the others "so you may not have to log out to log back in", and the in-house Dash Raptor's sign-in links at the bottom left.
- dash-shell.js (version 645): on any *.dashriteadvisory.com address the sign-in is kept in domain cookies (pieces of 3000 characters, Secure, SameSite=Lax, 30 days), so ascend., raptor., books. and publishing. share one sign-in; signing out of one signs out of all in that browser; a sign-in kept on one address before moves across. The GitHub address and test servers keep the library's own storage. The light/dark choice follows the same way. DashShell.appsMenu(product) is the Dash apps menu in every top bar; appsCard lists the four on My account and Help. Proof: sweep/i645sso.js, 0 faults.
- Raptor and Books: My account gains Your name (dash-api 034 dash_set_my_name: own name only, every company, audited), Your companies with Open, Sign out on every device, last sign-in. Settings gains DashRite support access (owner, 1 to 14 days) and the audit trail (latest 200, CSV). Ascend settings and Publishing's Data & privacy gain Your Dash apps; Publishing gains Sign out on every device.
- Stale links fixed: Ascend's help linked Publishing's GitHub page; Publishing's Open Dash Books went to app-books.html. The GitHub addresses of Raptor and Books now forward to their own addresses, as Ascend and Publishing do.
- In-house Dash Raptor (index.html): the Dash family app links open Raptor, Ascend, Books and the new Publishing entry at their own addresses; Quick links at the bottom left start with "Dash apps · one sign-in". checks.py all pass; battery render: 0 page errors at 1440 and 480.
- The review pass (Council, world-class comparison): Dash Raptor gains a monthly won target (Settings; Forecast shows Target and To target per month) and email templates (Settings; on a contact, Email with a template opens the person's own mail program filled in and offers to log the touch; never offered to a contact who asked to stop or gave consent No, and the plain email button is withheld from a contact who asked to stop). Dash Books gains Customers (36 screens): one line per customer from the sent invoices, credit notes and payments, owed and late, CSV, and a printable statement with a running balance. Nothing new is stored for Customers.
- Proof: sweep/i645.js 0 faults (a planted fault in Customers' owed figure is caught); i642 and i643 0 faults (i643 now expects 36 screens); ascend.js and publishing.js 0 faults (the kit version is 645); sweep/ax645.js: axe 0 violations on Raptor's account, settings, forecast, help and contacts and Books' customers, account, settings and help, dark and light, with the Dash apps menu open.
- The Chair, 11:41 ET: "I just don't have to keep entering my email address ... if I log out, I want the email address to show"; and Dash Publishing asked for a sign-in again when he moved to it. The sign-in form in all four apps now shows the last email (dash-shell.js keeps it in a dashriteadvisory.com cookie whenever a sign-in is kept, and on GitHub in this browser; never the password) and puts the cursor in the password. Dash Publishing asked again because the service worker served its saved copy of the page first, the one from before the shared sign-in: sw.js (cache v231) now loads the page fresh from the network on the dashriteadvisory.com addresses and keeps the saved copy for offline only. The kit address is dash-shell.js?v=645b so every browser takes the new kit. Proof: sweep/i645form.js (all four forms), i645email.js, i645sw.js, 0 faults; i642, i643, i645, ascend, publishing 0 faults.
- The Chair, 11:42 ET: he is the super admin, with all rights and nobody else. Checked read-only in production: the only operator in Dash Core, Dash Ascend and Dash Publishing is tedick@dashriteadvisory.com; he is owner of DashRite Advisory LLC and Dash Publishing LLC in Dash Core, admin of DashRite in Dash Ascend and owner of the Dash Publishing house. No other owner, admin or operator exists anywhere.

## Item 646 · Text alerts, files on records, custom fields (20 Dec 2026)
- The Chair's rulings, 11:55 ET: phone notifications "by a text message to my phone number, 786-972-1252", for Dash Raptor and Dash Books; attaching files to records, approved; custom fields in Dash Raptor, approved.
- Text alerts: Settings, Text alerts (owner and admin): a US number and on or off; Send me a test text. dash-api api/_sms.js rides the daily /api/ascend-run (about 9 AM Eastern): one text a day a product when something needs the company (Raptor: touches due, overdue tasks, deals with no or a late next step, deals past their close date; Books: overdue invoices, bills due within a week, payroll to approve, pay changes waiting, last month to close), never twice a day, nothing when nothing waits. Sent through Twilio from TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_FROM in Vercel; until they are set the card says so. test_646.mjs 15/15.
- Files: dash-api 035 makes the private dash-files bucket (10 MB a file) with rules that follow each record kind (dash_file_can over core_can). DashShell.filesCard puts Files on every record in Raptor and Books: add (up to 10 MB), open (a two-minute signed link), remove by role. test_035.sh 148/148; sweep/i646.js 0 faults.
- Custom fields (Raptor): Settings, Custom fields, for companies, contacts, deals and leads: text, number, date, choice list or yes or no, kept on the record as cf_<key>; they show on each form, export, import by name or column and search. sweep/i646.js 0 faults.
- dash-shell.js version 646; every app loads dash-shell.js?v=646.

## Item 647 (20 Dec 2026): the four live standalones mirrored in-house
- `_dashFamily()` in index.html is the one list of the four live standalones (Dash Raptor, Dash Books, Dash Ascend, Dash Publishing): name, live address, playbook and purpose. Live links, the glossary, the Playbooks card and the Books home read it; nothing repeats it by hand.
- Live links & glossary: a "Dash family · live" group leads, each app with its address and its playbook download. The glossary opens with the four apps, Dash Raptor (in-house) and one sign-in, each with a working link and the playbook.
- Books home: "Dash family · financial opportunities" counts invoices and open deals that name each app, billed, paid and open. No figure is typed; none found reads as an honest zero.
- gen_launchers.py writes the family cards with the live addresses for Raptor, Ascend and Books. apps.html and links.html carry "The four live standalones" and the four playbooks. The Word live links directory is rebuilt from links.html.
- sweep/philosophy.js and sweep/i560.js read the Open the app row as nine links (eight family apps plus Publishing), four of them at their own addresses (Item 645).

## Item 648 (20 Dec 2026): files and text alerts in Dash Ascend and Dash Publishing
- The Chair's ruling, 5:35 PM ET: file attachments and text alerts as in Raptor and Books. Phone notifications and payment terms in Books stay on the roadmap. The in-house Ascend area and the Dash Ascend standalone are separate entities by design; the in-house Dash Raptor is the main driver.
- Files: the dash-files bucket at <company or house>/<ascend|publishing>/<kind>/<record id>/<file>. dash_file_can_ap (dash-api 036) runs as the person asking, so a file is never wider than its record. Ascend: a person's record (that person, the managers above, the admins; the admin removes); Publishing: a title (owner, staff and its author add; the owner removes). Whoever added a file may remove it while they can see the record.
- Text alerts: the number lives in dash_sms, read and written only through dash_sms_get and dash_sms_set (the Ascend admin, the house owner). The daily run texts Ascend for HR dates overdue or due within a week, Publishing for launch tasks overdue or due this week and licences ending within 30 days. Held until Twilio is upgraded.
- DashShell.smsCard (kit 648) draws the card; sweep/i648.js proves both apps signed in, with axe on the four changed screens, and --plant must be caught.

## Item 649 (20 Dec 2026): revenue follow-ups, the Sunday CEO reset, runbooks, the skills register, the offer ladder and playbook paths
- The Chair's ruling: build every recommendation from the review of the Claude Systems and Expert Book collections, in the in-house Dash Raptor and the standalones; not the Gmail or Drive builds, the Telegram second brain, wardrobe or health routines, or any copied prompt. Our own versions only, never the books' text.
- In-house Dash Raptor (X649 registers): Sales › Revenue follow-ups (proposals gone quiet 7 days, inbound not yet answered, referral asks after a paid invoice, win-backs at 90 days with no open deal, read from the book; the existing four read on their own screens); CEO › Sunday CEO reset (the week's numbers read from the book, the one bottleneck, one action on it and one on the step before it, three decisions, Monday staged); Delivery › Repeat-job runbooks (eight steps counted, missing steps named, run rhythm checked); Dash Brain › Skills register (frequency, length, sameness, cost of error, 3 or 4 of 4 means build it as a skill); Business Development › Offer ladder (five steps, empty steps and an offer with no next step or a price outside its step named; no price invented); Learn › Playbook paths (run, hand on, sell; no proof and no price named). Dash never sends.
- A dropdown group is added only under a header that already has dropdowns; the Sunday CEO reset sits in the CEO dropdown beside the weekly brief. sweep/nav-screens.json carries the five new screens.
- Family apps (dash-api 037 rules): Dash Growth offer and revfu, Learning and Development runbook and pbpath, Mentorship pbpath, each with its own Today line.
- Dash Raptor standalone (649): Follow-ups reads quotes sent 7 days with no reply logged, New leads, referral asks 30 days after a win and win-backs from the records; contacts who asked to stop or said no to email are left out; Open the draft opens the person's own mail; Log it records the activity (a lead moves to Working). Today counts them.
- Dash Publishing: Readers carries Reader list growth (newsletter and launch-team readers with an email, by title and by month; a title launching within 60 days with nobody on its list is named; new readers carry the date added). Series voice: one six-part voice sheet per series kept on its first book, each book checked against it, a launch within 30 days not yet checked named.
- sweep/i649.js proves all of it by known answer; PLANT=1 must be caught.

## Expense posted · Best Buy, 25 Nov 2026 (Chair's word, 22 Dec 2026)
- `_exp218` now also carries the WD My Passport 2TB drive: $190.29, Dr 6310 / Cr 3000, paid on the Chair's Best Buy card. It posts once to the firm book (guarded by its reference) and never to a customer book. The audit line now names the card on the record, not one fixed card.
- Known-answer test: 26 to 27 expenses, 6310 up 190.29, 3000 down 190.29, unchanged on reload, and the same on an existing book restored from file.

## Item 650 (23 Dec 2026): the seventh Fractionals seat, Chief of Staff
- The Chair's ruling, 23 Dec 2026: Dash Fractionals carries seven seats, CRO, CMO, COO, CFO, CHRO, CTO and Chief of Staff (COS), with a clear line between the Chief of Staff and the COO, at $1,250 a client day. The operator receives $1,000 (80/20). The approved extra hour follows the standing rule, day rate over eight rounded to $5: $155, operator $124.
- In-house Dash Raptor: `_frxSeatIds()` and SEATS carry COS; frxcos opens its own workspace with eight parts and its own cold read; the catalog, FRAC_CODES (21 codes), the payout policy and the titles read seven. The internal DashRite Chief of Staff role is a different record and is unchanged.
- One seat, one price: the owner-led seat line at $1,500 to $4,500 a month is off the catalog, and the owner-led CFO line is a CFO-level finance review, so no fractional seat is quoted at two prices.
- Dash Raptor standalone: Price list carries the unit "day"; the sample company holds the seven seats; DashRite's own company sees Dash Fractionals seats, which adds any seat missing from its price list at the client day rate and changes nothing already there. No other company sees that card.
- Chair, 23 Dec 2026: seven seats and no others. Every trace of an earlier seat is out of the app: no address, title, workspace, cold read or note.
- sweep/frx554.js reads the seven by known answer; sweep/i650.js proves the standalone, and PLANT=1 must be caught.

## Item 651 (23 Dec 2026): every 2027 gathering date to be determined
- The Chair's ruling, 23 Dec 2026: each Dash Mentorship gathering keeps its month and its date reads to be determined, the Virtual Kickoff Summit included. Fort Lauderdale is virtual and moves from February to January 2027.
- app-mentorship.html: a gathering carries When (the month) and the two dates stay empty until they are set. Gatherings sort by the date when set and by the month until then, and Next gathering counts a month still to come. The 60-day go or no-go line and the calendar file read only a set date.
- In-house Dash Raptor: the Sales tax nexus notes read the month; `_ruling1223g` brings a saved book's notes along once, only where they still read as seeded, and never in a customer book.
- The website carries the same months. sweep/i651.js proves both by known answer, and PLANT=1 must be caught.

## Item 652 (24 Dec 2026): Dash Fractionals overflow is paid with the month's days
- The Chair's rulings, 23 and 24 Dec 2026: SOW days, Continuity and that month's approved overflow are paid together on the last business day of the service month; the statement closes by the 3rd of the following month; approved expenses, and any overflow still unpaid when the statement closes, are paid on the 25th.
- FRAC_PAY carries the rule and the agreements as revised on 24 Dec 2026. `_ruling1224p` brings a saved firm book's payout policy along once, only where a line still reads as it was set, records it once in the audit log, and never touches a customer book. Dated audit lines stay as written.
- The Now Hiring page and the News and Events entry on fixed pay dates carry the same rule. sweep/i652.js proves it on a new book and a saved book, and PLANT=1 must be caught.

## Item 653 (24 Dec 2026): Interview Readiness prices read the 29 November list
- The ruling, 23 Dec 2026 (Chair Requirements, Section AC, rule P13): the 29 November 2026 list is the only Interview Readiness price list. Foundation $600, Single Role $900, Active Search $2,700 ($3,300 with Foundation), Final Round Sprint $900, Leadership Team $3,000 per member with a three-member minimum.
- In-house Dash Raptor: the Executive Search Campaign price list carries those five lines. Document 08 (Revision 4, 24 Dec 2026) reads the same. Prices stay in Dash only, never on the website.

## Item 654 (25 Dec 2026): the build line is off the menu in Dash Raptor
- The Chair's ruling, 25 Dec 2026: the line under the logo that read "Build ... no manifest beside this page" is removed from the in-house Dash Raptor. No build code, manifest wording or other technical note shows in the menu.
- Why it showed: the page looked for its own entry in manifest.json, and that file was last written for Item 638 without index.html. The page itself was current.
- The page still reads its own bytes, because the per-screen bindings (Item 368) use that read. Whether the live file is the delivered one is proved by gate.py, not on screen.
- sweep/ballot.js now works out the build from the page's bytes instead of reading the menu.

## Item 655 (25 Dec 2026): the public service count reads 197 in Dash Raptor and on the website
- The Chair's requirement, 23 Dec 2026: the public service count is 197. The Services page lists 197 services in 26 families; its headline still read 199, from before 9 Dec 2026, when two fractional seats came off the menu.
- In-house Dash Raptor: the seven lines that quote the public menu (three deck notes, two service guide notes, the suite letter and the social accounts note) read 197. The internal priced catalog keeps its own count and is not the public number.
- The website is the canon for the count: Home, Services, Brand and Where We Work read 197 from the same day.

## Item 656 (25 Dec 2026): Interview Readiness names the seven executive seats
- The Chair's approval, 25 Dec 2026: publish the seven-seat wording for the Executive Interview Readiness Program.
- offering-interview-readiness.html and offerings-all.html, the "Who it serves" line: seven executive seats (CRO, CMO, COO, CFO, CHRO, CTO and Chief of Staff) and the leaders stepping up into them. It read "every seat on a senior executive team, from CEO and President to the functional heads, plus regional and district leaders".
- The seven are the same as the Dash Fractionals seats on the website's Now Hiring page.

## Item 657 (25 Dec 2026): Dash Mentorship reads ten seats in the family list
- The one line in the in-house Dash Raptor that still read six mentoring seats now reads ten, matching the Dash Mentorship app, the website page and the Chair Requirements.
- Read in the same pass: the seven Fractionals seats, their client and operator day and overflow rates, the monthly ranges, the 21 codes, accounts 4015, 4030 and 6305, and the pay dates all match the Fractionals Master Build Brief of 24 Dec 2026, here and in the Dash Raptor standalone.

## Item 658 (26 Dec 2026): the leader's toolkit, project cost control, Projects in the standalone and the reading list
- The Chair's ruling, 26 Dec 2026: build every recommendation from his review of five published sheets on project dashboards, project cost, leadership books, leadership and operations. Not built, on the same ruling: celebrity leadership styles, boss against leader, and the introvert page. The method is used in DashRite's own words and layout; nothing is copied and no source is named in the product. The reading list credits each book's author.
- Dash Ascend: guided feedback (what happened, the effect, what next; it also saves as one note, so every earlier reader keeps working). Conversation prep, for managers: six parts, checked for blanks, a fact with no date, loaded words, and topics that go to HR first. The sheet is kept in that browser only and never written to the database; only the agreed actions go to a one-to-one. The Leader library gains handing work over, holding people to their word, say this not that, ways to say thank you and the reading list. Three survey questions join the bank: speakup, debate, followup.
- dash-api 038 adds the three questions to ascend_bank (test_038.sh, 189 of 189). Until the Chair runs it, choosing one of the three says it is not switched on yet; everything else works without it.
- In-house Dash Raptor: Delivery › Project control › Contingency reserve (pcresv): set aside, used, given back and left on each engagement, with running low, overdrawn and no reason named. It posts nothing to Dash Books.
- One reader for change orders (_coFor): the Change orders register is where a change is raised, and the project risk, scope and margin screens read it. An engagement is matched by name only when one fits; the rest are counted as unmatched, never guessed. Added days count at eight hours.
- The project plan reads actual cost from the expenses tagged to the engagement, then CPI and the estimate at completion from the baseline cost, and shows the reserve left. With nothing tagged it stays Blind and says what to do.
- Dash Raptor standalone (658): Projects, one card for each won deal. The project is kept on the deal (proj: status, lead, dates, budget, spent, steps), so no record kind and no database step were added. Done is refused while a step is open. Today names a project that is late, past its end date or over budget.
- Dash Mentorship: Reading list, the same list as in Dash Ascend; sweep/i658.js fails if the two differ.
- sweep/i658.js proves all of it by known answer, and PLANT=1 must be caught.

## Item 659 (26 Dec 2026): the playbooks people download inside Dash Ascend and Dash Raptor
- The Chair's yes, 26 Dec 2026, 11:49 AM ET: replace the 20 December editions that Help hands out. The file names stay the same, so no link changes.
- playbooks/Dash-Ascend-Playbook.docx: 26 December 2026 edition, 56 pages, 42 screens plus Glossary & links. The cover speaks to everyone in the company, not to the Chair.
- playbooks/Dash-Raptor-Playbook.docx: 26 December 2026 edition, 29 pages, the 22 screens of the live app only. It carries nothing of the in-house Dash Raptor and no HOT Leads guide; the 225-page Dash Raptor Playbook stays with the Chair and is never put in this folder.
- These two files are public by address, so no price, no Founders wording and no client name goes in them. The page that hands out each file names its edition and page count; change both together.
- sw.js (v232): files under playbooks/ are never kept in the browser's saved copy, so the next download is always the newest edition.

## Item 660 (26 Dec 2026): project charts, the operations ladder, seats by company size, more leader tools and session topics
- The Chair's ruling, 26 Dec 2026, 8:58 PM ET: build all six recommendations from his review of three published sheets on project dashboards, operations and fractional work by company size. DashRite's own words and layout; nothing is copied and no source is named. Red marks trouble only, never finished work. Acquisition support is left out because it is not sold yet. No price or rate is shown.
- Dash Raptor standalone (660): Projects has Board and Charts. The charts read the same projects: where they stand, a timeline with today marked, budget against spent, and steps done. A project with no dates, budget or steps is named or counted, never drawn as zero. Nothing new is stored.
- In-house Dash Raptor: Delivery › Operations ladder (opslad) puts each process on one of five steps from five yes-or-no answers. A step counts only when every step below it is met (Component.opsStep). Under three processes the score stays Blind.
- In-house Dash Raptor: Sales › Seats by company size (seatsize), read-only: seven seats at under $10 million, $10 to $50 million and $50 to $150 million. The text is Component.SEAT_GUIDE; the one-page Word sheet and the website page are made from the same text, so change all three together.
- Dash Ascend, Leader library: what to hand over, sort your week (kept in that browser only, never written to the database), between hovering and disappearing, seven meetings, lead a change.
- Dash Mentorship: Session topics, ten 30-minute sessions under Playbooks.
- The in-app playbooks for Dash Raptor and Dash Ascend carry the new screens. The website page and the LinkedIn posts wait for the Chair's approval.
- sweep/i660.js proves all of it by known answer, and PLANT=1 must be caught. The menu now lists 401 screens.

## Item 661 (28 Dec 2026): Dash Raptor, Dash Books, QuickBooks and Dash Brain linked
- The Chair's ruling, 28 Dec 2026, 7:27 AM ET: build the six Dash Books fixes and the automatic link.
- dash-tie.js holds the link and is loaded by dash-cloud.js after a sign-in under Firm account (the Dash Books email and password). DashTie.plan is pure and decides everything; the Runner writes one record at a time with the signed-in person's own access. The first time it says what it will do and waits for Link them; after that it runs each minute while the tab is showing.
- An expense in Dash Raptor becomes a receipt in Dash Books, and a receipt entered in Dash Books is posted in Dash Raptor. Invoices, their status and payments go from Dash Raptor to Dash Books; an invoice raised in Dash Books is counted, not copied back. The other side's id is kept in dbk. What both already hold is joined by day and amount. A record that differs is listed, never overwritten, and nothing is deleted.
- Dash Brain reads connectors.booksLink as one more signal, bookslink (_brnLink). Not signed in, not connected, or older than seven days reads unmeasured, never clear.
- Dash Books (661): a card is debt, not cash; profit reads on the accrual basis until bank lines are in; a month with no bank lines is not done; a receipt with Paid from posts itself; an import compares every column of a dated record; QuickBooks mirror compares the year, and a known difference is kept with its reason.
- QuickBooks: an account matches by number, then exact name, or the record is refused. Receipts and journal entries go over as journal entries. What DashRite had already entered by hand is marked baseline by 039 and is never copied.
- _ruling661 brings 4055, the 25 Nov 2026 expense and the technology list to current, once.
- sweep/i661.js proves it by known answer with a fake Dash Core, and PLANT=1 must be caught. sw.js is v233.

## Item 662 (28 Dec 2026): two tabs on one book
- A save that changes nothing writes nothing. Before this, a tab rewrote the book as it opened, so opening a second tab stopped the first from saving.
- Another tab saving the same content is not a newer book. A tab still refuses to write over a book whose content is newer, and says so.
- sweep/staletab.js waits for each tab's own opening saves to end, never for a fixed time, and reads that opening a second tab leaves the first able to save. The control plants an unchanged rewrite (staleopen) and must catch it.

## Item 663 (31 Dec 2026): People & HR across Dash, and the public count at 209
- The Chair's ruling, 31 Dec 2026, 11:31 AM ET: build all five areas of the People & HR plan, with the count at 209. Twelve services in one family, the 27th. The search fee and its six-month re-run stay; there is no 12-month guarantee. DashRite's own words; no source is copied or named in the product.
- In-house Dash Raptor, Executive Recruiting: HR audit (hraudit), Client compliance dates (hrcal), Recruiting hours (hrhours), Role benchmarks (hrbench). Legal, CEPO: Employee relations log (hrcase). Performance: Strategy map (stratmap). All six are x473 registers read by Component.X663.
- The audit counts a yes in full and a partly at half, over what was looked at. Under twenty questions it is Blind. It never says a client is compliant. The employee relations log holds a case number, never a name or a health detail.
- The catalog carries the twelve People & HR prices the Chair approved on 31 Dec 2026, 2:45 PM ET, 10 to 15 percent under the first proposal. They show on no website page and in no standalone. A project here may start under $1,500 by that ruling.
- _ruling663 adds twelve people forms to the template library once, in the firm book only. The library now has a date to look again.
- The website is the canon for the count: 209 services, 27 families. The suite deck, service guide and suite letter still list 197, so Dash points to the website for the full list and says what each file holds. Bring those files to 209 before changing that wording.
- Standalones: Dash Ascend, Leader library: HR risk check (kept nowhere), role benchmark, case notes. Dash Raptor (663), Projects: six ready-made step sets. Dash Books (663): Hours to an invoice, which opens a draft and stores nothing. Dash Learning and Development: Starter classes. Dash Legal: Yearly people dates, nine general federal dates with official sources read on 31 Dec 2026; the next date is worked out. Dash Client Portal: the twelve services on the request list. Dash Mentorship: twelve session topics. No record kind and no database step was added.
- The HR risk check questions are the same as the website's hr-check.html. Change both together.
- The federal EEO-1 report ends on 9 Feb 2027 (EEOC rule adopted 8 Dec 2026). Do not list it as a duty again.
- sweep/i663.js proves all of it by known answer, and PLANT=1 must be caught. The menu now lists 407 screens. sw.js is v236.
- Starter classes show to owners, admins and managers. Yearly people dates show to everyone in the company, and never to a guest.

## Item 664 (1 Jan 2027): Dash Learning and Development and Dash Mentorship stand alone
- The Chair's ruling, 1 Jan 2027, 8:21 AM ET, and his word to finalize, 9:08 AM ET: both apps are built in the image of the standalones already live, each on its own address.
- app-learn.html (32 screens) and app-mentorship.html (37 screens) are BUILT, never edited by hand. Change tools/standalones/common.js, learn.js or mentor.js, then run slice.py and build.py. The frame comes from app-raptor.html.
- Database step 040 must be run before anyone signs in. It decides who reads which record: a learner reads only their own scores, and a session note is read only by the people in that pairing and the owner. A screen that hides a record is never the protection; the row rule is.
- Quiz answers never reach a learner. The database grades, and it alone writes a completion.
- A role covers every Dash app a company holds. So Dash Mentorship runs as its own company, never inside DashRite Advisory LLC, and an outside learner gets their own company.
- The Executive Leader Program's records live in Dash Learning and Development.
- No price shows in either app. Learning and Development posts to 4075 and Mentorship to 4040, in-house.
- Nobody can accept the member agreement or the recording consent until the links to the texts counsel has read are in Settings.
- Addresses: learn.dashriteadvisory.com and mentorship.dashriteadvisory.com. The older mentor. address still answers.
- sweep/i664.js proves both by known answer, and PLANT=1 must be caught. The capability register is re-measured for both. sw.js is v238.
- Live on 1 Jan 2027, 9:28 AM ET. The Chair ran step 040 and saved the sign-in addresses; the address Worker and both domains went on by his word. The old GitHub addresses forward to the new ones.
- There are six live standalones. Every list of them reads from three places: APPS in dash-shell.js (version 664), _dashFamily() in the in-house Dash Raptor, and apps.html with links.html. Change all three together.
- The two playbooks are 1 Jan 2027 editions, built from the live apps. Help offers the playbook whenever its file is in playbooks/.
- The Worker can only be changed from its live code: read it, change it, compare it with workers/dash-products-worker.js, then put it back.

## Item 665 (1 Jan 2027): Dash Growth and Dash Legal stand alone; a leader's private notes
- The Chair's ruling, 1 Jan 2027, 9:49 AM ET: both in the image of Item 664. They open as DashRite Advisory LLC with the Chair as Owner. Eight standalones are live.
- app-growth.html (33 screens for the owner) and app-legal.html (40) are BUILT by tools/standalones from growth.js and legal.js. Every kind and field of the earlier editions is kept.
- Database step 041, run by the Chair, holds the rules: a note's readers, a stop that is for good, a signature only its signer gives, a decision nobody edits, and Met only with an official source.
- A leader's note (kind lnote) is read by its author and the company's owner. The person reads it once it is shared. Its words stand after the first day. It is in Ascend, Growth, Legal, Learning and Development and Mentorship.
- The Chair's rulings of the same message: a member reads the notes of their own sessions; a concern about the Chair goes to the Chair, who owns the company. The Concerns screen says so.
- Dash Legal never reads as legal advice and never certifies compliance. Dash Growth never values a business.
- Each app has its own master build brief. Never fold two into one.
- sweep/i665.js proves it by known answer, and PLANT=1 must be caught. The eight live standalones are listed in dash-shell.js (665), _dashFamily() in index.html, and apps.html with links.html.

## Item 666 · One title, one level of right, in every Dash app (the Chair's order, 1 Jan 2027)
- Timothy A. Edick is the Chair, the Owner and the CEO, and the only person who changes any DashRite software. His seat reads **Owner** in every app, standalone or in-house, with every executive and administrative right, now and in every later build. No app may name or limit that seat in another way.
- Dash Ascend stopped at Admin. Script 042 gave it Owner, above Admin. Only an owner makes, changes or removes an owner. In DashRite's own companies the Chair's seat cannot be lowered, switched off or removed by anyone.
- Every new app's database script ends with `select * from public.dash_chair_seats();` and every line must read Owner.
- sweep/i666.js proves it by known answer, and PLANT=1 must be caught.

## Item 667 · Every Dash app connected, with its own folders, playbook and update button (the Chair's order, 1 Jan 2027)
- `dash_family_pulse` (043) is the one reading across the apps: counts and totals only, for the owner of each company, never a name, a note, a score or a word of a concern. Every new app adds its line to `dash_pulse_app` and to i667.
- Every app page carries Files (working folders, and every file kept on a record), Playbook and Update. All three live in `dash-shell.js`, so a new app gets them by loading the shell.
- A folder is open to everyone in the company, to managers and up, or to the owner only. The database decides; the page never does.
- The reading travels one way, app to main Dash Raptor, and is then one signal per app in Dash Brain and one answer in Second Seat. Signed out, it says it is not measured. It never shows a guess or a zero in place of a reading.
- QuickBooks stays a one-way copy of Dash Books. Nothing in Item 667 writes to it.
- When `dash-shell.js` changes, its `?v=` on every `app-*.html` page and the cache name in `sw.js` change in the same commit.
- `node_modules/` is installed by the sweep and is not kept in the repository.
- sweep/i667.js proves it by known answer, and PLANT=1 must be caught.

## Item 668 · The council is a working tool and is never named in a product (the Chair's ruling, 1 Jan 2027, 11:59 AM ET)
- The council guides the work: finding gaps, recommendations and enhancements. Its name appears in no standalone, no software screen, no playbook and no other content. It lives only in its own folder.
- A finding goes into the product as the improvement itself, never as a credit, a sign-off line, a footer or a "reviewed by" heading.
- Every new screen, page, document and release note is searched for the name before it ships.

## Item 669 · Bookings come in by hand from the Microsoft Bookings log, and every booking link opens a real page
- Clients book at dashriteadvisory.com/book. Dash does not sign in to Microsoft and sends nothing. The owner pastes the bookings log on the Bookings screen, reads what will change, and presses Add.
- One line per booking ID, and its latest event wins. A booking already in Dash is never added twice. Only an open booking can be moved or cancelled this way; a completed booking or a no-show is left alone.
- A row that cannot be read is left out and the reason is shown. Nothing is guessed.
- A service keeps its length as `mins`. A new booking saves that length, never zero.
- No screen or message may link to an address that has no page behind it.
- sweep/i669.js proves it by known answer, and PLANT=1 must be caught.

## Item 670 · Bookkeeping is part of Dash Books (the Chair's ruling, 1 Jan 2027, 6:25 PM ET)
- There is no separate bookkeeping app, area, heading, folder or standalone. The ledger and close screens carry the name Dash Books, and their group is called Ledger and close.
- The screen addresses (`bkkp…`) and saved records are unchanged, so links and books keep working. Saying or typing Bookkeeping still opens the ledger hub.
- Bookkeeping stays the name of a service DashRite sells, and of the work itself.
- sweep/i670.js proves it, and PLANT=1 must be caught.
