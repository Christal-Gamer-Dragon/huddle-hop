import subprocess, time, sys, json
from playwright.sync_api import sync_playwright

ROOMS = [int(x) for x in sys.argv[1].split(',')] if len(sys.argv) > 1 else None
SIZES = [2, 3, 4, 6]
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8775'], cwd='/home/claude/huddle-hop', stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
fails = 0; total = 0
with sync_playwright() as pw:
    b = pw.chromium.launch(); page = b.new_page()
    errs = []; page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto('http://localhost:8775/index.html'); page.wait_for_timeout(400)
    page.add_script_tag(path='/home/claude/tests/bot.js'); page.add_script_tag(path='/home/claude/tests/routes.js')
    nrooms = page.evaluate('HH.LEVELS.length')
    for li in (ROOMS if ROOMS is not None else range(nrooms)):
        if not page.evaluate(f'!!ROUTES[{li}]'):
            print(f'room {li+1:2d}: NO ROUTE'); fails += 1; continue
        row = []
        for n in SIZES:
            total += 1
            r = page.evaluate(f'BOT.run({li}, {n}, ROUTES[{li}]())')
            if r['ok']: row.append(f'{n}p ✓ {r["frames"]/60:.0f}s')
            else:
                fails += 1; row.append(f'{n}p ✗ step {r["stuckAtStep"]}')
                print('   ', n, 'players stuck', json.dumps(r)[:400])
        name = page.evaluate(f'HH.LEVELS[{li}].name')
        print(f'room {li+1:2d} {name:22s} ' + '  '.join(row))
    if errs: print('PAGE ERRORS', errs[:3]); fails += 1
    b.close()
srv.terminate()
print(f'\n{total - fails}/{total} room runs cleared')
sys.exit(1 if fails else 0)
