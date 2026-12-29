# From a wave generator to a playable wave

The most useful part of studying surf parks was repeatability. A player can try the same wave twice, change one turn and see whether they clear the lip. That makes the park's wave menu a natural set of game levels.

## What the public sources tell us

| Source | What it contributed |
| --- | --- |
| [Wavegarden Cove](https://wavegarden.com/wavegarden-cove/) | A lagoon with distinct areas for different kinds of surfing. First Reef puts a playable reef on each side of a central pier. |
| [Patent publication WO2017077156A2](https://patents.google.com/patent/WO2017077156A2/en) | A published design for an undulating barrier that generates waves in two bodies of water. It helped frame the question of how a disturbance moves along a divided lagoon. |
| [Malibu 1](https://wavegarden.com/wave-menu/52-malibu-1/), [Turns 1](https://wavegarden.com/wave-menu/52-turns-1/) and [Barrel 2](https://wavegarden.com/wave-menu/52-barrel-2/) | Ride durations and maximum wave heights for the 52-module examples. These values set targets for the three game programs. |

These are selected public references. A patent publication describes a design and does not establish how any particular site is built or operated. First Reef has no operator control files, surveyed lagoon floor, proprietary wave recipes or confidential engineering data.

## What the game computes

**1. Schedule the wave.** In [lagoon.js](../park/lagoon.js), each program places 52 virtual stations along a 72 m game coordinate. Each station gets an activation time, a synthetic depth and an amplitude. The nominal travel delay is `6 / sqrt(9.81 × depth)` seconds. The six-metre travel distance is an authored parameter. The 72 m coordinate measures progress along the crest, separate from pier length and board travel.

**2. Find the moving pocket.** Add the delay to each activation time, then interpolate between neighboring arrival times. At a given instant, `Program.front(t)` finds where the wave is breaking. If the surfer gets too far ahead, the board loses the wave. Fall behind and the foam catches up.

**3. Give the rider a physical constraint.** A height field alone cannot represent water folding over the surfer. The close camera uses a separate sheet for the lip. The board simulation compares the space underneath that sheet with a rider height that shrinks when the player tucks. Try riding Barrel 2 without touching anything, then repeat while holding Space.

**4. Let people see the whole park.** [aerial.js](../park/aerial.js) uses the same station arrivals and amplitudes at a lower level of detail. It draws mirrored sets, animated whitewater and an illustrative shoreline. A live camera switch preserves the board clock. The menu's Park view has a separate clock so a visitor can freeze the wave and study it.

## Reproduce a result

Run `node park/check.cjs`. The test changes the timing and reef parameters, checks that the break responds, and runs the same demo inputs twice. On Barrel 2, the unattended board clips the lip. The demo has to spend over two seconds under cover and exit cleanly. Both cases are tested.

The model runs at 120 simulation steps per second. It is a game approximation. Field validation would require synchronized video, measured break positions, an approved geometry model and feedback from surfers at the venue. The code cannot operate a wave machine or certify a player's ability.
