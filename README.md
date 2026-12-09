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

Thirty rooms in five wings. In every wing the 2nd, 4th and 6th rooms are long, two screens wide, and the Cathedral of Ash finale is three: the camera follows the order, nobody can run off the edge of the screen, and candle checkpoints bring fallen doctors back nearby. Every room is checked by a bot crew with 2, 3, 4 and 6 doctors, so any group size can clear it.

- **The Crypt (1–6):** stacking on hats, pressure stones, the reliquary, the chain lift, levers and a spiked trench.
- **The Belfry (7–12):** bone drums that bounce you high when you hold jump, and gates that need stones held on both sides.
- **The Ossuary (13–18):** coffins to push into steps or onto stones, and a weighing scale that lifts one side.
- **The Armory (19–24):** bell cannons fired from a fuse stone, hourglass gates and fire braziers.
- **The Catacombs (25–30):** ghost stones that are solid only in lantern light, mirrors you step through with ⬇, colored seals that open for one doctor each, rooms in total darkness, and the Cathedral of Ash finale.

![A seal opens only for the doctor of its color](docs/seals.png)

![A long room: the bell wall and beams in Toll the Bell](docs/long.png)

![Pushing the reliquary in the Cathedral of Ash](docs/cathedral.png)

## Extras

- **Hidden relics:** every room hides a golden relic that one doctor alone can't reach. Find them all for bragging rights and new looks.
- **Timer:** every room shows how long you've taken and a target time. Beat it for a gold candle 🕯 in the room list, which also keeps your best time. Turn on **Trial mode** in Settings and the room restarts when the candle burns out.
- **Looks:** 5 masks and 5 hats, unlocked under 🎭 Appearance. Clearing the Crypt, the Belfry and the Ossuary each unlocks one; hidden relics unlock the rest.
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

Rooms are built by `tools/build_levels.py`, which writes the `LEVELS` array in `index.html`. Each room is 17 rows tall and 30, 60 or 90 characters wide (one, two or three screens):

```
#  wall          S  spawn (6)       K  key           D  door
!  checkpoint    B  reliquary       c  coffin        E  lift (liftTo: row)
J  bone drum     X  spikes          F  brazier       @  bell cannon   f  fuse stone
p/q  stone, or a lever if listed in latch       P/Q  gates for p/q
h  hourglass stone (hourglass: seconds)          H  hourglass gate
O  lantern       g  ghost stone     m/n  mirror pair  1-6  colored seals
<  weigh pan     >  lifting pan     R  hidden relic (5 rows above a floor)
```

`tools/routes.js` holds a bot route for every room, and `tools/test_bots.py` plays each room with 2, 3, 4 and 6 doctors.
