ND WIFFLE DYNASTY — 0.1 ENGINE LAB (Phase 1 prototype)

INSTALLATION
Merge the dynasty/ and tests/dynasty/ folders into the website repository root.
Do not overwrite the existing website with this ZIP. No existing site files are
replaced and no SQL or D1 migrations are necessary. Deploy normally and visit
/dynasty/ directly. The main navigation is deliberately unchanged until launch.

From the repository root:
  node --test tests/dynasty/engine.test.mjs
  git status --short
  git add dynasty tests/dynasty README_DYNASTY.txt
  git commit -m "Add Dynasty phase 1 engine lab"
  git push origin main

WHAT IS FUNCTIONAL
- Single-season initialization (2021–2026); four/six/eight/ten teams as confirmed.
- 2021 exact user-supplied 17-player draft; four founding captains and Zyns/Storm/
  Midnight/Silverbacks draft order. Historic captain lookup for later starts.
- Historical auto-draft, 2026 protected players, playoff-derived draft ordering.
- Seeded PA engine, fixed lineups, 3-inning games, 10-run mercy, automatic extra
  inning runner, no stealing/HBP, weighted pitching limits, reentry and emergency
  pitchers, series attendance, forfeits, and early playoff clinching.
- Standings, score history, roster, raw ratings, draft board, batting/pitching
  leaders, completed-season champion, next draft order, JSON snapshot export.
- Guest/in-memory preview. No changes to official stats or accounts.

DATA SOURCES
The browser reads the site's existing /assets/data.js (2021–25 player seasons and
rosters) and GETs /api/public/history, /api/public/rosters?season=2026,
/api/public/stats-live?season=2026&phase=regular, the same for playoffs, and
/api/public/schedule?season=2026. Historic series JSON is a fallback extracted
from the existing historical H2H integration archive; no official source is
modified. For 2026 a populated D1 roster is required; if an endpoint fails, the
UI reports warnings. 2022/23 schedules are rebuilt to keep eight series per
team after removal of the Yard Goats. 2026 uses published schedule when present;
otherwise the preview uses an eight-series balanced reconstruction. Pre-start
historical series results are archived in the snapshot, not included in sim stats.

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

MODEL AND LIMITATIONS
Prototype models discrete plate appearance outcomes with shrunk historical
rates. It does not simulate individual pitches; 1–1 starting count is implicit
in historical PA outcomes. Historical HR allowed is untracked for many players;
missing values are not treated as zeros for the power-suppression model. Ratings
shown are raw comparative values, not calibrated 0–100 or 2nd–98th percentile
peak talent. Base advancement and fielding are deliberately simplified, not yet
fully calibrated. Attendance is provisional. A team unable to field an eligible
pitcher after exhausting all present players is provisionally assigned a loss.
Pitcher decisions, errors, earned-run attribution and feat eligibility still
need detailed validation; displayed preview leaders omit W/L/S and ERA.
No fatigue mechanic. No offseason progression, AI trades, user-managed drafting,
coach tactics, player mode, skill points, captain succession, generated recruits,
award ballots, HOF, special events, or account-linked IndexedDB saves yet. JSON
export is for inspection; import/resume is not implemented in this build.

VALIDATION
11 Node tests passed locally, including 160 simulated series and 100,000
neutral PA draws, plus a complete 2021 season using source-shaped synthetic data.
These are smoke tests, not full historical calibration. Browser navigation was
blocked by the test environment; actual Cloudflare deployment, live endpoint
responses, and frontend rendering have not been independently verified.

NEXT STEPS
1. Validate with live D1 and actual historical dataset in browser. Compare league
   output distributions and calibrate 0–100 ratings and attendance.
2. Add coach-controlled lineups, pitching substitutions, draft decisions, trades,
   franchise tags and offseason state transitions.
3. Add player career, eligibility (up to seven years), progression and captaincy.
4. Add ballots, All-Star Game, derby, historical awards, records and news.
5. Add IndexedDB account-associated saves, import/export, Web Worker and full UI.
