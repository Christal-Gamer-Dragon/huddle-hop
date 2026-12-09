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
5. **Cathedral of Ash**: everything at once, plus a lever that stays thrown.

![Pushing the reliquary in the Cathedral of Ash](docs/cathedral.png)

## Under the hood

- One `index.html`, no build step, hosted on GitHub Pages.
- Online play is peer-to-peer over WebRTC using [PeerJS](https://peerjs.com/) and its free public matchmaking server. The host runs the game and sends the world state to the others about 30 times a second.
- Some very strict networks (some school or office Wi-Fi) block peer-to-peer connections. If a friend can't connect, try phone data or a home network.

## Adding rooms

Rooms are drawn as text in the `LEVELS` array near the top of `index.html`. Each one is 30 characters wide and 17 rows tall:

```
#  wall        S  spawn       K  key        D  door
B  reliquary chest (2×2, needs everyone to push)
E  lift (set liftTo: row it rises to)
p/q  floor button (or a lever, if listed in latch: ['q'])
P/Q  gate opened by the matching button or lever
```
