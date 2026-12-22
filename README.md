# Santa's Sleigh Squad

A 16-bit Christmas side-scroller that runs in the browser. Krampus has locked Santa in the North Pole Workshop and scattered gift piles and minions across the North Pole. Pick one of five heroes, fight through three stages and three bosses, free Santa and save Christmas.

The game uses plain HTML, CSS and JavaScript only. There is no build step, no libraries, no external assets or fonts, and no network calls. All sprites, the pixel font, music and sound effects are generated in code.

## Play

Open `index.html` in a browser, or serve this folder with any static web server:

```
python -m http.server 5173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:5173/index.html`.

The game runs on desktop and mobile browsers. On a phone, turn the device sideways for a wider view; the controls sit in the bottom corners over the screen in landscape, and below the screen in portrait.

## How to play

- Choose a hero on the hero select screen. Each hero has their own speed, jump, hearts, weapon and special move.
- Move right, bonk the enemies, and break the gift piles that block the path.
- Jump on or over platforms to reach extra snowflakes and stay out of trouble.
- Collect **snowflakes** for points and **cocoa** to heal 2 hearts.
- At the end of each stage, step into the arena to start a boss fight.
- Beat all three stages and three bosses to reach the ending and free Santa.
- Each stage has one **second wind**: if your hearts run out, you get back up once with 2 hearts and a short safety window. If it happens again, the stage is lost.
- After being hit you get a short window of invulnerability.

Score comes from snowflakes, foes bonked, remaining hearts, the clear bonus and time. Your best score and best time for each stage are saved.

## Controls

### Desktop (keyboard and mouse)

| Action | Keys |
| --- | --- |
| Move | Left / Right arrows or A / D |
| Jump | Up arrow, W or Space |
| Attack | Z or J |
| Special | X or K |
| Pause / resume | P or Escape |
| Sound on / off | M |

Use the mouse to click menus and buttons. The mouse can hover over menu items; touch controls do not appear on desktop unless the screen is touched.

### Touch

On-screen buttons appear during play:

- **Left / Right** to move (bottom left).
- **JUMP**, your attack button (labelled per hero, such as THROW or SWING), and **SPECIAL** (bottom right).
- **SOUND** and **PAUSE** buttons sit above the game screen.
- Menus are tapped directly. Touch targets have a small forgiveness margin.

Double jump is available to Lorraine and James.

## Heroes

| Hero | Role | Hearts | Weapon | Special move |
| --- | --- | --- | --- | --- |
| Mama | Candy Charmer | 6 | Candy Boomerang: 2 damage, returns to Mama | Mistletoe Kiss: heals 1 heart and bursts nearby foes |
| Dada | Heavy Hitter | 7 | Mega Snowball: 3 damage with splash | Dad Quake: 7 damage to nearby foes |
| Lorraine | Candy Ninja | 5 | Candy Cane Swipe: fast melee, 2 damage | Bow Barrage: fires 5 candy stars |
| James Clark | Snowball Ace | 5 | Snowball: quick shots, 2 damage | Snowflake Shield: about 3 seconds of protection |
| Louis | Zoomie Cavapoo | 5 | Jingle Bell: bounces, 2 damage | Zoomies: faster and unstoppable for a short time |

Lorraine and James can jump twice. Louis is the fastest and jumps highest.

## Stages and bosses

1. **Candy Cane Lane** - Gingerbread Golem, the Cookie Crusher (30 HP). Hops and lunges at you.
2. **Frosty Forest** - Jack Frost, the Icy Trickster (40 HP). Flies above the ground and drops icicles and frost shots.
3. **North Pole Workshop** - Krampus, the Gift Thief (48 HP). Throws gifts, charges across the arena and calls imps for help.

Gift piles drop cocoa when broken. Bosses also drop cocoa at 60% and 30% health.

## Saving

Progress is saved in the browser's local storage on each device, under the key `sleighSquad.save.v1` (version 1). It is not synced between devices or browsers. Saved data includes unlocked stages, cleared stages, best scores and times, total snowflakes, the last hero picked and the sound setting.

Old or malformed save data is ignored and replaced with a fresh save. Clearing site data for the page resets progress.

## Sound

All sound is made with the Web Audio API: chiptune music for the title, each stage, boss fights and the ending, plus sound effects. Sound starts on your first click, tap or key press. It mutes while the game is paused. Use the SOUND button or the M key to toggle it.

## Files

- `index.html` - page layout, top bar, screen, touch controls and script order
- `style.css` - CRT screen frame, scanlines, vignette, responsive layouts, touch controls and safe-area padding
- `assets.js` - pixel font and all sprites drawn in code
- `core.js` - game rules, heroes, stages, physics, enemies, bosses, pickups, saving and sound
- `render.js` - world, themes, parallax, weather, entities, particles and HUD drawing
- `ui.js` - menus, input handling (keyboard, touch and mouse), and the fixed-step main loop

Scripts load in the order `assets.js`, `core.js`, `render.js`, `ui.js`. Keep that order if you edit them.

## Hosting

The whole site is static. To publish it, upload the contents of this folder (`index.html`, `style.css` and the four `.js` files) to any static web host. No server code or build command is needed.

## Browser notes

- The game is designed for an internal 384x216 canvas scaled up with sharp pixels, with scanlines and a vignette over it.
- It works best in current Chrome, Edge, Firefox and Safari.
- Page scrolling, pinch zoom, double-tap zoom and text selection are blocked during play so touch controls stay responsive.
