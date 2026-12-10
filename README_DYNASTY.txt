ND WIFFLE DYNASTY — v0.2.0 ENGINE LAB
Phase 2: ratings, calibration, scouting and roster-aware drafting

INSTALL
Merge dynasty/, tests/dynasty/, and README_DYNASTY.txt into the repository root.
Only Dynasty files and tests are updated. No database migration, no production
writes, no new API or server storage. The page remains /dynasty/ (unlisted).

Windows CMD, from your ND Wiffle repository:
  node --test tests/dynasty/*.test.mjs
  git status --short
  git add dynasty tests/dynasty README_DYNASTY.txt
  git commit -m "Add Dynasty calibrated ratings and roster-aware drafting"
  git push origin main

For older Node versions that do not expand wildcard paths on Windows:
  node --test tests/dynasty/engine.test.mjs tests/dynasty/ratings.test.mjs tests/dynasty/ui.test.mjs

AFTER DEPLOYMENT
Hard-refresh /dynasty/ and verify ENGINE LAB / 0.2 in the header. Initialize
2025 or another season. Wait for statistical calibration to finish; the sim
buttons unlock when training completes. Inspect Roster, player attributes,
Draft Board and Statistical Calibration. The prospect lab is a sample only;
it does not add players to the active universe. Reinitialize to use new rules.
Prior snapshots are not importable yet.

CHANGES
* BAT, PIT and OVR are 0–100 league-relative percentile ratings derived from
  model-based historical player skill. Combined value rewards useful two-way
  ability, not a simple batting/pitching average. BAT/PIT/OVR and eight skills
  are displayed, along with estimated POT range, attendance and personality.
* Player offsets are estimated from regular and available modern playoff
  records, with season-relative expected counts and prior shrinkage. Missing
  historical pitcher HR allowed remains unknown rather than zero. Players with
  fewer than 10 career BF have low emergency-pitching ratings. No fielding data
  exist, so fielding, attendance, clutch and consistency are provisional.
* Historical rating reference uses players with 35+ classified PA or 30+ BF
  (fallback to all profiles if insufficient). OVR is based on combined raw
  batting and pitching value; min/max reference values correspond to 2/98.
  This is a proxy for peak talent, not an estimate of an actual player's career
  ceiling. Historical players receive seeded variation and an age-related
  starting ability gap. Scouting is an uncertain estimate, not true potential.
* Prospect lab samples correlated skill profiles and a uniform latent peak
  percentile. 2% below and 2% above the reference bounds in expectation, 40%
  two-way players in expectation. The exact counts vary by class. Ratings are
  rounded for display; tails are tested using unrounded underlying value.
  Eligibility follows provisional agreed weights 80/5/5/2/4/3/1 percent
  (four-year, sophomore/junior/senior transfers, five/six/seven-year students).
  This generator is not yet connected to multi-season recruitment.
* Automatic draft evaluates current OVR, uncertain potential, batting, roster
  pitching needs, attendance and estimated eligibility. 2021 is still a snake
  draft; later years remain linear. Actual user-controlled drafts/trades pending.
* Calibrate six PA outcome probabilities (walk, strikeout, hit conditional on
  non-K AB, HR conditional on hit, doubles/triples conditional on non-HR hits)
  against historical regular-season aggregates. Fit on 18 independent training
  season runs; report before/after using six separate held-out seeds, not the
  user's seed. Calibration is run in a worker when available with a main-thread
  fallback. It does not advance the universe RNG, results, or schedule.
* Calibration dashboard shows historical / before / held-out fitted / your
  simulated season. Historical classified PA = AB + BB, as some historical
  recorded PAs do not reconcile with recorded outcomes. The recorded PA count
  is shown separately. Run scoring, mercy, extra innings and feats are displayed
  for sim outputs but are not fitted to historical observed rates yet. The
  calibration may not improve every season/seed; held-out errors are reported.

DATA AND SAFETY
Uses existing /assets/data.js and GET-only public history, roster, stats-live
and schedule endpoints. 2026 requires D1 roster. Historical schedule fallback
is unchanged. No real stats, player records, ratings or awards are modified.
Only the selected season is played. The preview is in-memory and JSON export
is for inspection; no account storage or import/resume yet.

EXPLICIT HISTORICAL CORRECTIONS / GAPS
- 2021 actual static roster has 19 players; user-supplied draft class has 17.
  Dan Corcoran and Jack Penney are not part of the 2021 draft in this preview.
- Yard Goats excluded from 2022/23, franchise active from 2024 (Drunken Sluggers).
- 2025 Zyns captain Patrick Sullivan; 2026 Bennett Ruskusky; no franchise tag.
- 2026 recorded protected players: JT Kaiser, Johnny Toole, Joey Thomalla,
  Will Stevens, Isaac Oswald. 2022–25 tag records not present in supplied D1
  query output. No tag status is inferred as historical fact. For preview
  starts in those years, non-captains enter the auto-draft.
- Historical captain lookup uses canonical names from team pages, with user
  corrections. Source player IDs resolved through player registry.
- Historical 2022/23 playoff brackets are approximations after removing Yard
  Goats. Modern 7-team bracket is implemented. Initial draft pick asset shift
  helper implements first-round-to-second and second-to-third with tag; actual
  trade transaction system is not yet implemented.

TESTING
20 Node tests passed, including the 12 original regression tests, a 20,000
prospect generation test, a 2025 aggregate stress calibration, all 98 actual
2025 roster and batting lines with 60 pitching lines, a complete regular
season and playoffs, and a DOM-adapter smoke test of the real UI module. The
fixture is a 2025-only snapshot from assets/data.js, not the full historical
career or live 2026 dataset. Test fixture names are generated from IDs.
All .mjs files passed node --check. Actual Chromium navigation was blocked by
this environment; the browser worker was mocked for the DOM test. Real
Cloudflare/browser execution and D1 responses remain unverified. See
 tests/dynasty/test-results.txt for reproducible outputs.

NOT YET IMPLEMENTED
Full scoring/ERA/feat distribution calibration; actual development over seasons,
coach scouting level effects, interactive coach decisions, player mode, draft
pick transactions, franchise tags beyond known history, captain succession,
awards, special events, dynamic offseason and account-associated IndexedDB.
Next: interactive Coach Mode (draft, lineup, pitching management), then the
offseason and career lifecycle. Keep the current engine isolated until tested
with the live data and the other historical years.
