# Surf Park Wave Tech & Web Game Research

**First Reef · Public edition · 28 December 2026**

A surf park can offer several different waves in the same lagoon. A visitor looking at the booking page has a practical question. **What would I actually ride?** First Reef lets them watch a set from above, pick a side and try a wave in a browser. The business question is whether that preview helps more people choose and book an appropriate session.

This is a standalone Markdown edition of the project's Notion research hub and its three reports on Wavegarden Cove, competing wave technologies and a surf park website pilot. It adds direct venue links, patent references and a map to the working prototype. The original notes have been edited for public use. This is a dated snapshot. Changes in Notion do not sync here.

[Wavegarden](#wavegarden-cove) · [Patents](#patent-reading-list) · [Game model](#how-first-reef-works) · [Other systems](#competing-wave-technologies) · [Parks](#surf-park-directory) · [Videos](#video-library) · [Website pilot](#website-pilot) · [Further reading](#further-reading)

## How to use this file

| For a question about… | Start with… | Check the answer against… |
| --- | --- | --- |
| A published wave setting | [Three programs](#three-programs-in-first-reef) | The linked manufacturer page for that module count |
| The physical mechanism | [Wavegarden Cove](#wavegarden-cove) or [competing systems](#competing-wave-technologies) | Vendor documentation and the scope of the [patent publication](#patent-reading-list) |
| Why a ride succeeds or fails | [How First Reef works](#how-first-reef-works) | [Simulation source](../park/lagoon.js) and [tests](../park/check.cjs) |
| Where to try a real wave | [Surf park directory](#surf-park-directory) | The operator's current session descriptions, prerequisites and calendar |
| Who might buy a game | [Website pilot](#website-pilot) | An operator interview and measured bookings |

For an AI answer, cite the section and source URL for a physical claim, or the file and function for game behavior. Identify estimates and proposals. If you only received this file, say which code or live venue pages still need checking. A venue appearing here implies no endorsement or partnership.

## Wavegarden Cove

### From the generator to the beach

1. **Displace the water.** In the [Cove generator](https://wavegarden.com/wavegarden-cove/efficient-technology/), electric drives move a series of panels. Varying the order, timing and movement changes the swell. From above, follow the disturbance along the generator as well as away from it.
2. **Shape the break.** Bathymetry means the shape and depth of the submerged floor. The contour affects where the swell steepens and breaks. The breaking point travels along a reef. Surfers call that progression the peel. The pocket is the steep, useful part of the face close to the breaking section.
3. **Use both sides.** In the familiar diamond layout a central pier separates left and right rides. A left or right is named from the rider's perspective. Water continuing past each reef can reform into gentler waves in a Bay. [Other layouts and optional Bays](https://wavegarden.com/wavegarden-cove/product-options/) exist.
4. **Settle the water.** Reflections and currents from one wave can disturb the next. The perimeter, floor and pauses between sets matter. [El Nido](https://wavegarden.com/el-nido-sessions-wavegarden-cove-uruguay/) is a useful comparison because the lagoon omits conventional sidewalls.
5. **Run a session.** Wavegarden describes an [operator interface](https://wavegarden.com/wavegarden-cove/) for selecting and scheduling waves, monitoring equipment and managing supporting systems. The game's menu picks one authored ride. It has no machinery interface.

### Wave menu and progression

The [manufacturer's wave menu](https://wavegarden.com/wave-menu/) groups wave shapes into six families. Park operators may use different session names and combine multiple settings.

| Family | What to watch | Possible game objective | Playable here |
| --- | --- | --- | --- |
| Bays | Reformed waves near the beach | Hold a straight line through whitewater | No |
| Waikiki | A forgiving, slowly opening face | Learn to trim without running ahead | No |
| Malibu | A longer open wall | Hold a line toward the beach | Malibu 1 |
| Turns | Faster transitions between top and bottom | Link clean turns | Turns 1 |
| Barrels | A hollow lip closing over the face | Fit under the lip and exit | Barrel 2 |
| Airs | A section that throws the rider upward | Time a launch and landing | No |

### Three programs in First Reef

These are published examples for a **52-module** installation. Each row links to its specification. The three wave counts follow the vendor's premium, recommended and maximum settings, in that order. Energy is the vendor's figure for generating a wave.

| Program | Ride time | Max height | Waves per hour, premium / recommended / maximum | kWh per wave |
| --- | ---: | ---: | ---: | ---: |
| [Malibu 1](https://wavegarden.com/wave-menu/52-malibu-1/) | 22 s | 1.30 m | 504 / 580 / 1,010 | 0.34 |
| [Turns 1](https://wavegarden.com/wave-menu/52-turns-1/) | 16 s | 1.70 m | 264 / 344 / 434 | 0.73 |
| [Barrel 2](https://wavegarden.com/wave-menu/52-barrel-2/) | 14 s | 1.85 m | 222 / 272 / 364 | 1.13 |

**Which clock are you measuring?** Ride duration follows one wave. A generation interval separates successive starts. An hourly count can include multiple sides, a set structure and pauses. Dividing 3,600 by that count alone cannot recover the firing sequence along a pier. The eight-second cadence in the early design notes was a visual reference. Settings differ across waves and parks.

**Quality and capacity.** The [frequency options](https://wavegarden.com/wave-menu/) trade a calmer surface against more frequent waves. A wave count, a count of rides across different breaks, and the number of ticket holders are different measures. Compare like units before comparing two technologies.

**Energy and maintenance.** Wavegarden describes modular servicing and partial energy recovery after each wave. Its [efficiency discussion](https://wavegarden.com/wavegarden-cove/efficient-technology/) distinguishes generation from full-site consumption, which can include treatment, cooling and lights. Comparing systems requires the same wave size, duty cycle and equipment boundary. First Reef models no operating costs.

### Layouts and module counts

Wavegarden’s [historical module examples](https://wavegarden.com/wp-content/uploads/2020/06/PR_Wavegarden-Cove_2020_06_ENG.pdf), [projects directory](https://wavegarden.com/projects/) and [product options](https://wavegarden.com/wavegarden-cove/product-options/) are starting points for scale. A count describes a generator configuration. It cannot tell you a particular session's ride time, reef profile or attendance.

| Example from the research | Modules | Useful comparison |
| --- | ---: | --- |
| Wavegarden Lab | 28 | A research installation can test a section in a compact footprint |
| The Wave, Bristol | 40 | Compare an early public lagoon with later layouts |
| Atlantic Park Surf | 46 | A lagoon in an urban development |
| Lost Shore, DSRT Surf, El Nido | 52 | Similar generator counts in very different surroundings |
| Wave Park, Siheung | 56 | Compare longer layouts and how wave choices are presented |
| Beyond The Club | 62 | A large private club with its own access model |

**Project snapshot.** At the December 2026 review, [Wavegarden's directory](https://wavegarden.com/projects/) reported 14 operating parks across four continents, 21 projects in construction or pre-construction and over 40 in development. These are vendor pipeline counts. A private club, test facility and public park have different audiences. The [directory below](#surf-park-directory) spans several vendors and includes projects at different stages, so its row count answers a different question.

## Patent reading list

The first publication informed the prototype. The other two provide comparisons for alternative mechanisms. These documents describe designs. They cannot establish the exact hardware at a named park, its operating settings or permission to implement a commercial system.

| Publication | Start with | Game design question |
| --- | --- | --- |
| [WO2017077156A2](https://patents.google.com/patent/WO2017077156A2/en) | A barrier undulates sideways between two bodies of water. Follow the motion along the barrier in the figures. | How can one moving pattern produce two readable breaks? |
| [US12029990B2](https://patents.google.com/patent/US12029990B2/en), American Wave Machines | Sequencing chambers to produce a traveling disturbance. Compare chamber layout with activation order. | Where should a wedge appear when two sections meet? |
| [US20260085533A1](https://patents.google.com/patent/US20260085533A1/en), Kelly Slater Wave Co. | A moving foil generates a surface gravity wave. Separate the path of the source from the path of the breaking wave. | What should stay in camera frame during a long pass? |

A useful reading order is abstract, figures, description, then claims. Keep a separate note for what the diagram shows, what the vendor advertises, what an operator offers, and what the game approximates. Related publications in multiple countries can describe the same invention.

## How First Reef works

First Reef uses an authored wave model running at 120 simulation steps per second. The initial concept called for a full-park view so a player could see the set forming before choosing a ride. Open **Park view**, pause and scrub the water, then select a wave and **Watch a line**. Press **V** during the ride to compare the two perspectives.

### Three clocks in the code

| Question | Malibu 1 | Turns 1 | Barrel 2 | Where to check |
| --- | ---: | ---: | ---: | --- |
| How long does the modeled break take to cross the course? | 22 s | 16 s | 14 s | `types[].sec` and `Program` in [lagoon.js](../park/lagoon.js) |
| How far apart do sets repeat in the overview? | 9.2 s | 9.7 s | 10.3 s | `setPeriod` in [aerial.js](../park/aerial.js) |
| How much game time passes per physics step? | 1/120 s | 1/120 s | 1/120 s | `dt` and `Board.step` in [lagoon.js](../park/lagoon.js) |

**Example answer.** A Barrel 2 front takes 14 seconds to traverse the game's course. In Park view the next front starts after 10.3 seconds. That leaves 3.7 seconds when two generations can overlap. A rider can still wipe out early. The repeat period is an artistic choice for the aerial animation. The three published hourly rates in each program's `rate` array do not drive that clock.

### From wave data to a wipeout

1. [Program constructor](../park/lagoon.js) places 52 virtual stations along a 72 m course coordinate. This distance tracks progress along the wave. The real length of a park's pier must be sourced separately.
2. The `reef(u)` curve supplies a synthetic depth at each station. The game adds a short travel delay of `6 / sqrt(9.81 * depth)` seconds to a scheduled activation time. The 6 m path, floor and drive strengths are authored values.
3. `Program.at(x)` estimates arrival time and height between stations. `Program.front(t)` inverts that relationship to find the breaking point at time t. `Program.section(x,t)` shapes the pocket, foam and curl. A slower firing sequence moves the pocket down the course more slowly.
4. `Board.read()` measures the board's gap from the moving front. In `Board.step()`, a gap below −1.75 m means the foam caught the rider. Above 10.5 m the rider has outrun the wave. These are game thresholds.
5. A single height per horizontal position cannot represent the roof of a tube. The game uses separate `face` and `lip` surfaces and measures the space between them with `clearance`. Full crouch reduces required room from 1.52 m to 0.92 m. Try Barrel 2 once with no input and again holding **Space**.

[water.js](../park/water.js) renders the close ride. [aerial.js](../park/aerial.js) reuses the station timing for a wider, lower-detail water surface. [overlook.js](../park/overlook.js) handles orbit, pause, speed and scrubbing. [play.js](../park/play.js) chooses the view and maps the result to a venue link. [park.js](../park/park.js) builds the scene.

For a reproducible check, run `node park/check.cjs` from the repository root. [The tests](../park/check.cjs) vary timing and depth, check that the front reaches the end at the target time and compare a passive Barrel 2 ride with a tucked ride. They establish game behavior. Physical validation would need measurements from a real lagoon. See the [engineering notes](../docs/engineering.md) for limitations.

## Competing wave technologies

**What moves?** The answer tells a developer where to place the source, how to move the break and what a player should be watching. Only the Cove-inspired layout is implemented in this repository.

| System | Physical cue | Design change for a game | Example to study |
| --- | --- | --- | --- |
| [Wavegarden Cove](https://wavegarden.com/wavegarden-cove/) | Sequenced electric panels along a dividing pier | Mirror the break across two reefs and let the rider choose a side | Lost Shore |
| [PerfectSwell](https://perfectswellsurf.com/technology), American Wave Machines | Air pressure changes in a sequence of chambers along a wall | Animate a peak traveling along the wall, then add a local collision or ramp | Waco Surf |
| [Endless Surf](https://endlesssurf.com/technology/), WhiteWater | Programmable pneumatic chambers facing a curved lagoon | Give the source a different origin and path for each peak configuration | o2 SURFTOWN MUC |
| [Kelly Slater Wave Systems](https://kswaveco.com/visitor-guide/) | A foil travels alongside a long basin | Track a single moving source, long ride sections and the return pass | Surf Ranch |
| [Surf Lakes](https://www.surflakes.com/how-it-works/) | A central displacement device creates expanding rings | Use distance and angle from the center, with different breaks around the ring | Yeppoon prototype |
| [citywave](https://www.citywaveusa.com/the-wave/) and [UNIT](https://www.surf-pool.com/technology) | Flow through a fixed zone holds a deep standing wave in place | Replace forward progress with balance, rail changes and recovery | Wai Kai |
| [FlowRider sheet waves](https://www.flowrider.com/products/sheet-waves/) | A thin sheet of water runs over a shaped surface | Change board contact and trick rules for flowboarding | Sheet-wave attractions |

### What changes beyond the artwork

- **PerfectSwell.** A launch sequence can make a gentle wall or concentrate energy into a short ramp. Compare Waco's beginner and air sections in the video list. A believable adaptation needs a new section profile and contact model for leaving the water.
- **Endless Surf.** The [operating modes](https://endlesssurf.com/2026/11/11/surf-park-operating-modes-more-ways-to-make-waves-with-endless-surf/) include a peak that splits both ways, one long ride and an offset peak. A camera tracking a single front can lose the second rider when a wave splits. Model both paths first.
- **Moving foil.** Surf Ranch describes rides lasting up to a minute. Give the moving vehicle its own position, let the rider encounter successive turn and barrel sections, then allow the water to settle. A ride duration alone does not determine hourly capacity.
- **Radial generator.** Surf Lakes describes compressed air lifting a central device and gravity returning it. One pulse can reach several reefs. Count a pulse once even when multiple riders catch it.
- **Standing waves.** In the water's frame the board is moving. From the venue camera the rider stays near one place. A fixed camera makes sideways travel obvious. A finish line down the lagoon would be meaningless here.

For an adaptation, keep the menu, input and result screen where useful. Revisit the coordinate system, source trajectory, floor, contacts, camera, scoring and tests before claiming to model a different park.

## Surf park directory

Use this as a map of examples, including public venues, clubs, projects and test facilities. Links go to operators or to the named project source. A project page does not guarantee public access or an available slot. Always check the operator's current session rules and calendar. First Reef is independent of these organizations.

### Wavegarden parks and projects

| Park or project | Location | Where to start |
| --- | --- | --- |
| [Lost Shore Surf Resort](https://www.lostshore.com/surf/) | Ratho, Scotland | Compare the [session guide](https://www.lostshore.com/surf/surf-sessions) with the [booking flow](https://booking.lostshore.com/surf-sessions). |
| [The Wave](https://www.thewave.com/surf/) | Bristol, England | Follow the [session progression](https://www.thewave.com/surf/surf-sessions/) to [booking](https://www.thewave.com/book-now/). |
| [URBNSURF Melbourne](https://urbnsurf.com/visit/melbourne/) | Tullamarine, Australia | Compare the location page with a [Cruiser session](https://book.urbnsurf.com/booking/?filter=Cruiser&location=melbourne&step=3). |
| [URBNSURF Sydney](https://urbnsurf.com/visit/sydney/) | Sydney Olympic Park, Australia | Compare the two URBNSURF parks and the selected location before booking. |
| [Alaïa Bay](https://alaia.ch/bay/) | Sion, Switzerland | Study a compact lagoon, alpine backdrop and individual session offers. |
| [Atlantic Park Surf](https://atlanticparksurf.com/) | Virginia Beach, USA | Try the [session finder](https://atlanticparksurf.com/session-finder) and follow it to the [calendar](https://booking.atlanticparksurf.com/). |
| [DSRT Surf](https://www.dsrtsurf.com/) | Palm Desert, USA | Compare the visitor experience with the [manufacturer profile](https://wavegarden.com/facilities/dsrt-surf/). |
| [Wave Park](https://www.wavepark.co.kr/surf) | Siheung, South Korea | Compare the operator's menu with the [facility profile](https://wavegarden.com/facilities/wave-park/). |
| [Surfland Brasil](https://www.surflandbrasil.com.br/) | Garopaba, Brazil | Study how a resort presents surfing among other visitor experiences. |
| [Beyond The Club](https://beyondtheclub.com.br/surf-2/) | São Paulo, Brazil | Private club. Study a membership experience. |
| [Praia da Grama](https://wavegarden.com/facilities/praia-da-grama/) | Itupeva, Brazil | Manufacturer profile of a residential development. |
| [El Nido](https://wavegarden.com/facilities/el-nido/) | Punta del Este, Uruguay | Manufacturer profile. Compare sidewall-free access with conventional edges. |
| [Wavegarden Lab](https://wavegarden.com/facilities/wavegarden-lab/) | Basque Country, Spain | Research facility. Study the development of new waves. |
| [Gemswell Surf Madrid](https://gemswellsurf.com/en/) | Madrid, Spain | Project and ticket information. |
| [Surfers Cove](https://surferscove.pt/en/location-en/) | Óbidos, Portugal | See the [operator's offers](https://booking.surferscove.pt/) and check availability separately. |
| [Bahrain Surf Park](https://www.bahrainsurfpark.com/) | Bahrain | Look at the [surf offerings](https://www.bahrainsurfpark.com/session-category/surf/) and access details. |

### Other wave systems and venues

| Venue or project | Location | Technology and research use |
| --- | --- | --- |
| [Waco Surf](https://wacosurf.com/) | Waco, Texas, USA | PerfectSwell. Compare [beginner](https://wacosurf.com/surf-session/beginner/) and [advanced](https://wacosurf.com/surf-session/advanced/) rides. |
| [Surf Stadium Shizunami](https://www.surfstadium-japan.co.jp/en/internationalvisitorspage) | Shizuoka, Japan | PerfectSwell. International visitor instructions. |
| [Skudin Surf at American Dream](https://www.skudinsurfamericandream.com/) | New Jersey, USA | PerfectSwell. Indoor lesson and session presentation. |
| [Boa Vista Village](https://www.boavistavillage.com.br/) | Porto Feliz, Brazil | PerfectSwell. Resort and club setting. |
| [São Paulo Surf Club](https://www.saopaulosurfclub.com/) | São Paulo, Brazil | PerfectSwell. Private club. Compare [vendor case studies](https://perfectswellsurf.com/case-studies). |
| [o2 SURFTOWN MUC](https://surftown.de/en) | Munich area, Germany | Endless Surf. Explore [surf levels](https://surftown.de/en/surf/level). |
| [ADRENA](https://www.visitredsea.com/en/adrena) | Red Sea coast, Saudi Arabia | Endless Surf within an adventure destination. |
| [Aquarabia](https://aquarabiaqiddiyacity.com/en/explore/lands/surf-lagoon) | Qiddiya City, Saudi Arabia | Endless Surf within a water park. |
| [Surf Ranch](https://kswaveco.com/visitor-guide/) | Lemoore, California, USA | Kelly Slater Wave Systems. Visitor guide for a long traveling break. |
| [Surf Abu Dhabi](https://www.surfabudhabi.com/) | Hudayriyat Island, UAE | Kelly Slater Wave Systems. Compare [End Bay](https://www.surfabudhabi.com/waves/end-bay) and [Intermediate](https://www.surfabudhabi.com/waves/intermediate-main-wave). |
| [Yeppoon](https://www.surflakes.com/news/surf-lakes-commences-sale-process-for-yeppoon-property/) | Queensland, Australia | Surf Lakes prototype site. Historical research reference. |
| [Surf Lakes Austin](https://www.surflakes.com/surf-lakes-austin/) | Texas, USA | Development project. See the provider's current plans. |
| [Lakeside Surf](https://www.lakesidesurf.com/discover) | Chelan, Washington, USA | Standing wave. Study the width and turn rotation. |
| [Wai Kai](https://waikai.com/surf) | Oʻahu, Hawaii, USA | Standing wave. Compare the choices within a stationary surf arena. |
| [TRIFECTA](https://trifectasingapore.com/visit-us/) | Singapore | Urban standing wave. See the [schedule](https://bookings.trifectasingapore.com/schedule). |
| [OANA](https://www.oana.surf/citywave-surfen) | Ebikon, Switzerland | Indoor citywave. Study the entry and recovery areas. |
| [citywave Tokyo](https://citywave-tokyo.jp/english/) | Sakaimachi, Japan | Standing wave. See the operator's visitor and reservation information. |

## Video library

The original research collected these 24 external videos. Start with the first three to compare the menu, overhead geometry and rider's view. These are viewing notes, and playback has not been rechecked for this edition. Use specifications and operator pages for current numbers.

| Watch | What to look for |
| --- | --- |
| [Wave menu showcase](https://www.youtube.com/watch?v=20WQGKP9rVM) | Spot changes in face steepness and speed. |
| [URBNSURF overhead](https://www.youtube.com/watch?v=x95a72QLwIk) | Trace the pier, both reefs and the paths of broken waves. |
| [Sydney Turns POV](https://www.youtube.com/watch?v=Qh5W8q79j94) | Compare takeoff framing with the chase camera. |
| [Energy comparison](https://www.youtube.com/watch?v=F3lTA7VwOKM) | Check which equipment is included in each energy figure. |
| [Cove system overview](https://www.youtube.com/watch?v=CPenzrZkMsI) | Identify moving panels, service access and lagoon zones. |
| [URBNSURF engineering](https://www.youtube.com/watch?v=L_J_SfmBB5c) | Trace the wave from the generator across the pool. |
| [Making New Waves documentary](https://www.youtube.com/watch?v=nrtRUO_rafo) | Watch how a rider's feedback informs the next setting. |
| [Wavegarden Lab](https://www.youtube.com/watch?v=G9QRtvxn1cs) | Compare test rides with public session categories. |
| [Wave Park Korea menu](https://www.youtube.com/watch?v=oGuXiIaRT1U) | Pause on the ride and wave-count overlays. |
| [Alaïa Bay air section](https://www.youtube.com/watch?v=gILfIAWkJ6Y) | Find the wedge immediately before takeoff. |
| [Sydney drone view](https://www.youtube.com/watch?v=ttNO_AeEub8) | Mark the horizon, paths and buildings for a wide shot. |
| [PerfectSwell sequencing](https://www.youtube.com/watch?v=0kVRPakc3sI) | Look for how chamber timing changes the peak. |
| [Waco Peak](https://www.youtube.com/watch?v=A54NFIDLxeE) | Watch the steep part travel along the wall. |
| [Waco Ramp](https://www.youtube.com/watch?v=DpLqzCr1Epw) | Identify when the rising section meets the board. |
| [Waco Coaster](https://www.youtube.com/watch?v=8doR0iYyLx0) | Contrast a gentler slope with the ramp. |
| [Endless Surf technical showcase](https://www.youtube.com/watch?v=XHOiNCKrck0) | Sketch the curved lagoon and the sources along the wall. |
| [Munich commissioning](https://www.youtube.com/watch?v=wf7dsvT_qUw) | Compare the test settings with the finished ride. |
| [Munich POV](https://www.youtube.com/watch?v=bGjvvr0utd0) | Watch where the rider looks to spot the next section. |
| [Inside Surf Ranch](https://www.youtube.com/watch?v=Hz1JQteXvEU) | Follow the vehicle and the breaking point separately. |
| [Foil and track](https://www.youtube.com/watch?v=gRoHDPaL_QU) | Trace the source path from one end to the other. |
| [Surf Lakes mechanism](https://www.youtube.com/watch?v=lCx0mLwcfsE) | Count how many breaks one ring reaches. |
| [Surf Lakes technical showcase](https://www.youtube.com/watch?v=oKJwzJDapH8) | Distinguish the time between pulses from the reset between sets. |
| [citywave USA](https://www.youtube.com/watch?v=Sb98F0bHvTA) | Use the background to identify what stays stationary. |
| [Lakeside Surf](https://www.youtube.com/watch?v=Z6BOGEFJQas) | Watch side-to-side travel across the standing face. |

## Website pilot

### A visitor trying to choose

Imagine a guest who can ride an open face but has never tried a barrel. The booking page offers two unfamiliar session names. Let the guest compare the overhead path, watch the demonstration and try each wave. Show the operator's actual descriptions and prerequisites alongside the game. A high score measures play in First Reef and says nothing about water competence.

**What a park could buy.** A recognizable model of its own lagoon, a short set of playable wave previews and a route from each ride to the corresponding session guide. Before a new park fills the pool, the same experience could illustrate planned sessions if the operator approves the preview and labels it as a concept.

| Step | In the public build | Work for a partner pilot |
| --- | --- | --- |
| See the park | Two reefs, a central pier, orbit camera and time controls | Use approved plans, shorelines, buildings, colors and landmarks |
| Choose a wave | Three reference programs and a side selector | Confirm the menu, session requirements and left/right conventions with the operator |
| Learn the line | Watch a demonstration or use keyboard and touch controls | Test a guest's first ride on a phone and offer a skip option |
| Finish a ride | Result, retry and link to the Wavegarden directory | Link the selected program to a park-approved session page and keep a direct booking route visible |
| Measure impact | No analytics or booking backend | Arrange an approved measurement plan with the venue and its booking provider |

### How to integrate a venue

1. Choose a first candidate with a public session guide, such as Lost Shore, Atlantic Park Surf or The Wave. Review the [directory](#surf-park-directory). Treat each as a research example until the operator agrees to participate.
2. Ask which two sessions visitors struggle to tell apart. Request permission for any branding, site imagery and official labels. Confirm the camera landmarks and wave timing with someone who operates the park.
3. Match each permitted game program to a URL. The keys are `52-malibu-1`, `52-turns-1` and `52-barrel-2`. In [play.js](../park/play.js), `venue.sessions` starts empty and `venue.locations` points to [Wavegarden projects](https://wavegarden.com/projects/). The public demo sends no reservation to a park.
4. Follow the [website integration guide](../docs/venue.md) for the configuration, rebuild and on-demand iframe. The standalone [index.html](../index.html) runs with WebGL 2. The `?park` entry opens the overview. Keep session information usable when WebGL is unavailable.
5. Record a 45-second walkthrough for the park team. Open overhead, compare the two waves, show a ride, then follow the correct session link. Ask the operator to flag any mismatch before visitors see it.

### What to measure

**Does offering the preview increase the share of eligible visitors who book?**

Randomly assign eligible visitors to the usual session page or the same page with an optional preview. Keep inventory, offers and normal booking paths consistent. Compare everyone assigned to each version, including people who decline to play. Comparing players with nonplayers would confuse existing enthusiasm with the effect of the game.

- **Primary outcome.** For each group, divide visitors who complete a booking within the agreed window by visitors assigned to that group. Report the difference in percentage points, sample sizes and uncertainty.
- **Diagnostics.** Track preview starts, first ride completions, session-guide visits and booking starts separately. If the booking provider only returns clicks, report clicks and leave the booking question open.
- **Guardrails.** Check page load time, mobile failures, exit rates and inappropriate session selections. Keep the preview optional and use the venue's consent and measurement process.

For example, suppose 40 of 1,000 visitors book with the usual page and 47 of 1,000 book with the preview. Those rates are 4.0% and 4.7%, a difference of 0.7 percentage points. The numbers are hypothetical. First Reef has no measured booking results.

### Commercial ideas to test

The original pitch suggested a pilot with one operator, followed by a reusable package for a group or wave technology provider if results justify it. The figures below are **illustrative asking prices in USD from the design notes**. No park has been quoted here and these figures are neither sales results nor market benchmarks.

| Proposal | Illustrative amount | What would have to be delivered |
| --- | --- | --- |
| One venue | $5,000–$12,000 setup and $350–$750 monthly | Approved venue model, menu mapping, hosting, maintenance and a performance report |
| Sponsor-supported trial | $2,500 for 90 days | A time-limited embed, approved sponsor placement and pilot evaluation |
| Several parks | $25,000–$60,000 annually plus onboarding | Multiple approved configurations, releases, support and reporting |

These are possible service arrangements. The [repository licensing section](../README.md#licensing) records the actual status of the published code.

### Ideas from the original concept that remain unbuilt

- A guided Bay or Waikiki tutorial, a visible takeoff countdown, multiple waves in a scored heat, and an aerial challenge.
- Choose calmer water or more frequent waves and compare the effect on the ride. The published throughput figures are reference data today.
- A configurable park theme, opt-in leaderboard, approved sponsor signage and optional updates for returning visitors. The current game has no registration, email collection or prize system.
- A reusable menu and result screen for pneumatic, radial or foil-based parks, paired with the appropriate physics and camera changes.

## Further reading

These references retain the research trail from the Notion reports. Use vendor pages for specifications, operators for sessions and independent reporting for context. Recheck time-sensitive claims before quoting a park's capacity or availability.

| Topic | References |
| --- | --- |
| Wavegarden | [Projects](https://wavegarden.com/projects/) · [Wave menu](https://wavegarden.com/wave-menu/) · [Product options](https://wavegarden.com/wavegarden-cove/product-options/) · [WavePoolMag explainer](https://wavepoolmag.com/how-the-wavegarden-cove-works/) · [Raised Water Research](https://raisedwaterresearch.com/wavegarden-cove/) · [Surf Park Central on El Nido](https://surfparkcentral.com/new-wavegarden-cove-design-goes-live-at-el-nido-uruguays-first-surf-residential-community/) |
| PerfectSwell | [American Wave Machines](https://perfectswellsurf.com/invention-of-perfectswell) · [WavePoolMag explainer](https://wavepoolmag.com/how-the-american-wave-machines-perfectswell-system-works/) · [Raised Water Research](https://raisedwaterresearch.com/american-wave-machines-perfectswell/) |
| Endless Surf | [WhiteWater](https://www.whitewaterwest.com/products/endless-surf/) · [Surf Park Guide locations](https://www.surfparkguide.com/technology/endless-surf) · [SurferToday on the lagoon](https://www.surfertoday.com/surfing/endless-surf-the-heart-shaped-pneumatic-powered-wave-pool) |
| Moving foil | [WavePoolMag on the mechanism](https://wavepoolmag.com/how-the-kelly-slater-wave-pool-works/) · [Surfer on Abu Dhabi's split wave](https://www.surfer.com/news/kelly-slater-surf-abu-dhabi-new-video) |
| Surf Lakes | [Central wave device](https://www.surflakes.com/how-it-works/) · [Austin project](https://www.surflakes.com/surf-lakes-austin/) · [Original Gen 2 reference (availability unconfirmed)](https://www.surflakes.com/news/surf-lakes-gen-2-wave-machine/) |
| Comparisons | [Surf Park Guide comparison](https://www.surfparkguide.com/blog/wave-pool-technology-compared-2026) · [WavePoolMag on standing waves](https://wavepoolmag.com/guide-to-standing-waves-and-wave-pools-for-surfing/) |

[Back to First Reef](../README.md) · [Controls](../docs/controls.md) · [Engineering](../docs/engineering.md) · [Venue integration](../docs/venue.md)
