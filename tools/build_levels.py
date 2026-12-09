# Builds room maps for Plague & Pillar from simple placements and writes them into index.html.
# Legend: # wall  S spawn  K key  D door  R relic  B reliquary  c coffin  E lift  J bone drum  X spikes  F brazier
#         p/q plates (P/Q gates)  h hourglass plate (H gates)  f cannon fuse  @ bell cannon  O lantern  g ghost ledge
#         m/n mirror pair  1-6 colored seals  < > counterweight pans
import json, re, sys

def room(cols=30):
    g = [['.'] * cols for _ in range(17)]
    for c in range(cols): g[0][c] = g[16][c] = '#'
    for r in range(17): g[r][0] = g[r][cols - 1] = '#'
    return g
def widen(old, cols=60):
    # an old one-screen map becomes the first screen of a longer room; its east wall is opened
    g = room(cols)
    for r in range(17):
        for c in range(30): g[r][c] = old[r][c]
    for r in range(1, 16): g[r][29] = '.'
    return g
import os
HAND = json.load(open(os.path.join(os.path.dirname(os.path.abspath(globals().get('__file__', 'build_levels.py'))), 'hand_rooms.json')))
def hand(i): return [list(r) for r in HAND[i]['map']]
def fill(g, c0, c1, r0, r1, ch='#'):
    for r in range(r0, r1 + 1):
        for c in range(c0, c1 + 1): g[r][c] = ch
def put(g, c, r, ch): g[r][c] = ch
def spawns(g, c0, r):
    for k in range(6): g[r][c0 + k] = 'S'
def rows(g): return [''.join(r) for r in g]

ROOMS = []
def add(name, hint, g, at=None, **meta):
    m = rows(g)
    assert len(m) == 17 and all(len(r) == len(m[0]) for r in m) and len(m[0]) in (30, 60, 90), name
    assert sum(r.count('S') for r in m) == 6, name
    room_ = dict(name=name, hint=hint, map=m, **meta)
    if at is None: ROOMS.append(room_)
    else: HAND[at] = room_

# ================= LONG ROOMS OF THE CRYPT =================
# ---------------- 2 · The Portcullis (two screens) ----------------
g = widen(hand(1))
put(g, 21, 15, '.'); put(g, 25, 12, '.'); put(g, 27, 8, '.'); fill(g, 24, 28, 13, 15, '.')
for c in range(22, 28): put(g, c, 15, '!')
put(g, 30, 15, 'q'); fill(g, 34, 34, 1, 9); fill(g, 34, 34, 10, 15, 'Q')
fill(g, 37, 39, 14, 14); put(g, 38, 13, 'q')                       # the far stone sits on a low slab
for c in range(42, 48): put(g, c, 15, '!')
put(g, 49, 15, 'D'); fill(g, 52, 58, 13, 15); put(g, 55, 12, 'K'); put(g, 54, 8, 'R')
add('The Portcullis', HAND[1]['hint'] + ' The second gate’s far stone sits up on a slab.', g, at=1)

# ---------------- 4 · The Bell Tower (two screens) ----------------
g = widen(hand(3))
put(g, 26, 4, '.'); fill(g, 8, 40, 5, 5); fill(g, 29, 29, 6, 15)  # the high walkway runs on into the next hall
for c in range(32, 38): put(g, c, 4, '!')
put(g, 48, 14, 'B'); fill(g, 54, 58, 12, 15); put(g, 56, 11, 'D')
add('The Bell Tower', 'The chain lift rises only when the whole order is aboard. Then drop down and push the reliquary to the last ledge together.', g, at=3, liftTo=5)

# ---------------- 6 · The Sepulchre (two screens) ----------------
g = room(60)
fill(g, 1, 11, 13, 15); fill(g, 16, 58, 13, 15)          # two floors with a trench between
fill(g, 12, 15, 15, 15, 'X')                             # spikes in the trench
fill(g, 24, 26, 10, 10); put(g, 25, 9, 'K')              # key on a floating slab
put(g, 8, 11, 'B'); put(g, 2, 8, 'R')
for c in range(28, 34): put(g, c, 12, '!')
put(g, 36, 12, 'p'); fill(g, 40, 40, 1, 6); fill(g, 40, 40, 7, 12, 'P'); put(g, 43, 12, 'p')
for c in range(46, 52): put(g, c, 12, 'E')               # the lift up to the high door
fill(g, 52, 58, 5, 12); put(g, 56, 4, 'D')
spawns(g, 2, 12)
add('The Sepulchre', 'Too wide to jump: tip the reliquary into the spiked trench and walk across. Then the stones, and the lift waits for everyone.', g, liftTo=5)

# ---------------- 7 · Drumroll (Belfry) ----------------
g = room()
fill(g, 18, 28, 12, 15)                                  # high shelf, 4 tiles
fill(g, 1, 4, 13, 15)                                    # key ledge, 3 tiles
put(g, 2, 12, 'K'); put(g, 16, 15, 'J'); put(g, 17, 15, 'J'); put(g, 26, 11, 'D'); put(g, 22, 7, 'R')
spawns(g, 7, 15)
add('Drumroll', 'Hold jump as you land on a bone drum to bounce high. Everyone bounces up to the door.', g)

# ---------------- 8 · Toll the Bell (two screens) ----------------
g = room(60)
fill(g, 1, 3, 13, 15); put(g, 2, 12, 'K')
fill(g, 20, 20, 1, 9); fill(g, 20, 20, 10, 15, 'Q')
spawns(g, 4, 15); put(g, 10, 15, 'J'); fill(g, 11, 14, 15, 15, 'X')
put(g, 16, 15, 'q'); put(g, 22, 15, 'q'); put(g, 28, 11, 'R')
for c in range(23, 29): put(g, c, 15, '!')
put(g, 33, 15, 'J'); fill(g, 34, 36, 12, 15)                       # bounce up onto the bell wall
fill(g, 37, 49, 15, 15, 'X')                                       # spikes under the bell beams
fill(g, 39, 41, 12, 12); fill(g, 44, 46, 12, 12)                   # beams with short gaps
fill(g, 49, 58, 12, 15); put(g, 56, 11, 'D')
add('Toll the Bell', 'Spikes are too wide to jump, so bounce over them. Take turns on the stones, then bounce onto the bell wall and cross the beams.', g)

# ---------------- 9 · The Rafters ----------------
g = room()
fill(g, 9, 20, 15, 15, 'X')                              # spiked floor under the rafters
fill(g, 10, 13, 11, 11); fill(g, 16, 19, 11, 11)         # rafters
fill(g, 16, 17, 8, 8); put(g, 16, 7, 'K')                # perch above the second rafter
put(g, 8, 15, 'J'); put(g, 27, 15, 'D'); put(g, 24, 11, 'R')
spawns(g, 1, 15)
add('The Rafters', 'Bounce up to the rafters and hop across. The key is one hat higher.', g)

# ---------------- 10 · Double Bounce (two screens) ----------------
g = room(60)
fill(g, 1, 2, 13, 15); put(g, 1, 12, 'K')
fill(g, 12, 19, 12, 15)                                  # ledge A (4 tall)
fill(g, 20, 36, 7, 15)                                   # ledge B (9 tall), running on as a high walk
put(g, 10, 15, 'J'); put(g, 18, 11, 'J')
fill(g, 21, 21, 1, 3); fill(g, 21, 21, 4, 6, 'P')        # gate on ledge B
put(g, 14, 11, 'p'); put(g, 24, 6, 'p'); put(g, 13, 7, 'R')
for c in range(30, 36): put(g, c, 6, '!')
put(g, 40, 15, 'q'); fill(g, 46, 46, 1, 9); fill(g, 46, 46, 10, 15, 'Q'); put(g, 50, 15, 'q')
put(g, 54, 15, 'J'); fill(g, 55, 58, 12, 15); put(g, 57, 11, 'D')
spawns(g, 3, 15)
add('Double Bounce', 'Two drums, two stones. Hold the gate from below until a friend holds it from above. Then drop down: two more stones, one more drum.', g)

# ---------------- 11 · The Cracked Bell ----------------
g = room()
fill(g, 10, 10, 1, 9); fill(g, 10, 10, 10, 15, 'P')     # gate 1
fill(g, 20, 20, 1, 9); fill(g, 20, 20, 10, 15, 'Q')      # gate 2
put(g, 7, 15, 'p'); put(g, 11, 15, 'p'); put(g, 19, 15, 'q'); put(g, 22, 15, 'q')
fill(g, 14, 15, 15, 15, 'X')                             # spike patch to hop
fill(g, 17, 18, 13, 13); put(g, 17, 12, 'K')             # floating key perch (walk under it)
fill(g, 24, 25, 15, 15, 'X')
spawns(g, 1, 15); put(g, 27, 15, 'D'); put(g, 12, 11, 'R')
add('The Cracked Bell', 'Two gates, four stones. Pass each other through, one stone at a time.', g)

# ---------------- 12 · Belfry Summit (two screens) ----------------
g = room(60)
fill(g, 8, 38, 9, 9)                                     # mid floor, running on into the next hall
for c in range(2, 8): put(g, c, 15, 'E')                 # lift up to the mid floor
fill(g, 11, 12, 8, 8, 'X'); fill(g, 15, 16, 8, 8, 'X')   # spikes on the mid floor
fill(g, 23, 25, 6, 6); put(g, 24, 5, 'K')                # key on a floating slab
put(g, 27, 4, 'R')
for c in range(30, 36): put(g, c, 8, '!')
fill(g, 29, 58, 9, 15)                                   # solid ground under the second hall
put(g, 38, 8, 'J')                                       # drum at the end of the mid floor
fill(g, 40, 45, 6, 6); put(g, 45, 5, 'J')                # a high beam with a second drum
fill(g, 46, 58, 3, 3); put(g, 56, 2, 'D')                # the summit
spawns(g, 10, 15)
add('Belfry Summit', 'The lift waits for everyone. Then bounce from drum to drum up to the summit.', g, liftTo=9)

# ================= THE OSSUARY =================
# ---------------- 13 · The Bone Yard ----------------
g = room()
fill(g, 18, 28, 12, 15); put(g, 23, 11, 'K')             # key ledge, 4 tiles: a stack alone falls short
put(g, 10, 15, 'c'); put(g, 1, 15, 'D'); put(g, 27, 7, 'R')
spawns(g, 2, 15)
add('The Bone Yard', 'A coffin is one tile tall. Push it to the ledge, stand on it, and climb a friend from there.', g)

# ---------------- 14 · Pallbearers (two screens) ----------------
g = room(60)
put(g, 8, 15, 'c'); put(g, 11, 15, 'p'); fill(g, 12, 12, 14, 15)          # coffin, stone, low wall
fill(g, 15, 15, 1, 8); fill(g, 15, 15, 9, 15, 'P')                        # gate 1
put(g, 18, 15, 'c'); put(g, 21, 15, 'q'); fill(g, 22, 22, 14, 15)        # coffin, stone, low wall
fill(g, 25, 25, 1, 8); fill(g, 25, 25, 9, 15, 'Q')                        # gate 2
put(g, 19, 11, 'R')
for c in range(30, 36): put(g, c, 15, '!')
put(g, 36, 15, 'c'); put(g, 40, 15, 'c')
for c in range(43, 46): put(g, c, 16, '<')                                 # weigh pan
put(g, 46, 15, '#')                                                        # stop for the coffins
for c in range(48, 51): put(g, c, 16, '>')                                 # lifting pan
fill(g, 51, 58, 12, 15); put(g, 56, 11, 'D')
spawns(g, 1, 15)
add('Pallbearers', 'Coffins can hold a stone down for you. Push each one against the low wall. Two more coffins tip the scale at the end.', g)

# ---------------- 15 · Balance of Souls ----------------
g = room()
put(g, 7, 15, 'c'); put(g, 10, 15, 'c')
for c in range(12, 15): put(g, c, 16, '<')                                 # weigh pan
for c in range(17, 20): put(g, c, 16, '>')                                 # lifting pan
fill(g, 20, 28, 12, 15); put(g, 26, 11, 'D'); put(g, 24, 7, 'R')
spawns(g, 1, 15)
add('Balance of Souls', 'The right pan lifts one doctor while the left pan is heavier. Coffins count.', g)

# ---------------- 16 · Coffin Steps (two screens) ----------------
g = room(60)
fill(g, 9, 10, 13, 15); fill(g, 19, 20, 13, 15)                           # two walls, 3 tiles
put(g, 7, 15, 'c'); put(g, 14, 15, 'c')
fill(g, 15, 16, 12, 12); put(g, 15, 11, 'K')                              # key perch over the middle
put(g, 24, 11, 'R')
for c in range(22, 28): put(g, c, 15, '!')
put(g, 31, 15, 'c'); fill(g, 34, 40, 13, 15); put(g, 36, 12, 'c')         # a coffin step up to a shelf with a coffin on it
put(g, 41, 15, 'p'); fill(g, 44, 44, 1, 9); fill(g, 44, 44, 10, 15, 'P')  # shove the shelf coffin down onto the stone
put(g, 52, 15, 'D')
spawns(g, 1, 15)
add('Coffin Steps', 'Push a coffin against each wall to make a step. The key needs a coffin and a friend. At the end, shove a coffin off the shelf onto the stone.', g)

# ---------------- 17 · Tipping Point ----------------
g = room()
put(g, 8, 14, 'B')
for c in range(11, 14): put(g, c, 16, '<')
put(g, 14, 15, 'c')
for c in range(16, 19): put(g, c, 16, '>')
fill(g, 19, 28, 10, 15); put(g, 26, 9, 'D'); put(g, 24, 5, 'R')
spawns(g, 1, 15)
add('Tipping Point', 'Only the reliquary and a coffin together tip the scale far enough.', g, panRange=4)

# ---------------- 18 · The Charnel House (two screens) ----------------
g = room(60)
put(g, 8, 15, 'c'); put(g, 11, 15, 'p'); fill(g, 12, 12, 14, 15)
fill(g, 14, 14, 1, 8); fill(g, 14, 14, 9, 15, 'P')
put(g, 17, 15, 'c'); put(g, 21, 15, '#')                                  # a stub stops the coffin under the slab
fill(g, 21, 28, 12, 12); put(g, 25, 11, 'K'); put(g, 26, 7, 'R')        # key on a floating slab
for c in range(30, 36): put(g, c, 15, '!')
put(g, 37, 14, 'B'); put(g, 41, 15, 'c')
for c in range(44, 47): put(g, c, 16, '<')
put(g, 47, 15, '#')
for c in range(49, 52): put(g, c, 16, '>')
fill(g, 52, 58, 11, 15); put(g, 56, 10, 'D')
spawns(g, 1, 15)
add('The Charnel House', 'A coffin for the stone, a coffin for the climb. Then the reliquary and a coffin together tip the great scale.', g, panRange=4)

# ================= THE ARMORY =================
# ---------------- 19 · The Powder Room ----------------
g = room()
put(g, 1, 15, 'f'); put(g, 3, 15, 'c'); put(g, 5, 15, '@')
fill(g, 12, 16, 15, 15, 'X'); put(g, 26, 15, 'D'); put(g, 22, 11, 'R')
spawns(g, 6, 15)
add('The Powder Room', 'Climb into the bell cannon with ⬇. A friend on the fuse stone fires it. The last one shoves the coffin onto the stone.', g)

# ---------------- 20 · Fire at Will (two screens) ----------------
g = room(60)
put(g, 7, 15, 'h')
for c in (9, 13, 17): put(g, c, 15, 'F')
fill(g, 19, 19, 1, 9); fill(g, 19, 19, 10, 15, 'H')
fill(g, 26, 28, 13, 13); put(g, 27, 12, 'K'); put(g, 21, 11, 'R')       # key on a floating slab
for c in range(30, 36): put(g, c, 15, '!')
put(g, 36, 15, 'F')
fill(g, 38, 38, 14, 15); put(g, 39, 15, 'f'); put(g, 41, 15, 'c'); put(g, 43, 15, '@')
fill(g, 47, 54, 15, 15, 'X'); put(g, 57, 15, 'D')
spawns(g, 1, 15)
add('Fire at Will', 'The hourglass stone opens the gate for a few seconds. Hop the braziers and hurry. Then the bell cannon: the last one shoves the coffin onto the fuse.', g, hourglass=7, fireCycle=2.4)

# ---------------- 21 · The Last Grain ----------------
g = room()
fill(g, 1, 2, 13, 15); put(g, 1, 12, 'K')
put(g, 10, 15, 'h'); fill(g, 13, 14, 14, 15); fill(g, 18, 19, 15, 15, 'X'); put(g, 21, 15, 'h')
fill(g, 22, 22, 1, 9); fill(g, 22, 22, 10, 15, 'H')
put(g, 27, 15, 'D'); put(g, 7, 11, 'R')
spawns(g, 3, 15)
add('The Last Grain', 'Five seconds of sand. Step on the second hourglass on the way to buy more time.', g, hourglass=5)

# ---------------- 22 · The Gauntlet (two screens) ----------------
g = room(60)
put(g, 8, 15, 'F'); put(g, 12, 15, 'J')
fill(g, 14, 22, 11, 11)                                  # walkway
put(g, 19, 6, 'q')                                       # lever hanging above the walkway: stack and jump to hit it
put(g, 16, 10, 'K'); put(g, 16, 15, 'F')
fill(g, 25, 25, 1, 9); fill(g, 25, 25, 10, 15, 'Q')
put(g, 5, 11, 'R')
for c in range(28, 34): put(g, c, 15, '!')
put(g, 35, 15, 'h')
for c in (38, 42, 46): put(g, c, 15, 'F')
fill(g, 49, 49, 1, 9); fill(g, 49, 49, 10, 15, 'H')
put(g, 56, 15, 'D')
spawns(g, 1, 15)
add('The Gauntlet', 'Two doctors bounce up to the walkway. One stands on the other and jumps to pull the hanging lever. Then run the braziers before the sand runs out.', g, latch=['q'], fireCycle=2.4, hourglass=9)

# ---------------- 23 · Volley ----------------
g = room()
fill(g, 7, 11, 14, 15)                                   # raised gun deck (2 tiles)
put(g, 8, 13, 'c'); put(g, 9, 13, 'f'); put(g, 11, 13, '@')
fill(g, 12, 22, 15, 15, 'X')                             # long spiked moat
put(g, 27, 15, 'D'); put(g, 25, 11, 'R')
spawns(g, 1, 15)
add('Volley', 'Fire from the gun deck to clear the long moat. A coffin lights the fuse for the last doctor.', g)

# ---------------- 24 · The Siege Gate (two screens) ----------------
g = room(60)
put(g, 7, 15, 'h'); put(g, 8, 15, 'F'); put(g, 12, 15, 'F')
fill(g, 13, 13, 1, 9); fill(g, 13, 13, 10, 15, 'H')
put(g, 14, 15, 'f'); put(g, 18, 15, 'c'); put(g, 21, 15, '@')
fill(g, 22, 25, 15, 15, 'X')
fill(g, 26, 27, 11, 11); put(g, 26, 6, 'R')
for c in range(28, 31): put(g, c, 15, '!')
fill(g, 33, 33, 14, 15); put(g, 34, 15, 'f'); put(g, 36, 15, 'c'); put(g, 38, 15, '@')
fill(g, 40, 49, 15, 15, 'X')
put(g, 52, 11, 'q'); fill(g, 57, 57, 1, 9); fill(g, 57, 57, 10, 15, 'Q')
put(g, 58, 15, 'D')
spawns(g, 1, 15)
add('The Siege Gate', 'Beat the hourglass past the braziers, then fire the whole order over the moat. Twice. Then lift a friend to the hanging lever.', g, hourglass=8, fireCycle=2.4, latch=['q'])

# ================= THE CATACOMBS =================
# ---------------- 25 · Lantern Light ----------------
g = room()
fill(g, 1, 7, 13, 15); fill(g, 20, 28, 13, 15)          # two floors over a spiked pit
for c in range(8, 20): put(g, c, 13, 'g'); put(g, c, 15, 'X')
put(g, 7, 12, 'O'); put(g, 24, 12, 'K'); put(g, 27, 12, 'D'); put(g, 22, 8, 'R')
spawns(g, 1, 12)
add('Lantern Light', 'Ghost stones are only solid in lantern light. Whoever holds the lantern leads, and everyone stays close.', g)

# ---------------- 26 · The Looking Glass (two screens) ----------------
g = room(60)
fill(g, 15, 15, 1, 9); fill(g, 15, 15, 10, 15, 'P')     # the wall that splits the hall, gate at the bottom
fill(g, 1, 3, 13, 15); put(g, 2, 12, 'm')               # mirror on a ledge by the west wall (needs a stack)
put(g, 17, 15, 'n'); put(g, 23, 15, 'p')
fill(g, 25, 28, 13, 13); put(g, 27, 12, 'K'); put(g, 22, 11, 'R')       # key on a floating slab
fill(g, 30, 31, 14, 15); fill(g, 32, 35, 13, 15)         # steps up to the lantern
for c in range(32, 35): put(g, c, 12, '!')
put(g, 35, 12, 'O')
for c in range(36, 46): put(g, c, 13, 'g'); put(g, c, 15, 'X')
fill(g, 46, 58, 13, 15); put(g, 56, 12, 'D')
spawns(g, 5, 15)
add('The Looking Glass', 'Lift a friend to the mirror and press ⬇ to step through. The stone on the far side opens the wall. Then cross the ghost stones by lantern light.', g)

# ---------------- 27 · Seven Seals ----------------
g = room()
def alcove(g, c, r, inside):                             # wall, prize, seal facing right, under a roof
    put(g, c, r, '#'); put(g, c + 1, r, inside); fill(g, c, c + 2, r - 1, r - 1)
alcove(g, 8, 15, 'p'); put(g, 10, 15, '1')
fill(g, 13, 13, 1, 9); fill(g, 13, 13, 10, 15, 'P')
alcove(g, 15, 15, 'q'); put(g, 17, 15, '2')
fill(g, 20, 20, 1, 9); fill(g, 20, 20, 10, 15, 'Q')
alcove(g, 22, 15, 'K'); put(g, 24, 15, '3')
put(g, 27, 15, 'D'); put(g, 23, 9, 'R')
spawns(g, 1, 15)
add('Seven Seals', 'A seal opens only for the doctor of its color. Each one holds a lever, or the key.', g, latch=['p', 'q'])

# ---------------- 28 · Hall of Mirrors (two screens) ----------------
g = room(60)
fill(g, 1, 3, 13, 15); put(g, 2, 12, 'm')               # mirror ledge by the west wall
fill(g, 12, 12, 1, 9); fill(g, 12, 12, 10, 15, 'H')      # hourglass gate
put(g, 13, 8, '#'); fill(g, 16, 28, 8, 8)                # gallery with a drop hole at 14-15
put(g, 20, 7, 'n'); fill(g, 26, 28, 6, 6); put(g, 26, 7, '2'); put(g, 27, 7, 'h'); fill(g, 29, 29, 1, 8)
fill(g, 26, 28, 13, 13); put(g, 27, 12, 'K'); put(g, 18, 11, 'R')       # key on a floating slab
for c in range(30, 36): put(g, c, 15, '!')
def alcove(g, c, r, inside):                             # wall, prize, seal facing right, under a roof
    put(g, c, r, '#'); put(g, c + 1, r, inside); fill(g, c, c + 2, r - 1, r - 1)
alcove(g, 37, 15, 'p'); put(g, 39, 15, '1')
fill(g, 42, 42, 1, 9); fill(g, 42, 42, 10, 15, 'P')
alcove(g, 45, 15, 'q'); put(g, 47, 15, '3')
fill(g, 50, 50, 1, 9); fill(g, 50, 50, 10, 15, 'Q')
put(g, 55, 15, 'D')
spawns(g, 4, 15)
add('Hall of Mirrors', 'Only one color may reach the hourglass. Lift that doctor to the mirror, then run when the sand falls. Two more seals wait beyond.', g, hourglass=9, latch=['p', 'q'])

# ---------------- 29 · Into the Dark ----------------
g = room()
fill(g, 1, 7, 13, 15); fill(g, 13, 28, 13, 15)
for c in range(8, 13): put(g, c, 13, 'g'); put(g, c, 15, 'X')
put(g, 7, 12, 'O'); put(g, 17, 12, 'c'); put(g, 19, 12, 'p')
fill(g, 20, 20, 1, 8); fill(g, 20, 20, 9, 12, 'P')
put(g, 25, 12, 'D'); fill(g, 27, 28, 10, 12); put(g, 27, 9, 'K'); put(g, 24, 8, 'R')
spawns(g, 1, 12)
add('Into the Dark', 'No light but the lantern. Cross together, then push the coffin onto the stone to hold the gate.', g, dark=True)

# ---------------- 30 · Cathedral of Ash (three screens) ----------------
g = room(90)
fill(g, 1, 88, 13, 15)
alcove(g, 7, 12, 'p'); put(g, 9, 12, '1')
fill(g, 12, 12, 1, 6); fill(g, 12, 12, 7, 12, 'P')
put(g, 13, 12, 'O')
for c in range(14, 20): put(g, c, 13, 'g'); put(g, c, 14, '.'); put(g, c, 15, 'X')
put(g, 21, 12, 'c'); put(g, 23, 12, 'q')
fill(g, 24, 24, 1, 8); fill(g, 24, 24, 9, 12, 'Q')
put(g, 25, 12, 'J'); fill(g, 26, 31, 9, 12); put(g, 26, 8, 'K'); put(g, 27, 4, 'R')   # the drum ledge runs on as a high walk
for c in range(33, 36): put(g, c, 12, '!')
fill(g, 37, 38, 10, 10); put(g, 37, 9, 'm')               # mirror on a floating slab (needs a stack)
fill(g, 41, 41, 1, 9); fill(g, 41, 41, 10, 12, 'H')       # an hourglass gate across the nave
put(g, 43, 12, 'n')
alcove(g, 55, 12, 'h'); put(g, 57, 12, '2')               # the hourglass behind the second seal
for c in range(61, 67): put(g, c, 12, '!')
put(g, 68, 12, 'F')                                      # an ever-burning brazier
fill(g, 70, 70, 11, 12); put(g, 71, 12, 'f'); put(g, 73, 12, 'c'); put(g, 75, 12, '@')
fill(g, 77, 85, 12, 12, 'X')                             # the last moat
put(g, 87, 12, 'D')
spawns(g, 1, 12)
add('Cathedral of Ash', 'Everything you have learned, one last time: the seal, the lantern, the coffin, the drum, the mirror, the hourglass and the bell cannon.', g, latch=['p'], dark=True, hourglass=9)

if __name__ == '__main__':
    path = '/home/claude/huddle-hop/index.html'
    s = open(path).read()
    start = s.index('const LEVELS = [')
    end = s.index('];\n', s.index('function parseLevel') - 400) + 3
    assert s.index('function parseLevel') > end
    def js(room):
        meta = {k: v for k, v in room.items() if k not in ('name', 'hint', 'map')}
        extra = ''.join(f', {k}: {json.dumps(v)}' for k, v in meta.items())
        lines = ',\n'.join(f"    '{r}'" for r in room['map'])
        return f"  {{ name: {json.dumps(room['name'], ensure_ascii=False)}, hint: {json.dumps(room['hint'], ensure_ascii=False)}{extra}, map: [\n{lines}] }}"
    allr = HAND + ROOMS
    # target times: generous enough for a group that knows the room, tight enough to chase a gold candle
    PAR = [60, 90, 60, 90, 75, 90, 90, 165, 120, 165, 60, 165, 60, 135, 105, 105, 120, 150, 75, 105, 45, 75, 75, 150, 45, 75, 75, 105, 45, 225]
    for r_, par_ in zip(allr, PAR): r_['par'] = par_
    s = s[:start] + 'const LEVELS = [\n' + ',\n'.join(js(r) for r in allr) + ',\n];\n' + s[end:]
    open(path, 'w').write(s)
    print('rooms written:', len(allr), 'long:', [i + 1 for i, r in enumerate(allr) if len(r['map'][0]) > 30])
