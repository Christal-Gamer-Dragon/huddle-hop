# Plague & Pillar

A gothic online co-op puzzle platformer for 2–6 plague doctors. Climb on each other's hats, push an iron-bound reliquary together, ride a chain lift that only rises when the whole order is aboard, and get everyone through the chapel door before dawn.

![Plague & Pillar title screen](docs/title.png)

![Plague doctors riding the bell tower lift](docs/bell-tower.png)

**▶ Play:** https://christal-gamer-dragon.github.io/huddle-hop/

## How to play with friends

1. One person opens the game and taps **Host a coven**. A 4-letter room code appears.
2. Tap **Copy invite link** (or **Share…** on a phone) and send it to your friends.
3. Friends open the link and tap **Join**. Up to 6 players can join a room.
4. The host taps **Begin the night**.

Everyone plays on their own phone or computer. The host's game runs the world, so the host should keep the game tab open and in front.

There's also **Same-screen co-op** for up to 4 players on one keyboard (WASD, arrows, IJKL, numpad), and gamepads work too.

## Controls

| | Keyboard | Phone |
|---|---|---|
| Move | A / D or ← / → | ◀ ▶ |
| Jump | W, ↑ or Space | JUMP |
| Enter or leave the door | S or ↓ | 🚪 |
| Retry the room | R | ↺ Retry |

## The rooms

1. **The Crypt Stair**: climb on a friend's hat to reach the skeleton key.
2. **The Portcullis**: pressure stones hold the gate only while someone stands on them.
3. **The Reliquary**: the iron-bound chest needs every doctor pushing at once.
4. **The Bell Tower**: the chain lift rises only when the whole order is aboard.
5. **The Chapter House**: everything at once, plus a lever that stays thrown.

![Pushing the reliquary in the Cathedral of Ash](docs/cathedral.png)

## Extras

- **Hidden relics:** every room hides a golden relic that one doctor alone can't reach. Find them all for bragging rights and new looks.
- **Looks:** 5 masks and 5 hats. Finish a full run, or find relics, to unlock more under 🎭 Appearance.
- **End-of-run awards:** Pillar of the Order, Strong Back, Relic Hunter, Keybearer, First Through the Door, Leap of Faith and Lost to the Void.
- **Gothic music:** a slow organ, a low choir and a distant bell, all generated live in the browser.
- **Settings (⚙):** music and effects volume, screen shake, hat-band patterns to tell colors apart, and name labels.
- **Saved progress:** cleared rooms are remembered on your device. In the lobby, the host can continue where you left off or pick any room you've reached, and **☰ Rooms** jumps between rooms mid-game.
- **Dropped connection?** The game reconnects you to the same doctor automatically. The host holds your spot for a minute.

![A hidden relic above the Crypt Stair ledge](docs/relic.png)

![Unlockable masks and hats](docs/looks.png)

## Under the hood

- One `index.html`, no build step, hosted on GitHub Pages.
- Online play is peer-to-peer over WebRTC using [PeerJS](https://peerjs.com/) and its free public matchmaking server. The host runs the game and sends the world state to the others about 30 times a second.
- A free relay server (Metered Open Relay) passes data between players whose home networks block a direct link.
- Some very strict networks (some school or office Wi-Fi) block peer-to-peer connections. If a friend can't connect, try phone data or a home network.

## The bot crew

`tools/test_bots.py` loads the game in a headless browser and has a crew of bots play every room from start to door with 2, 3, 4 and 6 doctors, using only left, right, jump and door inputs. The routes the bots follow live in `tools/routes.js`. Run it from this folder with `python3 tools/test_bots.py` (it needs Playwright).

## Adding rooms

Rooms are drawn as text in the `LEVELS` array near the top of `index.html`. Each one is 30 characters wide and 17 rows tall:

```
#  wall        S  spawn       K  key        D  door
B  reliquary chest (2×2, needs everyone to push)
E  lift (set liftTo: row it rises to)
p/q  floor button (or a lever, if listed in latch: ['q'])
P/Q  gate opened by the matching button or lever
R  hidden relic (put it 5 rows above a floor so it needs two doctors stacked)
```
