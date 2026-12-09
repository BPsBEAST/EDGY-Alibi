# EDGY ALIBI

**Trust no one. Question everything.**

Mobile-first fictional detective game for one or more people sharing a device. No account or multiplayer server required.

## Cases

- 001 — The Last Dinner: 5 suspects, 15 evidence items.
- 002 — Room 309: 4 suspects, 10 evidence items.
- 003 — Last Seen Online: 4 suspects, 12 evidence items, an illustrated clue and a fictional protected-archive puzzle.

Each case has independent local progress, interrogations, a timeline, notes, a schematic location map, a suspect/evidence hypothesis board, hints and a final accusation. Case briefings, zoomable vector evidence and fictional code puzzles are available. Optional browser-generated ambient sound and speech synthesis. Installable PWA configuration with offline shell caching after an online visit; support varies by browser.

## Run locally

Serve the repository root with `python -m http.server 8000` and open `http://localhost:8000`. Static deployment via GitHub Pages is supported. No build step.

## Privacy and spoilers

All cases are fictional. Progress is stored on the device. Clearing browser data removes progress. The solution is delivered with the client, so inspecting the source can spoil the mystery. No backend or account is required. Speech availability depends on the device and browser.

## Regression tests

Run `node tests/regression.cjs` from the repository root (Node.js 18+). The suite exercises the application logic using a simulated DOM and storage. It includes all three cases, invalid submissions, independent saves and a PWA configuration check. It contains spoilers.

## Interactive laboratory and career

Four optional analysis challenges are unlocked by reading their source evidence: document fragments, abstract visual pattern matching, and two event-sequence reconstructions. The pattern exercise is fictional, not a real forensic examination. Evidence comparison shows up to two examined sources. The archive puzzle includes a touch keypad. Career XP is the sum of saved case scores plus 25 per completed analysis, with seven local achievements. Resetting a case removes its contribution; old saves remain compatible. The 36 logic regression checks use a simulated DOM; browser checks run separately through GitHub Actions.

## Narrative overhaul

The three cases now contain 49 evidence items in total. Six optional secondary investigations add plausible motives and contradictory statements. Each confrontation requires two relevant examined sources; selecting the correct pair unlocks an independent clarification. The main progression and saved case IDs are preserved. Final scoring recognizes alternative evidence when it establishes the same reasoning category, without duplicate credit. Existing completed scores remain unchanged. The final debrief explains both the main reasoning and secondary secrets. The expanded logic suite contains 40 checks.

## Advanced cases (v0.9)

- 004 — Buried Truth: six suspects, 16 evidence items, cold-case document puzzle, mandatory two-source confrontation and optional document reconstruction.
- 005 — Behind the Mask: six suspects, 16 evidence items, identity-based deductions, mandatory archive puzzle and confrontation, optional chronology reconstruction.

Five independent local saves, 81 evidence items in total, six laboratory challenges. New cases use original typographic covers and placeholder avatars until dedicated artwork is uploaded. Previous case data and scores are preserved. The expanded simulated-DOM regression suite contains 43 checks; separate Chromium tests cover all five cases.
