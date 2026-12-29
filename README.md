# First Reef

**What if you could ride a surf park's waves before booking a session?**

First Reef is a browser surfing game built for a surf park website. Pick a reef, watch a set roll across the lagoon, then try to stay in the pocket as the wave breaks. Each ride lasts about as long as the wave on the menu.

[Download the project](https://github.com/justaddtokens/first-reef-surf-park/archive/refs/heads/main.zip) · [Research and AI questions](#ask-an-ai-about-surf-parks) · [Controls](docs/controls.md) · [Wave engineering](docs/engineering.md) · [Website integration](docs/venue.md)

![The surfer tucks inside the curling lip on Barrel 2](docs/barrel.jpg)

## Try it in a minute

1. Unzip the project and open **index.html** in a browser with WebGL 2 enabled. The game works offline.
2. Select **Turns 1** and **Watch a line** to see a full ride. Press **V** to follow the same surfer from above.
3. Choose **Menu**, then **Drop in**. Tap **D** to drop down the face and **A** to climb. Use **W** to outrun the foam and **S** to let the pocket catch up. Hold **Space** to tuck under the lip.

On a phone, use the on-screen buttons. From the menu, **Park view** lets you orbit the lagoon, switch to a straight-down camera, pause the waves and scrub through a set.

![Two reefs break on either side of the central pier in the game’s Park view](docs/lagoon.jpg)

## Ask an AI about surf parks

[Read the surf park research](research/README.md) · [Open as plain text](https://raw.githubusercontent.com/justaddtokens/first-reef-surf-park/main/research/README.md) · [Jump to the park directory](research/README.md#surf-park-directory)

The guide collects the First Reef Notion research in one public Markdown file. It covers wave machines, patents, park and session websites, reference videos and a plan for testing the game on a venue's website. No Notion account is needed.

Give a repository-aware assistant the following prompt. If it cannot open GitHub, attach the Markdown file. For code questions, also attach the relevant files listed in the guide.

```text
Read https://github.com/justaddtokens/first-reef-surf-park and start with
research/README.md. Use the source files under park/ for game behavior.
For each answer, cite the relevant file and heading or function, and link
the original source for real-world claims. Separate published specifications,
game assumptions and untested business ideas. Say when evidence is missing.

My question: Why does Barrel 2 last 14 seconds if the next wave in Park
view starts sooner? Show me where each number comes from.
```

### More questions to try

- Which parks have session selectors we could study for a first website pilot?
- How would the timing and camera change for a pneumatic pool or a moving foil?
- What would a park need to measure to see if a playable preview increased bookings?

## Why build a game for a surf park?

A visitor comparing sessions might see “14 seconds” and “1.85 metres” and still have no idea what the ride looks like. Let them see the wave from the pier, try to get through the barrel and then open the park's guide to that session.

The commercial idea is a custom version for each venue. The park supplies its layout, approved session descriptions and booking links. A developer builds the playable lagoon and integrates it with the park's website. A useful pilot would measure whether more visitors reach a real session page and complete a booking.

First Reef is an independent, unbranded prototype inspired by Wavegarden Cove. The stock end screen links to a public park directory. No venue partnership, booking integration or conversion results are implied.

## Three waves, one lagoon

| Wave | Reference ride time | Reference maximum height | Challenge |
| --- | ---: | ---: | --- |
| [Malibu 1](https://wavegarden.com/wave-menu/52-malibu-1/) | 22 s | 1.30 m | Hold a steady line |
| [Turns 1](https://wavegarden.com/wave-menu/52-turns-1/) | 16 s | 1.70 m | Link bottom and top turns |
| [Barrel 2](https://wavegarden.com/wave-menu/52-barrel-2/) | 14 s | 1.85 m | Get low and make the exit |

The reference values come from public 52-module wave descriptions. The game uses its own timing curves, reef depth, board handling and scoring. Open the pulse icon to see how the 52 virtual stations relate to the break. [See what came from published research and what we modeled](docs/engineering.md).

## Build and test

The entire playable build is **index.html**. It needs no external assets, API keys, analytics service or backend. Edit the source in [park/](park/) and rebuild with Python 3. Run the simulation tests with Node.js.

```sh
python park/build.py
node park/check.cjs
```

For the optional browser suite, use Playwright and Chromium from the project root.

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node park/browser-test.cjs
```

Set `PARK_CHROMIUM` to an existing Chromium executable to use a local installation. The browser suite checks six demo rides, four cameras, touch and keyboard controls, time scrubbing and ten viewport sizes.

| Source | What to change |
| --- | --- |
| [lagoon.js](park/lagoon.js) | Wave programs, depth, board motion, barrel clearance and scoring |
| [water.js](park/water.js) and [aerial.js](park/aerial.js) | Close-up wave surface, lip, spray and wide-view sets |
| [park.js](park/park.js) and [rider.js](park/rider.js) | Lagoon architecture, landscape, board and surfer |
| [play.js](park/play.js) and [overlook.js](park/overlook.js) | Venue links, ride flow, cameras, input and audio |
| [shell.html](park/shell.html) | Layout, buttons and responsive controls |

## Licensing

The source is public for inspection. No license has been selected.
