ND WIFFLE DYNASTY — v0.4.0 FRANCHISE MODE

INSTALL
Merge dynasty/, tests/dynasty/ and this README into the root of the existing v0.3 repository. The v0.3 HOF middleware exclusion must remain installed; this package does not modify the official site or root middleware. No SQL migration, no new server storage. All versioned module URLs are bumped to 0.4.0. Reinitialize a universe; older snapshots are exports only, not importable saves.

Windows CMD (from your existing ND Wiffle repo):
  node --test tests/dynasty/*.test.mjs
  git status --short
  git add dynasty tests/dynasty README_DYNASTY.txt
  git commit -m "Add Dynasty franchise mode, balanced ratings and live scorebug"
  git push origin main

If your Node version does not expand the wildcard in Windows, run:
  node --test tests/dynasty/engine.test.mjs tests/dynasty/ratings.test.mjs tests/dynasty/coach.test.mjs tests/dynasty/lifecycle.test.mjs tests/dynasty/ui.test.mjs

After deployment hard-refresh /dynasty/. Header: FRANCHISE MODE / 0.4.

RATINGS
The v0.3 empirical percentile display clipped a large portion of incoming prospects to 0–10 when their developmental gap put them below the historical reference minimum. v0.4 uses a smooth, monotonic, robust historical ability scale with a wider lower range. BAT/PIT/OVR and skill displays change; the underlying PA log-odds and historical peak generation distribution are not arbitrarily inflated. Non-pitchers retain low pitching ratings. The prior calibration process remains active; draft decisions will change since they consume ratings. On 2,000 identically seeded generated prospects using the recorded 2025 fixture (not full production history), v0.3: min/p10/p25/median/p75/p90/max = 0/0/2/7/35/67/100, 1,114 at 0–10. v0.4: 14/20/24/31/41/55/87, zero at 0–10. Rare exceptional incoming talent is allowed. The separate 20,000-player peak talent test remains near 2% tails and 40% two-way. Ratings are ability estimates, not percentiles or guaranteed outcomes.

LIVE SCOREBUG
Live coaching shows team logos, game score, series tally, inning/half, outs, a labeled SVG diamond (occupied gold, empty outlined), runner names/ghost and automatic runner markers, current batter and pitcher game stats, and latest PA event feed. The 1–1 label is the starting count, not a simulated pitch-by-pitch count. Pitcher dropdown still enforces the actual series weighted-out limit. The scoreboard uses engine state directly; the rest of the dashboard is not regenerated on every PA. Existing no-benching/fixed batting order/mercy/extra innings/2021 snake rules remain. No new image assets needed.

FRANCHISE MODE
- Choose Dynasty (multi-season) or Single season during initialization. After the World Series, use Prepare next season. You can review and cancel the offseason before committing it. Choose an eligible successor or use automatic incumbent retention/succession. Historical expansion founders join their correct franchises if eligible. Players who have completed eligibility leave; historical career participation helps infer extended eligibility (maximum seven seasons). In future years, recruit enough fictional players to target 120 league-wide, with the agreed provisional eligibility distribution.
- For historical years, new real players enter in their recorded eligible debut year, not their actual destination team. Past real records before the original start are read-only. Past simulated outcomes are archived separately and determine the subsequent draft order. Alternate-history tags use the previous simulated team roster, not actual future tags. The tag screen displays AI recommendations and permits overrides. 2021 only snake, 2022+ linear. The 2025 Glavy and 2026 recorded protection rules remain for direct historical initialization.
- Returning players develop modestly toward their estimated peak each offseason. This is initial automatic development, not the planned user/captain skill points or full performance-driven progression. Players cannot be cut. If no eligible returning candidate exists, appoint a replacement from the available pool. For future seasons, use the last available PA target and balanced rotating eight-series schedule. Historical 2022/23 reconstruction still excludes Yard Goats. If 2026 roster feed is unavailable, entering that historical year is blocked rather than inventing a roster.
- Season history archives roster, draft, standings, champion, results and trade records in the in-memory universe. Dashboard currently shows a summary of completed seasons; a full navigable career-stat database remains future work.

TRADE CENTER
- Player trades and current-draft pick trades; multi-asset equal-count exchanges within one year. Current-year player-for-pick allowed during draft. No captains traded, no unequal packages, no trades once playoff phase begins. Future drafts: pick-for-pick of the same year; the opposing captain must have eligibility remaining in that year. Coach is not subject to their own player's eligibility limit. Available future original rounds are 1–10; late/partial-round slots are conditional on future pool size. No artificial extra players are generated to satisfy an unused pick. Pick identity follows the originating franchise and original round, not current owner. When that origin exercises the franchise tag, all its original slots shift one round, including previously traded slots. Actual selection and original slot are shown on draft board.
- AI evaluates offers using current ratings, potential, eligibility and pick value. This is a first-pass heuristic, not a fully balanced trade market; independent AI-to-AI trading is not implemented. Equal-count trade validation is per year; one transaction at a time. No real website data is written.

VALIDATION
37 Node tests passed, including all previous 29 and 8 new lifecycle/rating/scorebug tests. Real 2025 source-shaped fixture has 98 actual roster and stat lines, not the full production data. Five synthetic future seasons maintain 120 unique players and captain continuity; separate synthetic inaugural-to-expansion tests check founders, debut entry and franchise counts. Tests cover original round ownership and franchise tag shifting, draft pick and player exchanges, invalid/declined offers, deadline, captain eligibility, graduation, archive, scorebug occupied bases and escaped labels, and DOM adapter offseason transition/cancel and live scorebug. All JS modules passed syntax and dependency checks. The 2025 held-out rate validation remains close to historical (BA .253 vs .258, OBP .435 vs .435); no claim of full historical scoring/ERA/feat calibration. Chromium navigation blocked by environment (ERR_BLOCKED_BY_ADMINISTRATOR), so visual appearance and live D1 cross-season initialization still need deployment verification.

OUTSTANDING
Player career mode, tactical player decisions, skill points, comprehensive progression, captain personalities/morale development, simulated awards/HOF, All-Star/HR Derby, full archived career stat screens, persistent account-linked IndexedDB saves and import, AI-to-AI trades, future pick inventory refinement, and full browser/mobile calibration remain future phases. Guest/in-memory sessions are lost on refresh. Export snapshot retains the archive but cannot yet be imported. No real official HOF badges in Dynasty (v0.3 middleware unchanged).
