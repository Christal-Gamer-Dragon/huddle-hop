# Huddle Hop

A tiny online co-op puzzle platformer for 2–4 friends. Stack on each other's heads, push heavy crates together, ride a lift that only moves when the whole crew is aboard, and get everyone through the door.

**▶ Play:** https://christal-gamer-dragon.github.io/huddle-hop/

## How to play with friends

1. One person opens the game and taps **Host a room**. A 4-letter room code appears.
2. Tap **Copy invite link** (or **Share…** on a phone) and send it to your friends.
3. Friends open the link and tap **Join**. Up to 4 players can join a room.
4. The host taps **Start**.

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

1. **Lend a Hand**: stack up to reach the key.
2. **Hold the Gate**: buttons only hold the gate while someone stands on them.
3. **Heavy Lifting**: the crate needs everyone pushing at once.
4. **All Aboard**: the lift rises only when the whole crew is riding.
5. **Grand Finale**: everything at once, plus a lever that stays on.

## Under the hood

- One `index.html`, no build step, hosted on GitHub Pages.
- Online play is peer-to-peer over WebRTC using [PeerJS](https://peerjs.com/) and its free public matchmaking server. The host runs the game and sends the world state to the others about 30 times a second.
- Some very strict networks (some school or office Wi-Fi) block peer-to-peer connections. If a friend can't connect, try phone data or a home network.

## Adding rooms

Rooms are drawn as text in the `LEVELS` array near the top of `index.html`. Each one is 30 characters wide and 17 rows tall:

```
#  wall        S  spawn       K  key        D  door
B  heavy crate (2×2, needs everyone to push)
E  lift (set liftTo: row it rises to)
p/q  floor button (or a lever, if listed in latch: ['q'])
P/Q  gate opened by the matching button or lever
```
