# Builds room maps for Plague & Pillar from simple placements and writes them into index.html.
# Legend: # wall  S spawn  K key  D door  R relic  B reliquary  c coffin  E lift  J bone drum  X spikes  F brazier
#         p/q plates (P/Q gates)  h hourglass plate (H gates)  f cannon fuse  @ bell cannon  O lantern  g ghost ledge
#         m/n mirror pair  1-6 colored seals  < > counterweight pans
import json, re, sys

def room():
    g = [['.'] * 30 for _ in range(17)]
    for c in range(30): g[0][c] = g[16][c] = '#'
    for r in range(17): g[r][0] = g[r][29] = '#'
    return g
def fill(g, c0, c1, r0, r1, ch='#'):
    for r in range(r0, r1 + 1):
        for c in range(c0, c1 + 1): g[r][c] = ch
def put(g, c, r, ch): g[r][c] = ch
def spawns(g, c0, r):
    for k in range(6): g[r][c0 + k] = 'S'
def rows(g): return [''.join(r) for r in g]

ROOMS = []
def add(name, hint, g, **meta):
    m = rows(g)
    assert len(m) == 17 and all(len(r) == 30 for r in m)
    assert sum(r.count('S') for r in m) == 6, name
    ROOMS.append(dict(name=name, hint=hint, map=m, **meta))

# ---------------- 6 · The Sepulchre (end of the Crypt) ----------------
g = room()
fill(g, 1, 11, 13, 15); fill(g, 16, 28, 13, 15)          # two floors with a trench between
fill(g, 12, 15, 15, 15, 'X')                             # spikes in the trench
fill(g, 24, 28, 10, 12)                                  # key ledge
put(g, 26, 9, 'K'); put(g, 8, 11, 'B'); put(g, 19, 12, 'D'); put(g, 2, 8, 'R')
spawns(g, 2, 12)
add('The Sepulchre', 'Too wide to jump. Tip the reliquary into the spiked trench and walk across it.', g)

# ---------------- 7 · Drumroll (Belfry) ----------------
g = room()
fill(g, 18, 28, 12, 15)                                  # high shelf, 4 tiles
fill(g, 1, 4, 13, 15)                                    # key ledge, 3 tiles
put(g, 2, 12, 'K'); put(g, 16, 15, 'J'); put(g, 17, 15, 'J'); put(g, 26, 11, 'D'); put(g, 22, 7, 'R')
spawns(g, 7, 15)
add('Drumroll', 'Hold jump as you land on a bone drum to bounce high. Everyone bounces up to the door.', g)

# ---------------- 8 · Toll the Bell ----------------
g = room()
fill(g, 1, 3, 13, 15); put(g, 2, 12, 'K')
fill(g, 20, 20, 1, 9); fill(g, 20, 20, 10, 15, 'Q')
spawns(g, 4, 15); put(g, 10, 15, 'J'); fill(g, 11, 14, 15, 15, 'X')
put(g, 16, 15, 'q'); put(g, 22, 15, 'q'); put(g, 26, 15, 'D'); put(g, 28, 11, 'R')
add('Toll the Bell', 'Spikes are too wide to jump, so bounce over them. Then take turns on the stones.', g)

# ---------------- 9 · The Rafters ----------------
g = room()
fill(g, 9, 20, 15, 15, 'X')                              # spiked floor under the rafters
fill(g, 10, 13, 11, 11); fill(g, 16, 19, 11, 11)         # rafters
fill(g, 16, 17, 8, 8); put(g, 16, 7, 'K')                # perch above the second rafter
put(g, 8, 15, 'J'); put(g, 27, 15, 'D'); put(g, 24, 11, 'R')
spawns(g, 1, 15)
add('The Rafters', 'Bounce up to the rafters and hop across. The key is one hat higher.', g)

# ---------------- 10 · Double Bounce ----------------
g = room()
fill(g, 1, 2, 13, 15); put(g, 1, 12, 'K')
fill(g, 12, 19, 12, 15)                                  # ledge A (4 tall)
fill(g, 20, 28, 7, 15)                                   # ledge B (9 tall)
put(g, 10, 15, 'J'); put(g, 18, 11, 'J')
fill(g, 21, 21, 1, 3); fill(g, 21, 21, 4, 6, 'P')        # gate on ledge B
put(g, 14, 11, 'p'); put(g, 24, 6, 'p'); put(g, 27, 6, 'D'); put(g, 13, 7, 'R')
spawns(g, 3, 15)
add('Double Bounce', 'Two drums, two stones. Hold the gate from below until a friend holds it from above.', g)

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

# ---------------- 12 · Belfry Summit ----------------
g = room()
fill(g, 8, 28, 9, 9)                                     # mid floor
for c in range(2, 8): put(g, c, 15, 'E')                 # lift up to the mid floor
fill(g, 11, 12, 8, 8, 'X'); fill(g, 15, 16, 8, 8, 'X')   # spikes on the mid floor
fill(g, 23, 25, 6, 8); put(g, 24, 5, 'K')                # key block (3 tall)
put(g, 20, 8, 'J')                                       # drum beside the summit
fill(g, 12, 18, 4, 4); put(g, 13, 3, 'D')                # summit ledge with the door
put(g, 27, 4, 'R')
spawns(g, 10, 15)
add('Belfry Summit', 'The lift waits for everyone. Then bounce to the summit.', g, liftTo=9)

if __name__ == '__main__':
    path = '/home/claude/huddle-hop/index.html'
    s = open(path).read()
    start = s.index('const LEVELS = [')
    end = s.index('];\n', s.index("name: 'The Chapter House'"))
    head = s[start:end]
    # keep the first five rooms exactly as they are, append the generated ones
    body = head.rstrip().rstrip(',')
    def js(room):
        meta = {k: v for k, v in room.items() if k not in ('name', 'hint', 'map')}
        extra = ''.join(f', {k}: {json.dumps(v)}' for k, v in meta.items())
        lines = ',\n'.join(f"    '{r}'" for r in room['map'])
        return f"  {{ name: {json.dumps(room['name'])}, hint: {json.dumps(room['hint'])}{extra}, map: [\n{lines}] }}"
    # drop previously generated rooms (anything after The Chapter House)
    cut = body.index("name: 'The Chapter House'")
    cut_end = body.index(']', body.index('map: [', cut)) + 1
    cut_end = body.index('}', cut_end) + 1
    base = body[:cut_end]
    new = base + ',\n' + ',\n'.join(js(r) for r in ROOMS) + ',\n'
    s = s[:start] + new + s[end:]
    open(path, 'w').write(s)
    print('rooms written:', 5 + len(ROOMS))
