"""Integration checks with a local Vite dev server and Chromium."""
import os

from playwright.sync_api import sync_playwright

def check(browser):
    page = browser.new_page(viewport={'width': 480, 'height': 300})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.add_init_script("localStorage.setItem('between.options',JSON.stringify({quality:0,scale:.55,shadows:0}))")
    page.goto(os.getenv('GAME_URL','http://localhost:3000/')+'?inspect')
    page.wait_for_function('!!window.game')
    page.click('[data-a="level0"]')
    page.wait_for_function('game.playing',timeout=60000)
    page.evaluate("""()=>{
        const g=game.world.gates[0]
        game.player.pos.set(g.x,0,g.z+1.2)
        game.player.yaw=game.player.pitch=0
        game.player.camera(game.screen.camera)
        game.command('KeyE')
        if(!g.open)throw Error('Door did not open')
        game.world.updates.forEach(f=>f(0,1))
    }""")
    page.wait_for_function('game.portal.next?.id===1',timeout=45000)
    page.evaluate("""()=>{
        game.player.keys.add('KeyW')
        for(let i=0;i<15;i++)game.player.update(.075,game.world.boxes,game.world.ground,-99,()=>{})
        game.player.keys.clear()
    }""")
    page.wait_for_function('game.world.id===1',timeout=60000)
    page.keyboard.press('v')
    page.keyboard.press('p')
    page.wait_for_function('!game.pendingPhoto',timeout=45000)
    page.keyboard.press('Escape')
    page.click('[data-a="photos"]')
    page.wait_for_function('document.querySelector("figure img")?.naturalWidth>0')
    assert page.evaluate('document.querySelector("figure img").naturalWidth') > 0
    page.reload()
    page.locator('[data-a="continue"]').press("Enter")
    page.wait_for_function('game.playing&&game.world.id===1',timeout=60000)
    page.evaluate("""()=>{
        const w=game.world,p=game.player
        p.pos.set(-4.84,0,2.45);p.vel.set(0,0,0);p.yaw=0
        p.keys.add('KeyS')
        for(let i=0;i<270;i++){
            w.upper=p.pos.y>3.64
            p.update(1/60,w.boxes,w.ground,w.water,()=>{})
        }
        if(p.pos.y<4.2||p.pos.z<12)throw Error('Escalator blocked '+JSON.stringify(p.pos))
        p.keys.clear()
    }""")
    assert not errors, errors
    print('Door, scene transition, photo, pause and restore OK.')
    page.evaluate("game.pause()")
    page.evaluate("""async()=>{
        const {createWorld,loadAssets}=await import('/tests/capture.ts')
        const {inside}=await import('/src/player/controller.ts')
        const {names,routes}=await import('/src/generation/layout.ts')
        await loadAssets()
        const bad=[]
        // Flood fill a 25 cm grid with a player-sized footprint.
        for(const seed of [412,1708,2007])for(let i=0;i<names.length;i++){
            const w=createWorld(i,seed)
            const [sx,,sz]=w.spawn
            if(w.gates.length!==2)throw Error('Missing exit '+i)
            const cells=new Set(), queue=[[sx,sz]]
            const found=new Set()
            for(let k=0;k<queue.length && found.size<2;k++){
                const [x,z]=queue[k], key=(x+64)*4096+z
                if(cells.has(key)||Math.abs(x)>32||Math.abs(z)>46)continue
                cells.add(key)
                const y=w.ground(x,z)
                if(w.boxes.some(b=>!b.disabled&&inside(x,z,b,.26)&&b.lo<y+1.78&&b.hi>y+.02))continue
                for(const g of w.gates)if(Math.abs(g.x-x)<.4&&z>g.z&&z-g.z<1.6)found.add(g.to)
                for(const [a,b] of [[x+.25,z],[x-.25,z],[x,z+.25],[x,z-.25]]){
                    if(!cells.has((a+64)*4096+b)&&w.ground(a,b)-y<=.26)queue.push([a,b])
                }
            }
            if(!routes[i].every(to=>found.has(to)))bad.push([seed,i,...found])
            w.dispose()
        }
        if(bad.length)throw Error('Unreachable routes [seed, level, found...] '+JSON.stringify(bad))
    }""")
    print('All exits reachable for all 19 levels and 3 seeds.',flush=True)


if __name__ == '__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM') or None,
            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
        check(browser)
        browser.close()
