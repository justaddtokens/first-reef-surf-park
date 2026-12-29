# A surf park website pilot

Start with one question a guest would actually ask. **What does the difference between these two sessions feel like?** Put the preview beside the session guide, keep the booking button visible and let guests skip the game.

## A short visit

1. The guest opens a view of the whole park and watches the break move from the pier toward the beach.
2. They choose a wave, watch a reference ride or try it themselves.
3. The result screen offers the park's approved information page for that wave. The venue explains prerequisites and handles booking.

The score measures in-game actions only. A barrel exit in the game should never unlock an advanced session or certify a guest's real surfing ability.

## Configure an approved venue

The example below uses a placeholder hostname. The public demo ships with empty session mappings and a directory link. Before a licensed pilot, confirm the park's name, current wave menu, session URLs and brand permissions.

Replace the `venue` object near the top of [play.js](../park/play.js) with the approved values.

```js
const venue = {
  name: 'Example Surf Park',
  sessions: {
    '52-malibu-1': 'https://park.example/sessions/malibu',
    '52-turns-1': 'https://park.example/sessions/turns',
    '52-barrel-2': 'https://park.example/sessions/barrel'
  },
  locations: ''
};
```

Use complete HTTPS links. An empty `locations` string hides the fallback when a session is unmapped. Rebuild with `python park/build.py` and test the three result links. If the real venue has a different layout or timing, change the geometry and wave programs too.

## Load on demand

For an authorized website pilot, serve the built `index.html` at `/surf/index.html`. Keep a normal session link outside the game. The example loads WebGL only after a guest asks to play. Remove `?park` to begin on the wave menu instead.

```html
<a href="/sessions/">View sessions and requirements</a>
<button type="button" id="open-surf">Explore the lagoon</button>
<div id="surf-slot"></div>
<script>
  const launch = document.querySelector('#open-surf');
  launch.addEventListener('click', () => {
    const game = document.createElement('iframe');
    game.title = 'Explore the lagoon and try a wave';
    game.src = '/surf/index.html?park';
    game.style.cssText = 'display:block;width:100%;height:80dvh;border:0';
    document.querySelector('#surf-slot').replaceChildren(game);
    launch.hidden = true;
    game.focus();
  }, { once: true });
</script>
```

## Find out if it helps

Compare otherwise identical session pages with and without the optional game. Count completed bookings per eligible visitor in each group. Track session-guide visits and booking starts separately so the team can tell where people stop. Check mobile load time too. Use the venue's approved measurement process. The game contains no tracking or booking backend, and no increase in bookings has been demonstrated.
