# The Last Wayline — Session Handoff

*Updated 2026-11-25 (step 9a built: the final run to the Gate). Read this first, then `docs/GAMEPLAN.md` (the working plan).*

## Where we are

| Step | What | Status |
|---|---|---|
| 1 | Phase I: cockpit flight, three planets, raider squadrons | Done |
| 2 | Phase II: chase-cam formation fights (waves, Warbreaker, dodge) | Done, owner tested ("feels good") |
| 3 | Raider threat levels 1–5, WREN assessments, Wayshards, canon names | Done |
| 4a | Rover driving on Kessa (raycast vehicle), landing pad, lift-off | Done, owner approved the driving; Meshy rover body fitted |
| 4b | Magma Canyon, geysers, Forge Gate, Forgeplate pickup, vault vent field | Done, owner re-tested ("fine") |
| 4c | Rover turret, Foundry Titan fight, Ember Core, WREN memory #1 | Done, owner played it through (Titan stays as is) |
| 4d | Opening: title scene, menus, save, intro, Lantern undock, WREN tutorial, radio, cruise lore, spread planets, voices | Done. Owner approved 2026-11-20: voice levels, tutorial pace, voice casting, cruise distances, nebula sky, cockpit, surface effects, performance on the weak laptop |
| 5 | Lantern hub: docking, Ilsa's briefings, Workshop, air clock, scrubber parts, saves on events | Built 2026-11-20; owner flew home and docked on the live site ("it worked"). Docking line repeated until docked: fixed (once per approach) |
| 6a | Thalor: ring-storm gate (Rime Shielding, 300 Wayshards), the surface (snow shelves, slick sea ice, rings in the sky, snow), drive to the vault | Done. Owner 2026-11-21: 300 is right ("required me to encounter two raider fights"), Thalor "looks great", ice could be more slippery (ICE_GRIP 0.2 -> 0.1) |
| 6b | Thalor: Rime Spire + Compass Trim, the ice maze and its whiteout, Thalor creatures (rime crawlers, shardbacks) | Done. Owner 2026-11-21: ice handling "perfect" (after nitro and rear-drive cookies); shardback damage and health "just right", wants more creatures (done); the maze is fine as an obstacle |
| 6c | Thalor: Sentinel Prime guardian fight, the Rime Compass, WREN memory 2 (Truth) | Done. Owner's first-version fixes all made (creatures on the sea ice, camera inside the arena, maze sinks, voiced memories). The owner played on after that and raised no Sentinel issues |
| — | Rover sound: ElevenLabs motor and tyre loops | Done. Owner 2026-11-21: "I have tested the new sounds of the rover and it is good" |
| 7a | Vireo: veil-fog gate (Veil Sounder, 300 Wayshards), the surface (mesas over a violet fog sea, land bridges, floating rock, light gravity), haul-back from the veil, drive to the vault | Done. Owner 2026-11-21: "I landed on Vireo and drove around a bit. I like the low gravity with ramps." |
| 7b | Vireo: the veil wall round the vault, the Veil Shrine and Phase Blink, the Hollowed and veil drifters, Warden launch ramps | Done. Owner 2026-11-21: "I love the look of the Vireo world. The ramps are fun" |
| — | Rover suspension (progressive springs, tyre footprint, sliding body) | Done. Owner: "The handling is much better now. No complaints." |
| 7c | Vireo: the Hollowed Matriarch, the Veil Lens, WREN memory 3 FATE (voiced) | Owner played it 2026-11-22: blink timing clear, shades and orbs good, no lag on the old laptop. **But the heart could not be hit.** Fixed (she faced away; the robe's hit sphere swallowed the heart) and pushed. Owner re-tested 2026-11-25: "Already tested, Matriarch is doable now." |

| — | **Jam entry: published on OpenGame** (Game Jam #1) | Live 2026-11-22 at https://opengame.io/g/f3sqhmgmbq. See "OpenGame jam entry" below |
| 9b | The *Last Light* fight: Meshy flagship, three phases, voiced | Built 2026-11-25. **Not pushed, owner has not played it.** See "How 9b works" below |
| 9a | The final run: Final Gate nav, the Quiet, Orrick's offer, dead channels, the Gate and the Heart, a stand-in *Last Light* | Built 2026-11-25, voiced (16 lines). **Not pushed, owner has not played it.** See "How 9a works" below |

**Owner's priority order from here (2026-11-22):** "The first priority ... is to build the ending. Then I want to flesh out ideas for endgame continuance. Side quests on the planets. Experience levels and balanced progression of enemies and difficulties. The currency needs tuning and balancing as well."
1. **The ending** (GAMEPLAN step 9): the Final Gate run, the *Last Light* boss, WREN's choice (Restart / Sever).
2. **Endgame continuance:** what the player does after the ending. Flesh out ideas with the owner first; don't build before they choose.
3. **Side quests on the planets.**
4. **Experience levels**, plus balanced progression of enemies and difficulty.
5. **Currency (Wayshards) tuning and balance.**

The older step 7 (ship upgrades vs raider levels, relic powers) and step 8 (music) are not cancelled. They fold into items 4 and 5, or wherever the ending needs them. Ask the owner if unsure.

## First thing next session

**Session wrap 2026-11-27:** the owner is now playtesting everything that is live (61eee7c): the kits and the Lantern stop (new game), 9a, 9b and Lantern lost. Start the next session by asking for their notes. Log the notes word for word before fixing anything. Nothing is built and waiting; the only local change is this file. Commit it with the next push. Once the notes are fixed, the next build is **9c** (item 4).

**Update 2026-11-25 (supersedes item 1 below):** the owner chose the ending's shape (GAMEPLAN §1): Restart and Sever only; the Quiet a felt presence; the boss a difficult multi-phase Phase II arcade fight against a new flagship model; save before the choice. 9a, 9b and Lantern lost were **pushed live** on 2026-11-25 as b4ad0d6 (owner: "commit and push. I'm ready to test").
1. Ask the owner to play 9a (dev server or after a push): the run from Lantern to the Gate, the Quiet's look and sound, the 16 new voice lines, and whether the static and signal tears are too much on the old laptop.
2. **Air at zero is decided and built** (owner, 2026-11-25: "At air zero Lantern is lost game continues. No hard fail."). See "Lantern lost" below.
3. Pushed and live (b4ad0d6). Waiting on the owner's playtest notes.
4. **9b is built** (see "How 9b works"). Ask the owner to play it, ideally with a late-game save. The questions:
   - Is it difficult enough and fair?
   - Do the lanes and shell walls read?
   - Are the phase lengths right?
   Then **9c**: past the open Gate to the Heart, the three keys in the sockets, Orrick's end, the save, and WREN's choice.
5. **Rover Repair Kits and the Lantern stop** (owner, 2026-11-26) were pushed as 61eee7c (owner: "commit and push"); not yet played by the owner. See "Rover Repair Kits" below. The owner has not yet tested anything after relic 3.

### Rover Repair Kits and the Lantern stop (owner, 2026-11-26: "those revives should not be free ... I want the player introduced to the Lantern Station and how to buy Rover Repair kits before going to Kessa")
- **Kits** (`KIT` in workshop.js: ◆ 30 each, carry 5, `G.kits`, saved). Sold first in the Workshop list.
- **In a guardian fight** (surface.js, hull at 0):
  - With a kit, one is used: the hull goes to 100 at the arena edge, and the guardian keeps its damage. WREN says how many are left.
  - Without one, `loseFight()` runs: the guardian resets (full health when it wakes again), the fight ends, the objective goes back to the one before the fight (`S.preFightObj`), and the rover sits at the arena edge with a full hull. Open the vault again to retry.
  - A breach while the guardian is already dying is ignored.
  - Away from a fight, a breach is still a free tether back to the pad.
  - WREN states the kit count 5 s into each fight. The rover HUD shows "✚ REPAIR KITS n" under the hull bar: red at 0, flashing gold when one is used.
  - These kit lines are text only.
- **The tutorial's Lantern stop** (story.js STEPS 6–9), after Ilsa's radio call:
  - `t-radio-5`: Ilsa calls you back.
  - Step 6: `t-home`. The nav goes to Lantern and `G.tutHome` enables the dock prompt, the traffic zone, the scanner blip and Lantern in the nav cycle.
  - Step 7: `t-hub-1..3`. The dock fund gives +90 Wayshards, once (`G.kitFund`). The task is to buy a kit. Until you do, the other upgrades and LAUNCH are refused (`tutorial.kitLesson`).
  - Step 8: `t-hub-4`, then LAUNCH.
  - Step 9: `t-out`, throttle out of the bay. Then the old lessons: nav Kessa, face, cruise, the trip.
  - **Hub behaviour:** during the stop, the hub skips its own briefings (`ctx.tutorial()`) and shows the task in `#hub-task`. main calls `tutorial.update` in the docking and hub states.
  - **Lost callbacks:** a lesson whose line callback was dropped by `story.clear()` carries on once the story is idle.
- **Saves:**
  - `tutV: 2`. Older mid-tutorial checkpoints of 6 or more are moved up by 4.
  - A checkpoint of 6–8 saved docked resumes in the hub, on the kit lesson or the launch lesson.
  - SKIP TUTORIAL gives 3 kits instead of the stop.
  - Saves from before the kits hear `hub-kits` from Ilsa once, at their next dock.

### How 9b works (the *Last Light* fight; owner, 2026-11-25: "Go with Last Light", concept "Yes I approve go for it")
- **The model:** `public/models/lastlight.glb`, Meshy meshy-t2 at 7.7k triangles with a 2048 texture, from `assets-src/lastlight-concept.png`. In the Gate it's 900 u long, nose toward Lantern, with capsule collision (`LAST_LIGHT` in gate.js).
- **Starting it:** ENGAGE THE LAST LIGHT calls `finalRun.engage()`, then `startAssault(LAST_LIGHT_SQUAD, { boss: 'lastlight' })` (threat 5, d 1.5).
  - The Gate's own model hides while the arena's shows.
  - **Losing** is the usual EMERGENCY JUMP. The flagship stays, and re-engaging starts it fresh.
  - **Winning** sets `G.lastLightDown` (saved) and hides the flagship. The card says the Heart and the choice are next (9c), and the objective reads THE GATE IS OPEN. The reward is +400 before the threat multiplier.
- **The fight:** `src/lastlight.js`, plugged into `assault.js`.
  - assault.js gives it parts (`part()`: targets that bolts and aim assist treat as enemies), `fireAt`, escorts through `spawn`/`startDive`, and adjustable bounds.
  - The ship lies broadside at z -380 and 470 u long. The arena is widened to x ±88, y ±40 for this fight.
  - Bolts that miss the parts hit the hull (`hullHit`), not the space behind it.
- **Phase 1, BATTERIES:** four batteries at x ±78 and ±28, each 51 hp at d 1.5. They aim three-shot spreads.
  - **Lanes:** a red warning band on the player's plane for 1.25 s (with HUD ticks at both ends), then the main guns fire down it for 35 damage. Dodging through it, or moving out, avoids it. Lanes are aimed where the player is.
  - Raider escorts (5) launch whenever fewer than 2 are left, every 11 s, and dive.
- **Phase 2, THE HULL OPENS:** the core has 150 hp at d 1.5.
  - The belly plates cycle: shut for 3.5 s, firing a **wall** (a 15 u grid of shells across the plane with one gap, radius 17), then open for 6 s, when the core takes hits.
  - Lancer escorts. Lanes every 2.8 s at d 1.5.
- **Phase 3, THE QUIET CLOSES IN:** at 40% core. Over 4 s the arena shrinks to ±52 × ±26, and dark closes in at the screen edges.
  - The core stays open. Walls (gap radius 15), lanes (sometimes two), and a slow two-arm spiral. No escorts.
- **The kill:** 3.2 s of explosions along the hull in slow motion, then a large flash and THE LAST LIGHT BREAKS.
  - Orrick: "Corran... I kept the light on." WREN: "He's gone. The Gate is open."
  - The other lines: `ll-wren-1` (batteries, lanes), `ll-orrick-1` and `ll-wren-2` (phase 2), `ll-wren-3` and `ll-orrick-2` (phase 3).
- **Damage:** shells hit for 24 in this fight (18 in normal fights), lanes for 35.
- **Measured** (headless bot that fires constantly and steps out of lanes; game time):
  - Invulnerable, with perfect aim and no upgrades, at the old core hp 180: phase 1 took 43 s, phase 2 70 s, phase 3 19 s. Phase 2 was then cut to 150 hp, open 6 s and shut 3.5 s.
  - No upgrades, no shot dodging: died in 22 s (9 hits).
  - Tier-2 plating, capacitor and repeater, sidestepping shots: won in 82 s with 7 hits and the hull untouched (shells were 20 then).
  - A human is between those two. Damage was raised afterwards, and the owner's play decides the rest.
- **Tests:** a scratch bot script drives `__relic.finalRun.engage()` and reads `assault.debug.S.boss.debug` (P, batts, lanes, core). It isn't kept in the repo.

### Lantern lost (air at zero; owner, 2026-11-25)
- **At 1 day** the outer ring is sealed: Ilsa says `air-out`, the clock reads `… · OUTER RING SEALED`, and the ring's windows go out (`station.setHabitat`).
- **At 0** `G.lanternLost` is set and saved:
  - Ilsa's last call (`air-lost-1/2`), then WREN (`air-lost-3`: the dock and Workshop still answer our codes).
  - The spindle's windows go out too, and the clock reads LANTERN · LOST.
  - Play goes on. There's no game over.
- **Docked while lost:**
  - The status shows LANTERN LOST, scrubber crates are gone, and there are no Ilsa barks (launch, buys, Rime/Sounder).
  - The welcome is WREN's `hub-lost-back`.
  - Briefings come through `briefingLines(b, G)` in story.js: `r2` and `r3` have WREN-only `lost` versions (`hub-r2-lost`, `hub-r3-lost`), and the others are skipped. So the Gate still opens on `r3`, and the menu reads BRIEFING · WREN.
- **Old saves:** a save with air at 0 loads as lost.
- **For 9d:** the endings read `G.lanternLost`. Restart relights a dead station; Sever has no convoy.
- **Voiced** (2026-11-25): air-lost-1..3, hub-lost-back, hub-r2-lost, hub-r3-lost.

**The game code is committed and pushed** (live at gamesbyrusko.com/opengamejam/dist/; see `git log` for the last commit). The owner tests on the live site, often on an old laptop. Push only when the owner says so; they say "push" at the end of each round (see memory: wayline-deploy). Check `git status`: the end-of-session doc updates and a one-line `.gitignore` change (`.opengame/`, written by the OpenGame CLI) may still be uncommitted.

The same build is also **the live OpenGame jam entry**. Every OpenGame redeploy goes live to jam players by itself once it passes review, so deploy there only when the owner asks (see "OpenGame jam entry").

All three worlds now play from landing to relic. Steps 1–7c of the build are done.

1. **Start on the ending** (owner's first priority; see the priority list above). Plan it with the owner in a short round first: the Final Gate approach, the *Last Light* boss, how WREN's choice is offered, and what each ending shows. Ask in the same round: can the Matriarch's heart be hit now (the fix was never re-tested)? Does the fight length feel right (about 50 s for a good shot)?
2. **Still open:** the owner once saw "the menu that appeared for the LANTERN shows the background upside down". It wasn't reproduced in three headless tests (WREN's docking flight, opening the hub directly, continuing a save made while docked). Ask for a screenshot if it happens again.
3. **Background on the old step 7** (now under priorities 4–5): ship upgrades against raider threat levels. Each upgrade counters one raider behaviour, and the relic powers work in both fights (Ember Core Overdrive, Veil Lens weak-point sight, Rime Compass Waylock).
   - The Workshop (`src/workshop.js`, `src/hub.js`) already sells plating, capacitor, repeater, boost cell, rover armour, autocannon bore and lance heat sink, plus the two landing parts (Rime Shielding, Veil Sounder).
   - Threat levels 4–5 (Hexers, Reavers, Vex Calloway) are not built yet (GAMEPLAN §3).
   - FATE (memory 3) already sets up the choice "at the Gate", so the ending picks up from there.
4. **How the owner likes to work:**
   - Short rounds: build, bot-test headless, show screenshots, then the owner plays live and sends notes.
   - Quote their words in the handoff. Generate voice and SFX freely and log the spend.
   - Test guardians by firing through `hitTest`, not by calling `onBolt`. That shortcut hid the Matriarch heart bug.

### How 9a works (the final run; owner, 2026-11-25: "I think restart and sever as planned ... A felt presence ... a phase 2 arcade fight with a new flagship as orrick")
- **Unlock:** Ilsa's `r3` briefing (all three relics) opens the Gate. `gateOpen()` in main.js is `G.briefed.has('r3')`.
  - The Gate becomes a fifth nav target, `GATE_NAV`. Launching with no relics left sets the nav to it, and WREN says `fin-nav`.
  - The objective reads SET NAV TO THE FINAL GATE, then FLY TO THE FINAL GATE · FOLLOW LANTERN'S LINE, then ENGAGE THE LAST LIGHT within 4.2 km.
  - The HUD has a violet ring marker (THE FINAL GATE ◆ distance) and a red bracket on the *Last Light*. The scanner shows a GATE blip; the NAV screen has the Gate's page.
- **Where it is** (`data.js`): `FINAL_GATE` sits on Lantern's line, `GATE_FROM_HEART` (12,000 u) short of the Heart, about 230,000 u from Lantern (about 70 s at cruise). Cruise drops out within 5.2 km ("FINAL GATE"), brakes like Lantern's drop, and settles about 3.3 km out.
- **The Gate and the Heart** (`src/gate.js`, procedural):
  - The Gate: a Warden ring (R 900) of keystones with a lamp each, four vanes, a guttering glyph band, and three empty key sockets (for 9c).
  - The Heart: a dark core with a failing rim and two weak beats every 6 s, inside five heavy armillary bands. The cluster's four lines run into it, all but dead.
  - Collision: the ring as a fat torus, the *Last Light* as a sphere, the Heart's cage.
  - **The *Last Light* is a stand-in**: the raider model scaled to 300 u and darkened, with red running lights, in the Gate's mouth. Engaging shows a "next build step (9b)" card.
- **The Quiet** (`updateQuietFx` in main.js; `QUIET` in data.js): q rises from 190,000 u to 14,000 u from the Heart, × (0.4 + 0.6 × relics/3).
  - Sky and stars (world.js `setQuiet`): a starless void centred on the Heart, `VOID_R` 26,000 × (0.35 + 0.65 × relics/3), so the void grows with every relic taken. The edge breathes. Stars and nebula thin as q rises.
  - Picture (post.js `setQuiet`): colour drains, shadows sink, the vignette closes, and a fine static. **Signal tears** (a thin band slips sideways for 0.12–0.34 s) come rarely at the edge and every few seconds near the Gate. They are dim, never a flash, and weaker with prefers-reduced-motion.
  - Sound (audio.js `updateQuiet`): a beating sub hum (38/39.3 Hz, with a 114 Hz pair for laptop speakers) and sparse crackle. The music pad drains, and the engine's filter dulls.
  - HUD (hud.js `eaten`): distances and labels lose characters to noise deep in the Quiet. Subtitles, tasks and prompts are never touched. A tear dims the canopy HUD for a moment.
- **The script** (`fin-*` in story.js; beats in `FINAL_BEATS`, keyed to how far down the line we are, p 0..1):
  - WREN notices the void (`fin-quiet-1`).
  - Orrick's grievance and offer (`fin-orrick-1..4`): the Corran line, his wife and son; "Anyone who wants air can buy it from me". WREN refuses (`fin-orrick-wren`).
  - Dead channels: Tallow Reach and Brask Hollow (new speakers `colony` / `colony2`). WREN: "nothing ever carried them out".
  - WREN on the shape between the lines (`fin-quiet-3`), then the canon (`fin-quiet-4`): the Wardens starved the lines so the Quiet would starve too.
  - On arrival, any beat not yet played goes first, then `fin-arrive-1..3` (Orrick: "come and take the road from me").
  - Before the Gate opens, WREN says `fin-sealed` there.
  - Pacing, measured at about real cruise speed: about 86 s of talk against 70 s of cruise. The last two WREN lines play as the ship settles, then the arrival lines.
- **Voices:** WREN Melz, Orrick Obsidian. New: Tallow Reach = Janay `P0hCzXsmThfWdItxdbMw`, Brask Hollow = Rick `wcATjh8zBDfepqUbl99V` (tools/spend-log.md).
- **Tests:** two scratch scripts drive this through `tools/test/cdp.mjs` (not kept in the repo).
  - A static pass places the ship at fractions of the run.
  - A real-time cruise logs when each line starts.
  - Headless runs about 4× slow: scale `__relic.FLIGHT.cruiseSpeed` for pacing tests, never for arrival tests.
  - `window.__relic` now also exposes `FLIGHT`, `gate` and `finalRun`.
- **Bug found on the way:** `updateObjective` had a local `const gate` (the landing gate) that shadowed the Final Gate and threw every frame. It's renamed `landGate`.

### OpenGame jam entry (published 2026-11-22)
- **Live:** https://opengame.io/g/f3sqhmgmbq, in Game Jam #1 (`global-ai-game-jam-2026`). Tracks: Action & adventure, plus the sponsor tracks ElevenLabs, fal and Meshy. The owner confirmed the details and pressed publish on the deploy page.
  - Game id `81821b1a-12b2-4e06-8b57-5ba9999aff3c`, first release `4c8c977e-ce96-49b8-99f1-a8c95516870a`, submission SUB-2022.
  - Published origin: `https://ayiy26pmj6pk.opengame.gg`.
- **CLI:** `@opengamehq/cli` 0.13.7 is installed globally, signed in as @rusko. `opengame.json` sets the title, build `npm run build`, output `dist`, and keyboard/mouse/gamepad controls. `.opengame/` holds the CLI's deploy state; it is git-ignored and should be kept.
- **Updating the entry:** run `opengame check . --build --json`, then `opengame deploy . --json`, then `opengame status --watch --json`.
  - A passed review puts the update live by itself, keeping the same entry, tracks and details. A returned release leaves the live version in place.
  - Ask the owner before every deploy. Test on gamesbyrusko.com first.
  - Limits: 5 deploys per rolling 24 h; 1 of 2 jam entries is used.
- **Deadline:** entries close **18 December 2026, 11:59 pm PT**. The version live at the close is frozen and judged. Leave time for the last review to pass.
- **Rules checked 2026-11-22** (opengame.io/rules and /terms):
  - The owner may also host the game on their own site ("You may sell it, publish it elsewhere, or put it on another platform without asking us"). The licence to OpenGame is non-exclusive.
  - A prize winner must stay on OpenGame for one year.
  - Judging weighs creativity, depth, fun, performance and visual fidelity equally.
  - No ads, payments, sign-in or tracking.

### How 7c works (the Hollowed Matriarch, the Veil Lens, FATE; owner 2026-11-21: "It's time to continue with next steps")
- **The flow:**
  1. Through the veil wall, the objective is `door` (Open the vault). OPEN THE VAULT within 24 m shows the banner PHASE III · VIREO / THE VEIL TEARS (main.js `VAULT_TITLE`) and wakes her.
  2. After the kill: 120 Wayshards, then TAKE THE VEIL LENS (within 14 m), then `relicSecured`.
  3. The veil wall dissolves over 4 s (`S.veilFall`, the shader's `fade` uniform), so the way out is open. Landing again after the relic, the wall is gone.
- **The fight** (`src/matriarch.js`, same interface as sentinel.js; `def.matriarch`, `arenaR` 50 inside the veil wall):
  - She's a robed Hollowed about 11 m tall with her own materials, so she fades as a whole.
  - The cycle:
    - **veiled** (alpha 0.35): shots pass through her body. She drifts round the middle, throws homing veil orbs (9 damage, shootable) and sends shades (small Hollowed: glide, then flare for 0.7 s, then a 22 m/s lunge for 8 damage; 2 hp).
    - **gather** (1.4 s): she rises, her eyes flare and a ring glows under her.
    - **wave:** a ring of veil 3.2 m tall spreads at 13–17 m/s. It does 15 damage and a shove, unless you're mid-blink (`ctx.blinking`, Phase Blink grace now 0.5 s).
    - **solid:** she sinks to 3.2 m, her robe parts and the heart opens. That's the only time she takes damage.
  - Stages by HP 60/40/20 (`STAGE`). Stage 2 sends two waves 3.8 s apart (longer than Blink's 3.5 s recharge, so both can be blinked) and two shades. Stage 3 also steps to a new spot after each solid phase.
  - The heat lance also burns orbs and shades.
  - Hits only count during the fight: a hit while she was dying used to restart her death.
- **Owner playtest 2026-11-22:** "it is clear when to blink through the wave", and the shades and orbs are good, with no lag on the old laptop. But "I never saw the vulnerable spot", and they did no damage.
  - Two bugs: she faced away from the rover (an extra half-turn in `body.rotation.y`), and the robe's 3.4 m hit sphere enclosed the heart, so it took every shot.
  - Fixed: she faces the rover, and an open heart wins the hit test (radius 2.4).
  - Checked with real shot lines from 8 angles: all 8 hit the heart. The old bot test called `onBolt` directly, which is why it missed this. Fight tests must fire through `hitTest`.
- **Measured** (bot circles at r 28 and lands heart hits while it's open): a kill in about 52 s. Blinking through the waves left 55 hull; never blinking left 9.
- **FATE** (memory 3, whichever relic comes third: main.js `MEMORIES[2]`, story.js `mem3-1..7`): WREN learns she *is* the restart. The Heart needs a mind to hold the lines, and the restart writes over it. The Wardens left her the choice, "at the Gate". It ends "Take us home to Ilsa. I need a little time to think."
  - The voices are WREN (Melz) and the Wardens (Katherine, Vaughn). This sets up the two endings, Restart or Sever, in step 9.
- **Not done:** the Veil Lens relic power (weak-point sight) and the other relic powers belong to step 7 (upgrades). Ilsa's `r3` briefing (all three relics) already exists.

### Rover suspension (owner, 2026-11-21: "the rover gets bogged down easily, like the front end hits the ground and causes sudden stops and sudden direction changes")
- **Causes found** (surface.js `physicsStep`):
  1. The spring (15 per unit mass) barely held the rover's weight, so it bottomed out on any dip and hit a hard bump stop.
  2. The wheels only felt the ground under their centres, so the body met a rise before the wheel climbed it.
  3. The body's scrape friction was 3 × sliding speed per hull point: two points at 20 m/s braked at 120 m/s² and twisted the heading.
- **Fixes:**
  - A progressive spring: `spring` 17, plus `springProg` 120 × (x − 0.3)² over the last of the travel.
  - Separate damping: bump 3.0, rebound 4.2.
  - `tyreGround`: each tyre rests on the highest ground across its footprint (6 samples, lowered by the tyre's curve).
  - Body scrapes slide: friction is capped at `HULL_MU` 0.35 × the contact force.
  - The low hull points were raised from -0.35 to -0.28 to match the skirt.
- **Measured** (tools: rough-ground bot with boulders and creatures removed; nose-first landings on the Kessa pad):
  - Landing at 90 km/h nose down: 1 s later the rover does 44–67 km/h (it was 16–22).
  - Bottom-outs: Kessa 1034 → 426, Thalor 710 → 355.
  - Sudden stops: Kessa and Thalor 0 (were 1 and 2). Thalor scrapes 219 → 61.
  - Unchanged: the ramp jumps (all land upright) and the ice spin (549° in 4 s at full lock, identical before and after).
  - Kessa's average speed (about 33 km/h for the bot) is the terrain: 40–56° basalt faces. It isn't the suspension.
- `rover.hullN`, `rover.bumpN` and `rover.hullAt` are test counters.

### How 7b works (Vireo after the gate, owner 2026-11-21: "Continue with that build")
- **The flow:**
  1. Drive for the vault. At `def.veilWall` (r 62) a ring of veil pushes the rover back to whichever side it came from. The HUD shows VEIL WALL · NEED PHASE BLINK, and the objective becomes `blink`.
  2. The **Veil Shrine** (`def.shrine`, a mesa at (516, 302), about 1.2 km from the vault) is reached by the second land bridge, now rerouted to it. Two Hollowed guard it.
  3. COLLECT PHASE BLINK sets `upgrades.phaseBlink` (saved). The objective becomes `veil`.
     - The pickup card has no memory text. The fragment plays as voice 6 s into the drive: `frag-blink-1` (Warden, Vaughn) and `frag-blink-2` (WREN).
  4. Blink through the wall. Inside it the objective is `scouted` ("Through the veil · the guardian is the next build step"). The guardian is 7c.
- **Phase Blink** (`doBlink`, `BLINK` in surface.js):
  - V on the keyboard, Y on a pad (input.js adds a `blink` action; Y is still `zero` in flight).
  - The rover steps 14 m ahead along its heading, keeps its speed plus 4 m/s, and recharges for 3.5 s. It never blinks into a cliff face: the step shortens until the ground there can be landed on.
  - A 0.35 s `blinkGrace` lets it pass the wall. It works in mid-air too, to cross a gap.
  - There's a violet trail, `sfx.blink` (synth), and a PHASE BLINK bar above NITRO. The controls hint adds "V blink" once it's fitted.
- **The veil wall:** an additive shader cylinder, 34 m tall, with rising violet streaks. It's visible until the relic is taken (7c will need to handle leaving).
- **Creatures** (fauna.js, `def.fauna: 'vireo'`):
  - **Veil drifters:** small floating jellies that flee. Harmless, 1 hp, 1 Wayshard. They use the skitter behaviour.
  - **The Hollowed:** hooded wraiths about 3.4 m tall. 7 hp, 6 Wayshards, packs from `VIREO_PACKS` (20 in all, the first at the shrine).
    - Their cycle runs roam (faint, alpha 0.22), then rise (fade in facing you, eyes flare, 1.1 s: the tell), then lunge (20 m/s, a little homing; 9 damage plus a shove), then fade (gone for 2.2 s, slipping sideways), then rise again.
    - Each has its own materials so it fades alone. While faded (alpha < 0.5) it can't be hit, rammed or aim-assisted.
    - They die in a violet burst (`veilBurst` in gibs.js: no fire, no scorch).
- **Warden launch ramps** (`def.ramps`, `RAMP` in terrain.js, the launch in surface.js update):
  - There are seven, found by a search for mesa edges facing a gap of 14–29 m to level or lower rock.
  - Each one replaces the ground under it: a 24 m graded run-up, a 26 m curve rising 3 m, and nothing taller just past the lip.
  - Lit rails up each side and a bar on the lip.
  - Crossing the lip on the ground at more than 6 m/s throws the rover up (vy = 4 + 0.09 × speed). The coil holds it level in flight (`S.launched`; holding throttle would otherwise tuck the nose).
  - Measured: about 58 km/h lands 24–35 m out on every ramp. With nitro, about 105 km/h lands 40–87 m out, all upright. Ramp 2 with nitro overshoots its far mesa into the veil (a haul-back).
  - Why it works this way: a plain steep ramp bottomed the suspension at speed and stopped the rover dead, and a natural crest before ramp 0 threw the rover off before the ramp. Both are fixed.
- **Other fixes this round:**
  - Surface subtitles size their box to the whole speaker label. Ilsa's long "ILSA BRANDT · LANTERN DOCK" overflowed, and that was probably the box the owner saw on the drive back.
  - After launching from Lantern, the "bay is open, I'll dock us" line and the DOCK AT LANTERN prompt are held back until you're 2 km out or 30 s have passed (`G.leaving`). The line re-arms past 8 km.
  - The title image was retaken: the Wayfarer's nose points inward, with a clear gap between it and the rover.
- **Owner report not reproduced:** "the menu that appeared for the LANTERN shows the background upside down". Three headless tests show the hub upright: WREN's docking flight, opening the hub directly, and continuing a save made while docked. Ask the owner for a screenshot and when it happens.

### Title backdrop (owner, 2026-11-21: "a screen shot of the wayfarer and the rover parked on Thalor with the sun glinting off the ice ... with room for the menu buttons")
- **The image:** `public/title/thalor.jpg` (2542×1344, 130 KB) is a staged in-game capture. The Wayfarer and rover are parked on a Thalor shelf at (-240, -144), looking toward the low sun across the sea ice.
  - The vehicles sit on the right; the left 40% is snow and sky for the menu.
  - For the shot only: ice roughness 0.1 (a tight glint streak instead of a bloomed ball), bloom 0.22, the rover headlight off, and the fauna, beacon and nearby boulders hidden.
  - To retake it, use the instructions at the top of `tools/test/title-shot.example.mjs`.
- **In the game:** `#title-bg` (index.html, style.css) shows it whenever `inTitle()`, with a slow 48 s zoom (off for reduced motion). Narrow screens crop from the left.
  - While it shows, `draw()` skips the 3D title render, which also saves the weak laptop work at the menu. The live Lantern title scene only shows until the image loads.

### Owner playtest fixes (2026-11-21, Kessa run and the trip home)

- **NEW OBJECTIVE text ran past its box:** the surface flash (and the vault banner) now draw through `panel()` in surface.js. It shrinks the line to fit and grows the box to hold it, up to 92% of the width. WREN's `#memory` banner (style.css) is now `width: max-content; max-width: 92vw`.
- **"Ablative" on the Forgeplate card:** now reads "Warden heat plating". (The Workshop upgrade is still called ABLATIVE PLATING. Ask whether to rename it.)
- **Memory fragments are voiced, not written on the pickup cards:**
  - Forgeplate: `frag-forge-1/2` (WREN) play 5 s into the drive back to the vault.
  - Compass Trim: `frag-trim-1` (Warden, Katherine: "Follow the cold") and `frag-trim-2` (WREN) play 6 s after.
  - Mechanism: `S.frag` in surface.js and the `lines` hook in main.js. `S.time` stops while a card is up.
- **Objective `cross`** reads "Return to the vault". The vault prompt reads **OPEN THE VAULT** (Kessa and Thalor).
- **No vault card:** THE VAULT OPENS / THE VAULT WAKES is now a 3.2 s banner (`surface.banner`) that fades by itself. The fight starts at once, and the NEW OBJECTIVE flash waits until the banner has gone.
- **Cruise into Lantern overshot:** after a cruise drop the velocity only followed the falling engine speed at grip 2.4, so the ship coasted about 5.3 km and still had full throttle. A Lantern drop now sets `ship.brakeT = 3` (a 4200 u/s² brake, grip 7) and throttle 0.2.
  - Measured: it drops at about 4,400 from Lantern and settles at about 2,520 at 46 u/s, with the whole station in view.
  - Drops for other reasons (raiders, gravity wells) are unchanged.

### How 7a works (Vireo: the gate and the surface, owner 2026-11-21: "Go")
- **The gate:** the landing gates are now one table, `LANDING_GATES` in main.js: `{ up, need, prompt, lines }` per world. `stormBlocks(p)` returns the gate or null.
  - Vireo needs the Workshop's **VEIL SOUNDER** (`sounder` in workshop.js, one tier, 300 Wayshards).
  - The prompt reads VEIL FOG · NEEDS A VEIL SOUNDER. On the first approach WREN says `vireo-fog-1` and `vireo-fog-2`. Ilsa says `hub-sounder` when it's bought (hub.js).
  - The objective while the nav is on a gated world is built from the table: `<PART> FOR <WORLD> · ◆ n / 300 · FIGHT RAIDERS FOR WAYSHARDS`.
- **The surface** (`SURFACES.vireo` in terrain.js):
  - Flat-topped mesas (tops about 20–34 m) with sheer cliffs, over chasms about 40 m deep.
  - A mesa mask is raised round the pad and the vault so both sit on rock. About 56% of the map is rock.
  - Two causeways are the land bridges: pad → vault (about 640 m, a 34 s drive for the bot at 60–70 km/h), and pad → the far south-east mesas, for 7b's armory.
  - `lava` (2) is the top of the **veil**, a fog sea. `makeVeil` in surface.js draws a swirling translucent sheet over a darker one 12 m down.
  - The veil is not a floor: `floorY()` is -Infinity for `hazard: 'veil'`, so wheels fall to the chasm bed.
- **The haul-back** (`veilStep`):
  - Below `lava - 1.5`, the fog slows the fall, the view goes violet with IN THE VEIL · HAULING BACK, and after 1 s WREN pulls the rover back. It costs 12 hull.
  - The rover lands on a safe point from about 1.2 s earlier. Safe points are sampled every 0.4 s, and only when nothing within 8 m is below the veil.
  - The camera stays at least 4 m above the veil, so you watch the rover sink.
- **Light gravity:** `def.gravity` 8 (the default is 14). `def.gripK` 1.45 pads the tyre limit back up, because grip scales with load.
  - Off a cliff, the bot hung about 3 s before reaching the veil. On the pad → vault bridge route it stayed grounded throughout.
- **Floating rock** (`makeIslands`): 70 instanced islands with flat tops, pointed undersides and three glowing violet crystals each. They bob and turn slowly. Scenery only: no collision, no shadows.
- **Look:** violet sky and fog, `weather: 'motes'` (slow drifting violet specks), violet beacon and glyph.
- **Lines** (subtitles, not voiced): landing, the vault direction, the first long hang, the first land bridge, the vault ("its door is a curtain of the veil, and it pushes back").
- **At the vault:** within 45 m the objective becomes `scouted` (Vault found · the way through the veil is the next build step).
- **Not yet:** the Hollowed (creatures), Phase Blink and the veil gates (7b), the Hollowed Matriarch and the Veil Lens (7c), and FATE's voiced lines.
- **Tests:** a test script drives the pad → vault bridge with a path-following bot, then drives off a cliff to check the haul-back. Note: tests must wait about 9.5 s after Enter for the intro to finish.

### How 6c works (Sentinel Prime)
- **The fight** (`src/sentinel.js`, same interface as guardian.js):
  - At the maze centre (within 24 m) with the trim, the prompt is ENTER THE VAULT. main.js shows THE VAULT WAKES, then `wakeGuardian`.
  - It rises from the vault and hovers `HOVER` above it, at `SCALE` 1.35. Four ice shields orbit at `SHIELD_R` and take every shot.
  - The cycle: **guard** (ice spikes under the rover: a ring for 1.1 s, then a burst for 16 damage and a launch) → **charge** (the band we are in glows for 1.5 s: inner r 11–23.5 or outer r 23.5–35.5) → **sweep** (a frost blade turns one full turn over that band; 18 damage and a fling along the sweep) → **expose** (the shields fly out, the spindle parts, the core takes hits) → guard.
  - Stages by core HP (60 / 40 / 20), from `STAGE`. Stage 2 freezes the arena floor: `icy` is read by the rover tyres as ice inside `arenaR`. Stage 3 sweeps with two blades and throws spikes in threes.
- **The arena:** `def.arenaR` 36, inside the maze's inner ring. The arena wall reuses the Titan's curtain, but per world: Thalor's is dim cyan (`curtainK`), because a bright cyan wall bloomed the whole view white. The maze fog and the vault beacon are off during the fight.
- **Per-world text and colours:** `GUARD` in surface.js (Kessa and Thalor) holds the guardian name and short name, the relic, WREN's wake / awake / wall / dead lines, the objective, the HP for the HUD bar, the wall colour and the relic colours. `makeEmberCore(colors)` draws either relic.
- **After the kill:** 120 Wayshards, TAKE THE RIME COMPASS, then `relicSecured` shows memory 2 **TRUTH** (main.js `MEMORIES`): the keys hold the lines open, taking them starves the lines, and the mind that carries them home has to stay. WREN: "I think they meant me to finish it."
- **Homeward:** `G.homeward` now also covers relic 2 (until briefing `r2`) and relic 3 (`r3`), so the objective sends you to Lantern for Ilsa after each relic.
- **Owner fixes (2026-11-21):**
  - "Creatures on Thalor walk below the ice": fauna gets a ground that stops at the sea ice (`walkGround` in surface.js `build`). Their debris uses the same ground.
  - "The camera shouldn't go behind the ice walls": in any guardian fight (Kessa's too) the chase-camera boom is shortened until the camera is within `arenaR - 0.5` of the centre. The camera rises up to 3.5 m and its look point moves up to 9 m ahead along the view (`S.camKeep`), so a short boom looks over the rover at the fight.
- **After the fight** (owner, 2026-11-21: "the ice walls should fall/sink so you don't have to drive out of it", and the long post-fight text should be "voice acted and played while driving back to the wayfarer", on Kessa too):
  - **The maze sinks:** when Sentinel Prime dies, `S.sinking` runs `setMazeSink` over 5.5 s. The InstancedMesh goes down 14 m and hides, the wall colliders (`maze.wallRecs`) switch off past 55%, and there's a rumble, frost puffs and WREN ("The maze went down with its keeper"). Landing again after the relic, the walls are already down.
  - **Memories are voiced, not a card:**
    - `relicSecured` (main.js) no longer opens an event card.
    - It shows a short banner (#memory: RELIC n OF 3 · name / WREN MEMORY n · TITLE) 3.8 s later, after the NEW OBJECTIVE flash, for 7 s.
    - It queues the memory as voiced lines (`MEMORIES[n].lines`): PURPOSE = `mem1-1..5`, TRUTH = `mem2-1..7` in story.js.
  - **The Warden voices** are new speakers `warden` (Katherine J7gii3pWdApH2b9t8Q3G) and `warden2` (Vaughn n0VJsPm60ki3xLLyCLFE). They play through the radio filter, like an old recording.
  - FATE (memory 3) is voiced since 7c (mem3-1..7).
- **Tests:** a fight bot circles at r 24, and the test lands core hits while `open > 0.6`. Kessa's Titan passed the same flow after the shared-table change.

### Rover sound (owner, 2026-11-21: "create a distinct sound for the rover. Right now it borrows the same sound as the space ship")
- **The loops:** two ElevenLabs loops (`eleven_text_to_sound_v3`), chosen by measurement, without listening. The test was steady loudness (spread under 1.3 dB) and the spectrum.
  - **Motor:** take A, with a strong 113 Hz tone and the most whine.
  - **Ground:** take B, with the most crunch (15% of its energy at 800–3200 Hz).
- **Seamless:** each is an 8 s loop with a 1 s equal-power crossfade into the audio just before the loop start. The seam jump is smaller than a normal sample step.
  - They're 16-bit mono WAV at 22 kHz, because MP3 padding can click at a loop point.
  - `public/sfx/rover-motor.wav` and `rover-ground.wav`, 353 KB each. The raw takes are in `assets-src/sfx-raw/`.
- **`updateRover`** in audio.js:
  - Motor pitch is 0.72 + speed/25 × 0.5 + throttle × 0.12, plus 0.22 on nitro.
  - Motor gain is 0.16 at idle, up to about 0.64 on nitro.
  - Ground gain follows speed × the share of wheels touching the ground, × 0.22 on ice (spinning wheels on ice: the motor revs, there's little crunch).
- **The ship's synth** is silent on surfaces once the loops load (it covers until then). `stopRover` runs everywhere else.
- **Tests:** `__relic.roverDebug()` reads the live levels. `rover.iceWheels` counts wheels on ice each physics step.

### Rover handling, nitro and creature numbers (owner, 2026-11-21)
Owner's notes: "The ice is slippery enough, but we need to work on the way the rover handles. It is very underpowered, but that's ok. We can add a nitro boost with a cooldown timer... While driving on ice, if the rear wheels did the work, it would spin out and do cookies like a real car on ice." The shardbacks are "just right in damage and health, but there needs to be more of them and more creatures overall on both planets." The maze is "an obstacle to drive through"; keep calling it a maze.
- **Nitro** (`NITRO` in surface.js): boost (Shift / pad B, the same input as flight boost) fires it when charged.
  - It burns for 2.5 s, then the 8 s cooldown starts.
  - It's a thrust of 14 on the chassis (`force` along `fwd`, fading toward 1.8 × top speed), plus ×1.5 engine. Measured on open ground: 7 → 31 m/s in under 2 s (that was with an earlier thrust of 17).
  - There are twin exhaust flames, +8° FOV, `sfx.nitro`, and a NITRO bar above the lance bar (READY / BURNING / CHARGING). The controls hint mentions it.
- **Ice handling:**
  - On ice the engine drives the rear wheels only (`share`).
  - Ice limits the forward and side grip separately: rear forward `ICE_DRIVE` 0.4, rear side `ICE_GRIP` 0.1 (and ×0.4 at full throttle: wheelspin), front `ICE_FRONT` 0.14.
  - Power oversteer: with both rear wheels on ice, throttle plus steering adds yaw torque (`ICE_SPIN` 6) up to `ICE_SPIN_MAX` 2.8 rad/s.
  - Measured: full throttle and full lock on ice turns the body 422° in 4 s with 54° slip (cookies). Snow and Kessa ground are unchanged (192°, 5° slip).
- **Creature counts:** `N_SKITTER` 34 (skitters / crawlers, pad herd 10). Kessa `N_WILD_PACKS` 10 (55 hounds built, ~50 placed). `THALOR_PACKS` gives 29 shardbacks.

### Invert Y per mode (owner, 2026-11-21)
- Settings has three toggles: INVERT Y · SPACE FLIGHT (`settings.invertFlight`, input.js `input.pitch`), RAIDER FIGHTS (`invertFight`, input.js `input.moveY` and the mouse in assault.js) and ROVER TURRET (`invertRover`, the surface camera and aim in surface.js). An old saved single `invertY` carries over to all three on load. The fight's base sense is still the opposite of flight's (owner's call 2026-11-18); each toggle flips its own mode from there.

### How 6b works (Thalor, after the gate)
- **The flow:**
  1. Land, and drive for the vault beacon.
  2. At the maze (`maze.outer`, 82 m from the vault) a whiteout shoves the rover back, the same way Kessa's heat wall does. The HUD shows WHITEOUT · SENSORS BLIND, and the objective changes to `trim`.
  3. The **Rime Spire** (`def.spire`, across the frozen sea, ~860 m from the vault) has the Compass Trim crate. Two shardbacks guard it.
  4. COLLECT COMPASS TRIM sets `upgrades.compassTrim` (saved), shows the event card with a memory fragment, and lights the lanes. The objective becomes `maze`, and the compass shows MAZE ENTRY.
  5. Follow the lanes to the centre (within 18 m of the vault). The objective becomes `scouted`. The guardian is 6c.
- **The maze** (`def.maze` in terrain.js; built in surface.js `build`):
  - Three rings of ice shards at 72, 56 and 40 m. Each ring has one gap (`gaps`), and each corridor has a radial wall (`blocks`), so there is exactly one way through, the long way round twice.
  - The shards are one InstancedMesh, with `rocks.list` circle colliders tagged `wall`. They are solid to the rover. They're not shootable: bolts pass through.
  - The lanes are an InstancedMesh of small cyan posts along the solution path (`maze.path`). A pooled lane light follows the nearest post.
  - Thalor's vault plateau was widened to 86 m (`plateau`) so the maze is flat. Boulders are kept out of the maze and the spire.
  - Fog thickens toward the maze: ×10 without the trim (a whiteout), ×2.2 with it.
- **Creatures** (fauna.js, `def.fauna`: `'kessa'` or `'thalor'`):
  - `KIND` entries now carry their own hit, bar, shard and anim settings, and `pred` replaces the old "is it a hound" checks.
  - **Rime crawlers** (`makeCrawler`: a skitter body with a crystal crest) are harmless herds, with one herd by the pad. 2 hp, worth 1 Wayshard.
  - **Shardbacks** (`makeShardback`, 3.2 m, ice plates, a crystal ram crest) live in packs from `THALOR_PACKS`: 14 in total, 2 of them at the spire.
    - Their states run roam, then stalk (they face you and shiver for 1.3 s: the tell), then charge (23 m/s, barely homing), then stun (they skid and their glow flickers for 1.8 s: shoot them then).
    - A hit does 11 damage and pushes the rover through `ctx.push`, which slides it on ice. 9 hp, worth 7 Wayshards.
    - They can walk on the sea ice.
  - Icy creatures shatter (`iceBurst` in gibs.js): shards and frost, with no fire or scorch.
- **Tests:** `surface.debug` exposes `S`, `T` (with `T.maze`, `T.spire`, `T.fauna`) and `rover`. To press accept from a test, set `window.__bot = (i) => i.pressed.add('accept')` (it runs after the input poll).

### How 6a works (Thalor: the gate and the surface)
- **The gate:** `stormBlocks(p)` in main.js blocks landing on Thalor until `G.upgrades.rime` is set. That's the Workshop's RIME SHIELDING: one tier, 300 Wayshards.
  - The landing prompt reads RING STORM · NEEDS RIME SHIELDING. Accepting it has WREN give the price and what we hold.
  - On the first approach WREN says `thalor-storm-1` and `thalor-storm-2`: the Scrap Crown carry Wayshards. Ilsa says `hub-rime` when the shielding is bought.
  - While the nav is on Thalor without the shielding, the objective reads RIME SHIELDING FOR THALOR · ◆ n / 300 · FIGHT RAIDERS FOR WAYSHARDS.
- **The surface** (`SURFACES.thalor` in terrain.js):
  - Terraced shelves in 8 m steps, with risers no steeper than about 45°, plus wind ridges and sastrugi bumps.
  - The `lava` level (0) is the frozen sea, drawn by `makeIce` in surface.js (canvas cracks, low roughness). It's solid, with no crust to sink into.
  - Wheels on the ice get `ICE_GRIP` of their normal grip, and WREN warns once.
  - The sky shader draws the rings (`rings` uniform), and `weather: 'snow'` turns the ember particles into falling snow.
  - Each planet's profile sets its own `hemi` light, `rock` colour and `accent` (beacon and glyph colour).
- **Kessa-only systems** sit behind flags in Kessa's profile: `vents`, `titan` and `fauna`.
  - On a world without them, `noTitan()` and `noFauna()` stand in, so the update code runs unchanged.
  - `hazard: 'lava'` gates the lava burn and the lava glow.
- **On Thalor so far:** land and drive to the vault beacon. Within 45 m the objective becomes `scouted` ("Vault found · the way in is the next build step"). Lift off from the pad as usual.
- **Air clock:** it moves to the top-right corner on surfaces and in fights, because it covered the rover compass.

1. (Step 5 questions still open:) Suggested path: take the Ember Core on Kessa, lift off and hear the line die. WREN sets the nav to LANTERN. Cruise home (cruise drops out ~4.4 km from Lantern), fly to the bay mouth, and DOCK AT LANTERN. In the hub: hear Ilsa's briefing, buy something in the WORKSHOP, buy SCRUBBER PARTS, then LAUNCH. Quit in a few places (on Kessa, docked, in flight) and CONTINUE each time. Ask:
   - Does CONTINUE now bring you back where you left off? (Owner bug 2026-11-20: landing on Kessa, quitting and continuing restarted the tutorial. Fixed, see below.)
   - Does docking feel right? WREN flies you in over 6–10 s. Is the hub view good?
   - Are the upgrade prices and effects right (`src/workshop.js`)? Is the Wayshard income right? It comes from fights, plus 4 per hound, 1 per skitter and 120 for the Titan.
   - **Air clock:** 14 days at 5 minutes of play per day (about 70 minutes). It ticks only in play, not in menus or while docked. Scrubber crates add 2 days each and cost 50, 75, 100… Wayshards. **At zero it is NOT a game over**: Ilsa says the outer ring is sealed and play goes on. Ask the owner whether zero should fail the run or feed the ending (step 9).
   - How do the 23 new voice lines (Ilsa and WREN) sound?

### How step 5 works (Lantern hub, owner request 2026-11-20: "Proceed with Lantern Station. Let's see what you come up with.")
- **The save fix:** the tutorial's LAND lesson only finished while in flight. Landing switches to the entry state first, so the lesson never finished, and quitting on Kessa restarted the tutorial. `startEntry` now calls `tutorial.complete()`.
- **What the save holds:** it records where we are (`G.where`: `space`, `hub` or `surface`, plus `surfaceId`/`surfaceOut`). CONTINUE puts you back on that landing pad, in the hub, or at the ship's pose.
- **Mid-tutorial saves:** from the radio call on, a save keeps the lesson (`tutorial.checkpoint` / `resume(k)`).
- **When it saves:** `autosave(loud)` in main.js.
  - Loud saves show "◆ PROGRESS SAVED" bottom right. They happen on events: landing, the Forgeplate, a relic, a fight won, lift-off, docking and purchases.
  - Quiet saves happen every 10 s in flight and every 15 s on a surface.
- **Nav:** after the tutorial, LANTERN is a fourth nav target (Tab/LB cycles the three worlds and Lantern).
  - The HUD puts a gold "LANTERN DOCK" diamond on the bay mouth. The scanner and the NAV screen show it too.
  - After relic 1 the nav switches to Lantern by itself (line `dock-home`).
- **Standing objective** (`updateObjective` in main.js, owner report 2026-11-20: "could not find the Lantern Station... no direction or guidance"). After the tutorial, a gold line at the top of the canopy always says what is next. Until the dark briefing at the dock it reads RETURN TO LANTERN, or SET NAV TO LANTERN plus the key if the nav is elsewhere. The LANTERN DOCK marker shows the whole way home, whatever the nav target. Then it reads RECOVER THE <relic> · <world>, or NEXT RELIC · ... · SET NAV. WREN nudges every 2 min on the way home when more than 20 km out. The nav switches to Lantern the moment the line dies, not after the dialogue, which a quit could cut short.
- **Cruise** drops out in Lantern's traffic zone once the tutorial is done (1.8 km plus the usual 2.6 km margin).
- **Docking:**
  - The DOCK AT LANTERN prompt appears within 1.5 km of the bay mouth, when you're in front of it (`station.local(...).z < BAY_MOUTH_Z`).
  - The first time, WREN explains docking (`dock-approach`, inside 4.5 km).
  - Accepting enters state `docking`: WREN flies a bezier from the ship to the bay axis, then down the bay nose first (6–10 s, eased). The clamps thunk (`sfx.clamp`), the screen fades, and `openHub` runs.
  - Behind the fade the ship is put in the dock pose facing out (the cradle turns it).
- **The hub view** (`src/hub.js`, #hub in index.html): the camera sits behind the Wayfarer's left quarter in the bay, looking out of the mouth at space (`camOffsets` in hub.js).
- **The hub panel:**
  - A status line: Wayshards, hull, WAYLINE LIVE or RESERVE AIR, and relics.
  - BRIEFING · ILSA (replays the latest briefing), WORKSHOP and LAUNCH.
  - A radio box showing the line being spoken.
- **Docked:** docking fully repairs hull, shield and boost. Pause works in the hub. The canopy HUD canvas is hidden while docked.
- **Briefings** (`BRIEFINGS` in story.js): each plays once when it applies, queued in order:
  - `first`: no relics yet.
  - `dark`: the line is dead; Ilsa gives the 14-day count.
  - `r2`: two relics.
  - `r3`: three relics; it points at the Final Gate, which is step 9.
  - Otherwise a short welcome-back line plays.
- **Workshop** (`src/workshop.js`): the `UPGRADES` table, 2 tiers each. Tiers are stored in `G.upgrades`, alongside `forgeplate` and `turretTrained`.
  - Wayfarer:
    - Ablative Plating: fight damage ×0.8 / ×0.65.
    - Shield Capacitor: regen 9 → 13 → 18 per second, regen delay 4 → 3 → 2.2 s.
    - Twin Feed Repeater: fire interval 0.13 → 0.108 → 0.093 s.
    - Boost Cell: boost lasts 4.5 → 6.5 → 9 s.
  - Rover:
    - Armour: damage ×0.8 / ×0.65, applied to any hull loss each frame.
    - Autocannon Bore: bolt damage ×1.35 / ×1.7.
    - Lance Heat Sink: heat ×0.72 / ×0.5.
  - Each system reads its upgrades through `eff(G.upgrades, id, key)`. The fight gets `mods` when it starts; the ship gets `boostSecs` and `boostRecharge` (`applyUpgrades`); the surface reads its own.
  - Scrubber parts appear in the Workshop once Lantern is dark.
- **Air clock** (`updateAir` in main.js, #airclock):
  - It sits top centre once the line is dead, saved as `G.air`.
  - At 3 days or less it turns red and pulses, and Ilsa says `air-low`.
  - At 0 it reads "OUTER RING SEALED", and Ilsa says `air-out`.
- **Station:** the bay has wall ribs, roof beams, cargo, floor stripes and a lit pad ring. They're merged with `bakeStatic`, have no collision, and stay off the flight lane. The bay lamp turns emergency red when the line is dead.
- **Tests:** `window.__relic` also has `hub, startDocking, openHub, startEntry, toTitle, launchFromHub, autosave`. Headless captures of the hub sometimes showed stale canopy-HUD pixels. Hiding the HUD canvas while docked settles that either way.

### How the opening works (4d, owner request 2026-11-19)
- **Title** (`index.html` #title, `main.js` `titleMenu`): a live 3D scene: `titleRig` holds the Wayfarer (`player.glb`) with the rover slung under it, off Lantern Station; `TITLE` sets the camera; post mode `title` has no cockpit. Menu: PLAY (no save) or CONTINUE + NEW GAME (save exists; NEW GAME asks to confirm, CANCEL first), SETTINGS (its own panel, also reachable from pause), CONTROLS.
- **Save** (`src/progress.js`, localStorage `wayline-progress-v1`): see "How step 5 works" for what it holds and when it saves.
- **Intro** (#intro): three lines on black on the wall clock, any key skips, then the cockpit in Lantern's dock bay.
- **Lantern Station** (`src/station.js`): procedural: spindle, habitat ring, dock bay (below the ring plane, opens toward -Z, clamps), the lantern crystal on top and **Lantern's Wayline**: an additive beam to `HEART` (`data.js`) that widens with distance so it stays visible as a thread, with cargo pulses flowing home and 8 relay rings. Ship-vs-station collision (spindle, ring, bay slabs). `setLineAlive(false)` fades it (after relic 1). The station's lamps are `VLight`s served by a 3-light pool in the space scene.
- **Story** (`src/story.js`): `LINES` is the whole voiced script (34 lines, id -> [speaker, text]); `public/vo/<id>.mp3` is each take, all normalised to -18 LUFS (ffmpeg gain + limiter; raw takes ranged -33 to -13). The radio chain (drive 1.4, gain 0.62) was measured offline to land at WREN's level; the first version ran radio ~8 dB hot and clipped (owner report 2026-11-20). `createStory` queues lines, plays the voice (radio speakers through a band-pass + drive + hiss in `audio.js playVoice`), times subtitles to the take, waits up to 2 s for a take still loading, ducks the engine, and runs on the wall clock (holds in menus). `say(text)` still works for unscripted WREN lines (text only, dropped if stale).
- **Tutorial** (`createTutorial`): one lesson at a time, each waits for the action (latched, so doing it early counts) and for WREN to finish: throttle out of the bay -> steer through a ring -> roll a full turn -> "that's Lantern's Wayline" (HUD tags the line) -> boost through a ring -> Ilsa's radio call (the Quiet; the three vaults; "Kessa's closest") -> nav target Kessa -> face it -> cruise -> on the trip: cruise tip, **Orrick's broadcast**, then RUST scouts drop us out of cruise and WREN teaches raider encounters (why cruise dropped, the threat tag, engage or steer wide; owner asked 2026-11-20) and answers how it ended (won / slipped past) -> cruise again (Wardens lore) -> "That's Kessa" -> landing ends it. HUD shows the task with its key (pad or keyboard). Pause has SKIP TUTORIAL. `tutorial.jump(k)` is a test hook.
- **Distances** (`data.js`): Lantern at the origin; Kessa, Thalor, Vireo ~110,000 u from it and ~190,000 u apart (cruise 3,400 u/s: ~35 s from Lantern, ~55 s world to world). Squadrons sit on the routes (level 1 out of Lantern, 2 between worlds, 3 on each approach). Camera far plane 420,000, near 1.
- **Lore during travel:** one beat per cruise trip, 7 s in, never over other talk (`LORE` in story.js: relays, Orrick's taunt after a relic, Ilsa's "only light they knew" once Lantern is dark, the Runners, the Core humming, the Heart).
- **After relic 1:** back in orbit, Lantern's line fades out and Ilsa + WREN call it (lines `r1-dark-*`). The air clock starts then (step 5).


### How 4c works
- **Turret** (`surface.js`): `input.gun` = RB / left mouse / E (RT drives, Space is the handbrake). The aim ray goes through the crosshair at NDC y = `AIM_NDC_Y` (above centre so the rover never covers it). Bolts are projectiles (240 m/s) tested against the Titan's spheres, then the ground. Soft aim assist onto an open core (stronger on pad).
- **Fight camera:** in the fight, camera yaw holds its world direction while the rover turns, the view lifts (`S.aimLift`) and can look further up.
- **Titan** (`src/guardian.js`, procedural parts): rises from the vault shaft; loop idle → barrage (mortar shells with ground rings) → slam if you are within 15–20 m (shockwave ring hurts grounded rovers) → vent (chest plates open: the only time the core takes damage) → idle. Stage 2 shells leave lava pools; stage 3 the vent-ring geysers wake. A heat curtain at r 64 holds you in. Hull 0 in the fight respawns you at the arena edge with 70 hull; the Titan keeps its damage.
- **After the kill:** the Ember Core rises; TAKE THE EMBER CORE → `hooks.relic` → `relicSecured` in `main.js` sets `G.relics.kessa` and shows WREN memory by relic count (`MEMORIES`: Purpose written; Truth and Fate are placeholders). Objective becomes "Return to the Wayfarer". Landing on Kessa again after the relic skips the vault.
- The vault plateau was widened (flat to r 62) to make room for the arena; rocks are kept out to r 72.
- Test: `node tools/test/cdp.mjs tools/test/titan-bot.example.mjs` (circling bot that shoots during vents; set `S` at the top first).
- An open-chest armour hit whose line carries on into the core within 7 m counts as a core hit (the torso hit sphere encloses the core; needed after the turret was lowered).

### Kessa wildlife, rocks and roads (owner request 2026-11-19)
- **Roads:** `makeRocks` skips anything within 7 m of a causeway or the canyon ridge (`onRoad`).
- **Rocks:** big boulders (about 260) carry `idx/hp/max`; bolts test them (`rockHit`) and chip them (`hitRock`: shrink, then burst and drop collision at 0 hp, hp ≈ 2.2 × radius). Broken rocks stay broken until reload.
- **Creatures** (`src/fauna.js`, procedural): cinder skitters (harmless beetles, flee within 20 m, 1 hp) and magma hounds (roam → stalk 1.4 s → chase 14.5 m/s, bite 6 hull every 1.5 s, 5 hp; rammed above 9 m/s for 2 dmg; skitters die to a ram). Hidden while the Titan fight runs.
  - **Placement (owner, 2026-11-19):** hounds never spawn near the start. They live in packs of 2–3 on the causeway road (`PACKS`: 150/260/370/470 m along it, nearest ~195 m from the pad), leash 16 m, give up a chase 110 m from home, and stay dead until the next landing. A herd of 9 skitters lives in a "meadow" 40–60 m from the pad (ahead-left of the start view, away from the ship and both roads) and respawns there; the other 11 skitters roam 75–150 m around the rover.
  - **Target practice:** on a first landing the objective is "Target practice · shoot cinder skitters by the pad n/5" (compass ◆ SKITTERS, gun hint). Five turret kills → `upgrades.turretTrained`, victory sting, objective returns to vault/cross. Driving 220 m from the pad skips it (also sets the flag).
  - Soft aim pull onto the nearest creature within 0.06 rad (pad) / 0.025 (mouse), 4–140 m.
- Bolts test Titan → creatures/rocks (nearest) → ground; the aim ray does the same so bolts converge on what is under the crosshair. Crosshair hit marker covers creatures and rocks (`S.hitMark`).
- **Creature health bars (owner, 2026-11-19):** `drawHud` projects a bar over every wounded, visible creature within 140 m (none at full health). It scales with distance, fades out past 110 m, and is amber above half health and red below.
- **Hull mends** 2.5/s after 6 s without damage, never in the Titan fight.
- **Deaths (owner request 2026-11-19, "they just shrink"):** `src/gibs.js` bursts the body into its own meshes (biggest 14 for a hound, 7 for a skitter), which tumble, bounce on the terrain, trail fire and smoke, then sink after about 4 s. Each death adds a fireball, sparks, a smoke ball (its own normally blended `makeSmoke` points), a short pooled point-light flash, a fire that burns where the body was, and a scorch decal that follows the terrain and fades over 14 s.
- **Heat lance (owner, 2026-11-19):** the first special weapon. Owner wants a selectable special eventually, so `SPECIALS` in `surface.js` is a table and `S.special` picks one. Hold right mouse / Q / LB (`input.special`). It's a beam from the turret to the aim point (75 m reach) that burns titan core, creatures and rocks at 3 → 9 dps, ramping over 1 s on the same target. Heat fills in 3.2 s; on overheat it locks until heat drops to 0.3. The turret cannot fire bolts while the lance is on. HUD heat bar sits above the hull bar. `lanceHum` in `audio.js` is the looping sound and goes silent by itself if updates stop (pause). `onBolt(hit, ctx, n, quiet)` and `fauna.damage(c, n, quiet)` take a damage amount.
- **More hounds (owner, 2026-11-19):** `FORGE_PACKS` puts 3 + 2 hounds on the Forge Gate apron. Hounds may walk within `forge.r + 8` of the gate but still not up the canyon. `N_WILD_PACKS` 5 packs of 2–3 sit at random dry spots (over 170 m from the pad, 130 m from the vault, clear of the canyon and of each other). 28 homed hounds in total.
- **Canyon ridge hounds (owner, 2026-11-19: "none on that narrow causeway"):** `RIDGE_PACKS` puts 2/3/2/3 hounds on the Magma Canyon ridge road at 80/205/338/462 m, between the geysers. Hounds may walk the ridge (`d < half - 0.8`) but not the trenches or walls. Erupting vents now scald creatures too (3 damage, 1.2 s apart), so a hound chasing you through a vent can die there. 38 homed hounds in total. Owner on the rest (2026-11-19): leave Titan difficulty as is, turret aim is good, sounds OK for now.
- **Plate objective (owner, 2026-11-19):** the "get the Forgeplate" objective no longer fires 170 m out. The player drives into the heat wall (30–56 m from the vault), gets pushed back and burned, and only then gets the objective and WREN's line about the forge.
- **Forge Gate "black wall" (owner, 2026-11-19):** `forgegate.glb` had 6 zero-length normals; real GPUs normalise them to NaN and bloom smeared the NaN pixels into a screen-filling black block as the gate came into view (headless software rendering hid it). `models.js` `fixNormals` now gives every zero normal its face normal on load, and `post.js` runs a sanitize pass before bloom that zeroes any NaN or infinite pixel.
- **Surface particles were never stepped before this** (`T.fx.update` was missing), so rock bursts, muzzle flash, geyser spray and the Titan's shells and slams had never shown. They show now, scaled by `FX_GAIN` 0.4 in `surface.js` because full strength turned into white blobs; `raw: true` on an emit skips the scaling (gibs use it). Owner has not seen any of these yet.
- Dev-only: `window.__relic.camera` and `surface.debug.mesh` were exposed for close-up test shots.

### Cockpit remodel and post chain (owner request 2026-11-19, awaiting owner look)
- `src/cockpit.js` is now built from PBR materials with procedural maps from `src/cockpit-art.js`: panel seams, rivets, wear and grime turned into albedo, roughness and normal maps, all generated on canvases.
- The cockpit has:
  - a glareshield with an amber lip and a warm light strip, plus a HUD projector and vents
  - recessed screen bezels with screws, soft keys and glass
  - side consoles with backlit keys and LEDs, guarded toggles, knobs, and a throttle quadrant
  - two live gauges (CELL = boost energy, DRIVE = speed)
  - outer consoles with breakers, a vent, a stencil and a grab bar
  - riveted canopy struts with a recessed light channel
  - canopy glass whose smudges catch the sun
- Lighting: the sun casts shadows, plus RoomEnvironment reflections at 0.26 and a RectAreaLight under the hood. `cockpit.debugSun` (test hook) overrides the sun direction.
- `src/post.js` owns the frame: world → cockpit → GTAO (cockpit only, glass hidden) → bloom → lens pass (grade, vignette, chromatic aberration, grain) → output.
  - The composer target has 4× MSAA.
  - Grade values per phase live in `LOOK`. There is still no tone curve, so lava brightness is unchanged.
  - Boost and cruise push chromatic aberration and vignette up a little.
  - `post.watch` turns AO off after 3 s below 40 fps. `?hq` in the URL pins full quality for headless captures.

### Performance pass (owner, 2026-11-19: "lags pretty bad" on an older laptop)
- **Measured before:** flight 768 draw calls (cockpit had 253 meshes, drawn for colour, shadow and GTAO); Kessa about 1,000 calls, 2,800 shadow casters (each hound was 75 meshes), 8 point lights in every lit shader.
- **Merging:** `src/bake.js` `bakeStatic(root, anchors, keep)` merges every mesh that never moves into one mesh per material under its nearest moving anchor. Cockpit 253 → 63 meshes (anchors: throttle, needles; glass kept). Creatures merge per moving part (legs, torso, head, jaw, glow). The original pieces are kept as `c.gibParts` so deaths still throw separate parts.
- **Creature LOD:** hidden past 200 m (`DRAW_R`), cast shadows only inside 70 m (`SHADOW_R`).
- **Light pool:** `src/lightpool.js`. Every surface point light is now a `VLight` (data only). `createLightPool(root, 3)` owns 3 real PointLights and gives them to the strongest, nearest virtual lights each frame. New surface point lights must be `VLight`s.
- **After:** flight 103 calls; Kessa pad 461 calls, 6 lights.
- **Graphics quality:** `QUALITY` in `main.js`.
  - HIGH: render scale 1, MSAA 4, cockpit AO, full bloom, 2048 shadows.
  - MEDIUM: 0.85, MSAA 2, no AO, half-size bloom, 1024 shadows.
  - LOW: 0.7, no MSAA, otherwise as MEDIUM.
  - `settings.quality` is auto, high, medium or low; GRAPHICS appears in the title and pause menus.
  - Auto starts HIGH (MEDIUM on an integrated GPU, judged from the WebGL renderer string) and steps down, never up, after about 2.5 s averaging over 22 ms a frame.
  - `?hq` pins HIGH (`post.pinned`). The old one-shot `post.watch` AO cut is gone.
- **Owner laptop, round 1:** Auto settled on MEDIUM and still lagged; LOW by hand was "playable, a little sluggish". Round 2 changes:
  - **Terrain:** the mesh is now an 8×8 grid of chunks in `terrain.js`. They share the vertex buffers (so `heightAt` still matches what's drawn exactly), and each has its own index and bounds, so the camera and shadow box skip unseen chunks.
  - **Boulders:** split into a 4×4 grid of InstancedMeshes; each rock keeps `r.inst` and `r.idx`.
  - **Result:** Kessa pad went from 589k to 261k triangles and from 461 to 363 calls.
  - **Low** is now render scale 0.6 with bloom at 0.35 size.
  - **Auto** now steps down when frames average over 19 ms (1/52 s) for 2 s; it used to wait for 22 ms over 2.5 s.

## Owner decisions to respect (also in GAMEPLAN §1)

- The brief (`\\LAPTOP-ILH3Q3AS\RussOldPC\OpenGames\The Last Wayline\gameplan.md`) is a loose guide; build in steps; each step ends playable and the owner tests it.
- Planets in any order; WREN memories by relic count; Lantern goes dark after the first relic.
- Art sits between stylized and realistic. Keep the current raider model.
- Dialog must serve the mission goal at that moment.
- Generate assets as needed without asking; report spend; stop when credits run low. **Don't commit until the owner asks.**
- Phase II stick/mouse vertical is deliberately the opposite of Phase I.
- Lava: the owner prefers it bright. The current value is bright orange; earlier values went white up close.

## How to run and test

- Dev server: `npm run dev` → http://127.0.0.1:5173/ . Build: `npm run build`.
- Dev-only hooks (`import.meta.env.DEV`): `window.__relic` = `{ G, ship, assault, startAssault, surface, enterSurface, step, draw, input }`. `window.__bot = (input, G) => {...}` overrides input each frame (for test pilots).
- Headless tests: `node tools/test/cdp.mjs <script.mjs>` drives headless Chrome over DevTools (no Puppeteer). A script exports `default async ({ ev, shot, sleep, key, send })`. Examples in `tools/test/*.example.mjs` (they write screenshots to a hard-coded scratch path; change `S` at the top before use). Step the game faster than real time with `R.step(1/60)` loops inside `ev(...)`.
- Model check: `/tools/modelview.html?m=<name>` renders a GLB top and side views with axes.
- Generated GLBs: Meshy output faces **−X**; `src/models.js` turns each by `yaw: -Math.PI / 2`. Shrink textures with `node tools/glb-texture.mjs <in.glb> <out.glb> 1024 4` (ffmpeg; raw files in `assets-src/models-raw/`).

## Code map

| File | What |
|---|---|
| `src/main.js` | Game states (title, flight, assault, surface, pause, events), wiring, render loop |
| `src/ship.js`, `cockpit.js`, `hud.js`, `world.js` | Phase I flight model, cockpit screens, canopy HUD, space scene |
| `src/fighters.js`, `data.js` | Squadrons with threat levels (`SQUAD_ANCHORS`, `THREAT`), planet data |
| `src/assault.js` | Phase II: waves by threat level, enemies, Warbreaker, dodge, particles (`makeParticles` is exported) |
| `src/terrain.js` | Surface heightfields (`SURFACES.kessa`, `.thalor`, `.vireo`), canyon carve, graded causeways, Warden ramps (`RAMP`), `pathInfo`/`pathPoint` |
| `src/surface.js` | Phase III: rover physics (`R` tuning, `tyreGround`, progressive suspension), lava, ice and veil, camera, geysers, Forge Gate, vent field, Rime Spire and maze, Veil Shrine, veil wall, Phase Blink, launch ramps, missions per world, HUD (`panel()` for fitted banners) |
| `src/guardian.js`, `sentinel.js`, `matriarch.js` | The three vault guardians (Foundry Titan, Sentinel Prime, Hollowed Matriarch), all with one interface: wake / reset / update / hitTest / onBolt |
| `src/fauna.js`, `gibs.js` | Creatures per world (skitters and hounds; crawlers and shardbacks; drifters and the Hollowed) and their deaths (fire, ice, veil) |
| `src/models.js` | GLB loading and normalising (by length or height), `cloneModel`, `onModel` |
| `src/input.js`, `audio.js`, `ui.js`, `settings.js` | Input (pad, mouse, keys), synth and sample audio, menus, saved settings |
| `src/station.js` | Lantern Station, its Wayline beam and relays, station collision, dock pose |
| `src/story.js` | The voiced script (`LINES`), line queue and subtitles, the flight tutorial, cruise lore beats, Ilsa's hub briefings (`BRIEFINGS`) |
| `src/progress.js` | Save slot: load, save, clear (what it holds: see "How step 5 works") |
| `src/hub.js` | Lantern hub: the docked view, briefings, Workshop menu and purchases |
| `src/workshop.js` | Upgrade table (tiers, costs, effects), scrubber parts, `tier` / `eff` helpers |
| `public/vo/` | One mp3 per script line (ElevenLabs eleven_v4; WREN = Melz, Ilsa = Cass, Orrick = Obsidian, Wardens in memories = Katherine and Vaughn) |

## Assets and spend

- Models in `public/models/`: raider, player (the *Wayfarer*), rover, forgegate, crate. Concepts are in `assets-src/`.
- Sky: `public/sky/nebula.jpg` (168 KB) is a fal FLUX dev 2048x1024 equirectangular nebula (`tools/gen-skybox.mjs`, dry run unless `--go`; raw + request record in `assets-src/sky-raw/`). `world.js` maps it with a tilt, cross-fades the wrap seam over 6% of the width, fades the poles, and falls back to the procedural sky until it loads. Owner has not seen it yet.
- SFX in `public/sfx/`: laser, boom, boom-big, cannon, titan-roar, and the rover-motor / rover-ground loops (ElevenLabs); raw takes in `assets-src/sfx-raw/`.
- Title backdrop: `public/title/thalor.jpg`, a staged in-game capture (see "Title backdrop").
- Spend log: `tools/spend-log.md`. Meshy 105 credits used (about 1,015 left). ElevenLabs about 6,860 credits this month (SFX plus about 120 voice lines). fal about $0.075 (one sky image). Keys: fal in `tools/.env` (git-ignored); Meshy and ElevenLabs are MCP servers.
- Headless test scripts used this session lived in the scratchpad. The reusable patterns are in `tools/test/*.example.mjs`.
  - Tests must wait about 9.5 s after Enter for the intro to finish.
  - To pose a camera, set `G.state = 'frozen'` so the frame loop stops moving it.

## Known issues / loose ends

- Commits go to JSgames main together with the built `dist/` (that is the deploy to gamesbyrusko.com), and only when the owner asks. The OpenGame entry is a separate deploy (`opengame deploy`), also only when asked.
- Every world now has a surface; the Phase III placeholder card in main.js `updateEntry` is unused unless a planet lacks a `SURFACES` entry.
- Mouse feel for Phase I flight has never been tested by the owner (they played on gamepad/touchpad).
- The Controls screen (index.html) lists only flight controls. The rover's controls show as the in-game hint (it adds "V blink" once Phase Blink is fitted).
- The Workshop upgrade is still named ABLATIVE PLATING. The owner asked for another word on the Forgeplate card only. Ask whether to rename the upgrade too.
- The compass strip can overlap two marker labels (for example WAYFARER and the vault) when they point the same way.
- The rover HUD's "THREAT"/raider systems do not appear on the surface (no raiders on planets yet).
- `docs/GAMEPLAN.md` is the source of truth for the plan; keep it updated as decisions change.
