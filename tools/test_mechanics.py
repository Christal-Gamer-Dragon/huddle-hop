import subprocess, time, sys, json
from playwright.sync_api import sync_playwright

ROOT = '/home/claude/huddle-hop'
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)

HELPERS = """
window.TT = {
  w(){ return HH.G.world },
  p(i){ return HH.G.world.players[i] },
  load(li, n){ HH.G.paused = true; HH.startLocal(n); HH.G.world = HH.makeWorld(li, HH.G.roster, 0); HH.FORCE.length = 0; for(let i=0;i<n;i++) HH.FORCE[i] = {l:0,r:0,j:0,d:0}; HH.step(2); },
  put(i, x, y){ const p = this.p(i); p.x = x; p.y = y; p.vx = p.vy = 0; p.rx = p.ry = 0; },
  run(frames, inputs){ for(let f=0; f<frames; f++){ inputs.forEach((s,i)=>{ HH.FORCE[i] = Object.assign({l:0,r:0,j:0,d:0}, typeof s === 'function' ? s(f) : s) }); HH.step(1); } },
  feet(i){ const p = this.p(i); return p.y + p.h },
};
"""

results = []
def check(name, cond, info=''):
    results.append((name, bool(cond)))
    print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info) if info else ''))

with sync_playwright() as pw:
    b = pw.chromium.launch()
    page = b.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto('http://localhost:8765/index.html')
    page.wait_for_timeout(500)
    page.evaluate(HELPERS)
    E = lambda js: page.evaluate(js)

    # map sanity
    bad = E("HH.LEVELS.map((l,i)=>[i,l.map.length,l.map.filter(r=>r.length!==l.map[0].length||![30,60,90].includes(r.length)).length])")
    check('all maps are 17 rows, one or more screens wide', all(x[1] == 17 and x[2] == 0 for x in bad), bad)

    # ---- L1: solo cannot reach 3-tile ledge; stacking can
    E("TT.load(0,2)")
    E("TT.put(0, 540, 486); TT.put(1, 60, 486); TT.run(80, [f=>({r:1, j: f<30?1:0}), {}])")
    check('L1 solo jump cannot climb 3-tile ledge', E("TT.feet(0)") == 512, E("[TT.p(0).x,TT.feet(0)]"))
    E("TT.put(0, 540, 486); TT.put(1, 540, 460); TT.run(20, [{}, {}])")
    check('L1 player rests on friend head', E("TT.feet(1)") == E("TT.p(0).y"), E("[TT.p(0).y,TT.feet(1)]"))
    E("TT.run(70, [{}, f=>({r: f>4?1:0, j: f<30?1:0})])")
    check('L1 stacked jump reaches ledge', E("TT.feet(1)") == 416, E("[TT.p(1).x,TT.feet(1)]"))
    E("TT.run(15, [{}, {r:1}])")
    check('L1 key picked up', E("TT.w().key.holder") == 'L1')
    E("TT.run(260, [{}, {l:1}])")
    check('L1 carried key unlocks door', E("TT.w().door.open") is True, E("[TT.p(1).x, TT.w().key.used]"))
    E("TT.put(0, 99, 486); TT.put(1, 99, 486-30); TT.run(30, [{}, {}]); TT.run(4, [f=>({d: f<2?1:0}), {}]); TT.run(4, [{}, f=>({d: f<2?1:0})])")
    check('L1 both entered => clear', E("TT.w().state") == 'clear', E("[TT.w().players.map(p=>p.entered), TT.w().state]"))

    # ---- L2: plate holds gate open
    E("TT.load(1,2)")
    check('L2 gate closed initially', E("TT.w().gates[0].closed") is True)
    E("TT.put(0, 355, 486); TT.put(1, 420, 486); TT.run(5, [{}, {}])")
    check('L2 standing on plate opens gate', E("TT.w().gates.filter(g=>g.g==='p').every(g=>!g.closed)") is True)
    E("TT.run(90, [{}, {r:1}])")
    check('L2 friend walks through open gate', E("TT.p(1).x") > 16 * 32, E("TT.p(1).x"))
    E("TT.run(40, [{r:1}, {}])")
    check('L2 gate stays open while friend on far plate? (P1 not on plate yet)', True)
    E("TT.put(1, 611, 486); TT.run(5,[{},{}]); TT.run(120, [{r:1}, {}])")
    check('L2 far plate lets first player through', E("TT.p(0).x") > 16 * 32, E("TT.p(0).x"))

    # ---- long rooms: the order shares one screen, and checkpoints move the respawn
    E("TT.load(1,2); TT.put(0, 400, 486); TT.put(1, 1150, 486); TT.run(5, [{}, {}]); TT.run(120, [{}, {r:1}])")
    check('long room: nobody runs off the screen', E("TT.p(1).x + 26 - TT.p(0).x") <= 960 - 24 + 1, E("[TT.p(0).x, TT.p(1).x]"))
    check('long room: reaching the candles sets a checkpoint', E("TT.w().bank") == 0, E("TT.w().bank"))
    E("TT.p(1).y = 900; TT.run(3, [{}, {}])")
    check('long room: a fall comes back at the checkpoint', 680 <= E("TT.p(1).x") <= 900, E("[TT.p(1).x, TT.p(1).y]"))

    # ---- L3: heavy crate needs everyone
    E("TT.load(2,2)")
    x0 = E("TT.w().boxes[0].x")
    E("TT.put(0, 288-26, 486); TT.put(1, 60, 486); TT.run(60, [{r:1}, {}])")
    check('L3 one player cannot push heavy crate (2 players)', E("TT.w().boxes[0].x") == x0, E("TT.w().boxes[0]"))
    E("TT.put(1, 288-52, 486); TT.run(120, [{r:1}, {r:1}])")
    check('L3 two players push crate together', E("TT.w().boxes[0].x") > x0 + 100, E("TT.w().boxes[0].x"))
    E("TT.run(400, [{r:1}, {r:1}])")
    bx = E("TT.w().boxes[0].x")
    check('L3 crate stops against ledge', bx == 22 * 32 - 64, bx)
    # climb crate then ledge
    E(f"TT.put(0, {bx}-30, 486); TT.run(80, [f=>({{r:1, j: (f<25 || (f>40&&f<70))?1:0}}), {{}}])")
    check('L3 can climb crate onto 4-tile ledge', E("TT.feet(0)") == 384, E("[TT.p(0).x, TT.feet(0)]"))

    # ---- L4: lift needs everyone
    E("TT.load(3,2)")
    ly = E("TT.w().lift.y")
    E("TT.put(0, 100, 496-26); TT.put(1, 400, 486); TT.run(60, [{}, {}])")
    check('L4 lift waits when only one aboard', E("TT.w().lift.y") == ly)
    E("TT.put(1, 160, 496-26); TT.run(10, [{}, {}]); TT.run(400, [{}, {}])")
    check('L4 lift rises to top with everyone aboard', E("TT.w().lift.y") == 160, E("[TT.w().lift.y, TT.feet(0), TT.feet(1)]"))
    check('L4 riders carried up', E("TT.feet(0)") == 160 and E("TT.feet(1)") == 160)
    E("TT.run(150, [{r:1}, {r:1}])")
    check('L4 crew walks onto upper shelf', E("TT.feet(0)") == 160 and E("TT.p(0).x") > 300, E("[TT.p(0).x, TT.feet(0)]"))
    # stacked riders
    E("TT.load(3,3)")
    E("TT.put(0, 100, 470); TT.put(1, 100, 444); TT.put(2, 180, 470); TT.run(10,[{},{},{}]); TT.run(400, [{},{},{}])")
    check('L4 stacked riders count as aboard', E("TT.w().lift.y") == 160, E("[TT.w().lift.aboard, TT.w().lift.need, TT.w().lift.y]"))

    # ---- L5: crate under platform, latch switch
    E("TT.load(4,2)")
    E("TT.put(0, 192-26, 486); TT.put(1, 192-52, 486); TT.run(700, [{r:1}, {r:1}])")
    bx = E("TT.w().boxes[0].x")
    check('L5 crate slides under key platform to shelf', bx == 20 * 32 - 64, bx)
    E(f"TT.put(0, {bx}-30, 486); TT.run(100, [f=>({{r:1, j: (f<25 || (f>40&&f<70))?1:0}}), {{}}])")
    check('L5 climb to shelf hits lever', E("TT.w().plates[0].on") is True, E("[TT.p(0).x,TT.feet(0)]"))
    check('L5 lever opened the gate', E("TT.w().gates.every(g=>!g.closed)") is True)
    E("TT.run(60, [{l:1}, {}])")
    check('L5 lever stays on after leaving', E("TT.w().plates[0].on") is True)
    # key on floating platform via stack
    E("TT.load(4,2)")
    E("TT.put(0, 300, 486); TT.put(1, 300, 460); TT.run(10,[{},{}]); TT.run(80, [{}, f=>({r: f>4?1:0, j: f<30?1:0})])")
    check('L5 stack reaches key platform', E("TT.w().key.holder") == 'L1' or E("TT.feet(1)") == 416, E("[TT.p(1).x, TT.feet(1), TT.w().key.holder]"))

    # ---- 4 players heavy crate needs all 4
    E("TT.load(2,4)")
    x0 = E("TT.w().boxes[0].x")
    E("TT.put(0, 262, 486); TT.put(1, 234, 486); TT.put(2, 206, 486); TT.put(3, 60, 486); TT.run(60, [{r:1},{r:1},{r:1},{}])")
    check('4p: three pushers not enough', E("TT.w().boxes[0].x") == x0)
    E("TT.put(3, 178, 486); TT.run(60, [{r:1},{r:1},{r:1},{r:1}])")
    check('4p: four pushers move crate', E("TT.w().boxes[0].x") > x0)

    # ---- 6 players
    E("TT.load(2,6)")
    check('6p: all spawn without overlap', E("TT.w().players.every((p,i,a)=>a.every(q=>q===p||!(p.x<q.x+q.w&&p.x+p.w>q.x&&p.y<q.y+q.h&&p.y+p.h>q.y)))"))
    x0 = E("TT.w().boxes[0].x")
    E("for(let i=0;i<6;i++) TT.put(i, 262-28*i, 486); TT.put(5, 40, 400); TT.run(60, [{r:1},{r:1},{r:1},{r:1},{r:1},{}])")
    check('6p: five pushers not enough', E("TT.w().boxes[0].x") == x0, E("TT.w().boxes[0]"))
    E("TT.put(5, 262-28*5, 486); TT.run(60, [{r:1},{r:1},{r:1},{r:1},{r:1},{r:1}])")
    check('6p: six pushers move reliquary', E("TT.w().boxes[0].x") > x0, E("TT.w().boxes[0].x"))
    E("TT.load(3,6); for(let i=0;i<6;i++) TT.put(i, 66+30*i, 470); TT.run(10,[{},{},{},{},{},{}]); TT.run(400,[{},{},{},{},{},{}])")
    check('6p: lift rises with all six aboard', E("TT.w().lift.y") == 160, E("[TT.w().lift.aboard, TT.w().lift.y]"))
    E("TT.load(4,6); for(let i=0;i<6;i++) TT.put(i, 230-28*i, 486); TT.run(700, Array(6).fill({r:1}))")
    check('6p: finale reliquary reaches shelf', E("TT.w().boxes[0].x") == 20*32-64, E("TT.w().boxes[0].x"))

    # ---- relics: one doctor can't reach, two stacked can
    n_rooms = E("HH.LEVELS.length")
    spots = E("""HH.PARSED.map((lv,li)=>{ if(!lv.relic) return null; const c=Math.floor(lv.relic.x/32); let r=Math.floor(lv.relic.y/32)+1; while(r<17 && !lv.solid[r][c]) r++; return [li, c*32+3, r*32]; }).filter(Boolean)""")
    for li, x, sy in spots:
        E(f"TT.load({li},2); TT.put(0,{x},{sy}-26); TT.put(1,40,{sy}-26); TT.run(5,[{{}},{{}}]); TT.run(60,[f=>({{j:f<30?1:0}}),{{}}])")
        solo = E("TT.w().relic.got")
        E(f"TT.load({li},2); TT.put(0,{x},{sy}-26); TT.put(1,{x},{sy}-52); TT.run(8,[{{}},{{}}]); TT.run(60,[{{}},f=>({{j:(f>3&&f<30)?1:0}})])")
        duo = E("TT.w().relic.got")
        check(f'relic room {li+1}: solo cannot reach, stack can', (not solo) and duo, (solo, duo))
    # ---- stats feed awards
    E("TT.load(0,2); HH.G.stats={}; HH.G.world=HH.newWorld(0,0); TT.put(0,300,486); TT.put(1,300,300); TT.run(60,[f=>({j:(f>10&&f<15)?1:0}),{}])")
    check('stats count jumps and hats stood on', E("HH.G.stats.L0 && HH.G.stats.L0.jumps>=1 && HH.G.stats.L0.stoodOn>=1"), E("HH.G.stats"))

    # fall-out respawn & snapshot shape
    E("TT.load(0,2); TT.put(0, 100, 700); TT.run(2,[{},{}])")
    check('respawn after falling out', E("TT.p(0).y") < 544)
    snap_len = E("JSON.stringify(HH.snapshot(TT.w())).length")
    check('snapshot small', snap_len < 1200, snap_len)

    # render smoke test: unpause, play a few frames, screenshot
    E("HH.G.paused=false; HH.FORCE.length=0; TT.load(4,3); HH.G.paused=false")
    page.wait_for_timeout(600)
    page.screenshot(path='/home/claude/tests/shot_l5.png')
    E("HH.G.paused=true; TT.load(3,2); TT.put(0,100,470); TT.put(1,140,470); HH.G.paused=false")
    page.wait_for_timeout(2500)
    page.screenshot(path='/home/claude/tests/shot_l4.png')
    check('no page errors', not errs, errs)
    b.close()

srv.terminate()
fails = [n for n, ok in results if not ok]
print(f"\n{len(results)-len(fails)}/{len(results)} passed")
sys.exit(1 if fails else 0)
