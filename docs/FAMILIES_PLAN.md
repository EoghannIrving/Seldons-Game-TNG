# Plan: Families in the Game

**Status:** Stages 1 to 4 done. Stage 5 is not yet scoped.
**Prototype:** [prototypes/family-lines](./prototypes/family-lines/README.md)

## Goal
Open any world and find families living through its history: what they chose, what it cost, and
what they handed down. No AI writer. No effect on the simulation.

## What the player sees
A **Families** tab in the Encyclopedia for the selected world, also reachable from the world view:
- lives as bars against the world's history;
- a card for each person: temperament, choices and why, what was handed down;
- "What lasted": follow one debt, grudge or custom through the generations.

## What the game has and lacks
| Need | Today |
|---|---|
| A world's state over time (ruler, dark age, learning, damage, loyalty, population, subjects) | Kept by the chronicle since stage 1 (`src/core/chronicle.ts`). |
| A world's events | `star.history`, cut to the last 200, trade events included (`galaxy.ts`). The chronicle now keeps the ones families need. |
| Family engine and written content | `src/core/families/`, since stage 2. Shown in the Families tab since stage 4. |
| A world's character | `Trait` and `GovernmentType`, recorded by the chronicle and used since stage 3. |
| Personal names | `src/data/personal-names.ts`. |
| Place to show it | The Encyclopedia is ordinary web page elements with tabs; the world view is drawn on canvas. |

## Design

### 1. World chronicle (new, the real groundwork)
Each world records a line only when something changes: ruler, dark age, a band of learning, damage,
loyalty or population, subjects, government, traits, and the events families react to. It is saved with the game and is
not trimmed with `star.history`.

### 2. Family engine (`src/core/families/`)
- A pure function: (galaxy seed, world, chronicle) gives the families. Nothing is saved, and nothing
  is written back into the simulation.
- **The past must never change.** Each person has their own random seed, taken from their place in
  the family, and decides only from what had happened by that moment. The prototype fails this: it
  uses one random sequence and knows the whole period at once.
- **Continuous houses.** A few houses per world, running from the start of the game, with at most
  two children in a generation: one carries the line on, the other's children are not followed. The
  screen shows a stretch of about 250 years at a time.

### 3. Written content as data
Dilemmas, follow-ups, things handed down and their retellings move out of the page into typed data
files, with placeholders for names. Nothing refers to Gaia or Aurora directly.

### 4. Screen
A new Encyclopedia tab built from page elements, porting the prototype's layout.

## Stages
Each ends with a passing build and tests, and updated documents.

| Stage | Work | Done when |
|---|---|---|
| 1 | Chronicle: record, save, load | Same seed gives the same simulation as before; chronicle survives reload; save growth measured over 2,000 phases |
| 2 | Engine and content, no screen | Same seed gives the same families; advancing time leaves past lives unchanged; no dead relative acts; no unfilled placeholders |
| 3 | Worlds differ: traits and government shape dilemmas and temperament | Two worlds in the same conditions give different lives, checked in generated output |
| 4 | Families tab | You can open any world and follow a thread |
| 5 | "Why did this happen?": link a life's event to the forces behind it | Scoped after stage 4 |

## What stages 2 and 3 showed
Measured on a 120-star game at phase 1,500, over 30 worlds:
- Working out one world's three houses took at most about half a second. Worth another look in stage 4.
- **Worlds now differ.** A government or a trait leans temperament, makes some work commoner and
  brings its own questions. These make up a little over half of all choices.
- **Questions still repeat, less often.** A world's last 250 years show about 50 choices. In the
  typical world the share that are different questions rose from about a quarter to about two fifths.
  Each government has three questions and most traits only one, so more writing for traits is the
  next gain.

## Stage 4: the screen
The Families tab shows one house of the chosen world over 36 phases, with a card for the person
picked and "What lasted" threads. A Families button in the star view opens it for that world.

Seeing it on screen showed that the oldest story in a house was never lost: one had passed through
41 generations. From the third generation on, a story now has one chance in four of not being
passed down.

## Saving long games
Families are meant to be followed for millennia, so saving must cope with that.

| Step | Work | State |
|---|---|---|
| A | Stop the failing localStorage copies; never overlap saves; do not overwrite an unreadable save | Done |
| B | Save the present each time and the past in blocks written once; light rewind snapshots | Done |
| C | Load past blocks only when looked at, and show events older than the last 200 per world | Not started |

The limit of 200 is events per world, not turns. The simulation reads that list, so it stays; the
blocks keep the older events. Showing them needs step C. Everything is still loaded into memory, so
C is also what will bound memory in the longest games.

**Compression.** The live save is not compressed: the browser database has room, and compressing
would add work without removing the copying that causes the stall. Two places for it later:
- **Export to file** (a backup, not yet built) should be compressed. In a test, a 19 MB save shrank to 3 MB.
- **Finished past blocks** only if disk space becomes a problem: each is written once, but must be unpacked on load.

## Risks
- **Sameness.** Within one world (see above). Only more writing fully solves it.
- **Long games.** Thousands of phases mean many generations per house. Generating on open has been
  measured only to phase 1,500.
- **Galaxy size.** The chronicle grows with worlds times changes. Stage 1 measures it.
- **Existing saves** have no chronicle, so their families would start at the point of upgrade.

## Decisions
1. **Houses run continuously**, so a line can be followed for millennia.
2. **Existing saves** start their families at the point of upgrade.
3. **Worlds differing comes before the screen**, so the first version seen in the game already has it.
