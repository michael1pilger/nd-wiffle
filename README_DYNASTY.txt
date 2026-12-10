ND WIFFLE DYNASTY — v0.3.0 COACH MODE

INSTALL: merge dynasty/, tests/dynasty/, functions/_middleware.js and this README into the repository root. The root middleware change is intentional: it skips official HOF script injection on /dynasty and /dynasty/*, preserving the previous behavior elsewhere. Based on the deployed repository's v0.2 files (verified matching Git blob hashes). No SQL, no production writes, no new server storage.

Windows CMD (from your existing ND Wiffle repo):
  node --test tests/dynasty/engine.test.mjs tests/dynasty/ratings.test.mjs tests/dynasty/coach.test.mjs tests/dynasty/ui.test.mjs
  git status --short
  git add dynasty tests/dynasty functions/_middleware.js README_DYNASTY.txt
  git commit -m "Add Dynasty interactive coach mode and historical protections"
  git push origin main

After deployment: hard-refresh /dynasty/; header COACH MODE / 0.3. Start a fresh universe. Prior export files are not importable yet.

HISTORICAL PROTECTIONS
- 2025 Storm: Michael Pilger captain; Jack Glavy confirmed franchise tag. Glavy is removed from the draft pool, and Storm's first open selection is in Round 2.
- 2025 Zyns: Patrick Sullivan captain; no recorded tag. Patrick Thompson remains eligible for the draft, not automatically retained. 2026 Zyns: Bennett Ruskusky captain; no recorded tag.
- Read D1 protected roles for 2022–26 using existing public roster API. The five previously confirmed 2026 protections remain defaults if not recorded by the feed.
- Historical tag data before 2026 are incomplete. Limited 2022–24 duo candidates (Glavy, Cavlovich, Sullivan, Donegan) are preselected only if prior and current static rosters support continuity, and labeled inferred. Other unknown teams default to no protection. Do not treat inference as verified history.
- Pre-draft review permits changing any team's optional tag from eligible returning roster members. Captains remain locked. A tag consumes the first-round slot. 2021 snake and 2022+ linear unchanged. Draft-pick trades are not implemented in this version.

COACH MODE
- Choose Coach or Auto-draft, then review protections. In Coach mode AI drafts until your next selection. Pick any available player, use AI recommendation, or auto-finish. Calibration runs after draft completion.
- Manage batting order and pitching priority with up/down controls. All attending players bat; fixed orders during each game. No benching or fatigue. Priority applies to quick sim; legal emergency pitchers are available.
- Sim next series to advance the league; Coach next series enabled when your team is in the next matchup. During live play, select batting approach or any eligible pitcher before each PA. Pitcher stays in until changed or ineligible. Reentry allowed. Weighted outs displayed; Game 7 unlimited. Sim rest of series uses defaults for remaining decisions. Results commit once at series completion. Can coach regular-season and playoff series. Bulk playoff simulation remains available.
- Standings, scores, roster, draft, available prospects, calibration and prospect lab tables sortable. Leaders show all players with recorded PA/BF, not a pre-truncated top ten. Rate statistics use aggregate counts. Sort choice retained across re-render; missing values last. Potential ranges sort as text/natural numbers.
- No real HOF tags are injected; future simulated HOF election system not implemented yet.

VALIDATION
29 Node tests passed (20 original/adapted regression tests + 9 targeted coach tests), including 2025 roster/Glavy, D1 tag reads, tag removal, player conservation, fixed order, pitcher change and reentry, live series single commit, quick simulation, sorting, and HOF middleware isolation. DOM adapter tests cover both manual and automatic drafts, calibration and live coaching controls. Actual Chromium navigation was blocked by the environment (ERR_BLOCKED_BY_ADMINISTRATOR); full visual browser and production D1 verification remain outstanding. The 2025 fixture includes 98 real roster/season stat lines; not full historical careers. Calibrated PA model is preserved, but coach decisions may alter subsequent outcome distributions. Historical ERA/scoring/feat frequency not yet validated. See test-results.txt.

OUTSTANDING
Single-season preview only. No persistent saves, player careers, progression, multi-season graduation/recruitment, actual trades, captain succession, simulated awards/HOF or special events. The next phase is offseason/trade asset handling. Existing historical data limitations and reconstructed 2022/23 schedules/brackets remain unchanged.
