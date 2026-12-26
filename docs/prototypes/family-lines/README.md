# Family Lines Prototype

Open `family-lines.html` in a browser. It needs no server or build.

It shows one family at a time, on Gaia (eventful) or Kalgan (quiet), over about two hundred years: lives as bars against the world's
history, with four families to switch between. Click a life to see what that person started with,
what was asked of them, what they kept and lost, and their children.

## What is real and what is not
- **World history:** from the simulation at commit `e76983f` (seed 5, `random` shape, 120 stars,
  worlds Gaia and Kalgan, phases 448-484). The run included interventions from a paper playtest, such as
  schooling on Gaia and later stirred disloyalty there, so an untouched seed 5 differs.
- **People:** generated in the page from fixed seeds. The history data is embedded in the page.
- **Years:** shown at 7 per phase.

## What forces a choice
Something the world did (occupation, freedom, conquest, purge), how the world is at the time (ruled
from elsewhere, dark age, ruins, schooling, self-rule), or a private family trouble.

## What lasts
Some choices leave something behind: a debt, grudge, secret, custom, vow, family rule, favour owed,
and so on. It passes down the line, and how the story drifts from what happened depends on who
tells it, so branches can differ. A descendant may end it.

## Known gaps
- Temperament decides choices (family, principle, risk, ambition), from a few fixed rules; only the later choice can change it.
- Each life has at most two choices; what lasts and how each story can drift are all written in advance.
- Family troubles recur across the four families, and many have little to do with the world.

This is throwaway code to judge the idea, not a starting point for the game's implementation.
