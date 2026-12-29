const assert=require('node:assert/strict')
const test=require('node:test')
const E=require('./voyage.js')
const closed=E.fly(),shared=E.fly({link:true})
test('repeatable launch and identical pre-impact histories',()=>{
    assert.equal(closed.frames.length,1001)
    assert.equal(closed.frames[0].alive,480)
    assert.equal(closed.frames[0].water,4110)
    assert.deepEqual(closed.frames.slice(0,420),shared.frames.slice(0,420))
    assert.deepEqual(closed.frames,E.fly().frames)
    assert.notDeepEqual(E.fly({seed:18}).frames[50],closed.frames[50])
})
test('the same water escapes from Vale in year 420',()=>{
    const [a,b]=[closed,shared].map(s=>s.frames[420].rings[1])
    assert.equal(Math.round(a.spill),881)
    assert.equal(a.spill,b.spill)
    assert.equal(Math.round(a.water),167)
    assert.equal(Math.round(b.water),743)
    assert.equal(Math.round(b.net),576)
    assert.equal(a.net,0)
})
test('water ledger balances each year, including transfers',()=>{
    for(const run of [closed,shared,E.fly({link:true,rate:.98,damage:1})]){
        let water=4110
        for(const f of run.frames){
            let moves=0
            for(const r of f.rings){
                assert.ok(r.water>=0)
                assert.ok(r.food>=0&&r.food<=600)
                assert.ok(r.served>=0&&r.served<=1)
                moves+=r.net
                water-=r.loss+r.spill
            }
            assert.ok(Math.abs(moves)<1e-8)
            assert.ok(Math.abs(water-f.water)<1e-7)
        }
        assert.ok(Math.abs(E.ledger(run).error)<1e-7)
    }
})
test('no double booking and everyone has a valid life interval',()=>{
    for(const s of [closed,shared])for(const f of s.frames){
        const ids=f.rings.flatMap(r=>r.ids)
        assert.equal(new Set(ids).size,f.alive)
        for(const [i,r] of f.rings.entries()){
            assert.ok(r.count<=E.beds)
            assert.equal(r.count,r.ids.length)
            if(f.year)assert.equal(s.frames[f.year-1].rings[i].count+r.born-r.deaths,r.count)
            for(const id of r.ids){
                const p=s.people[id-1]
                assert.equal(p.ring,i)
                assert.ok(p.born<=f.year&&(!p.died||p.died>f.year))
            }
        }
    }
})
test('every birth has a recorded living parent and inherited family',()=>{
    for(const p of shared.people.slice(480)){
        const q=shared.people[p.parent-1]
        assert.ok(q.born<p.born)
        assert.ok(q.died===null||p.born<q.died)
        assert.equal(p.family,q.family)
        assert.equal(p.gen,q.gen+1)
        assert.equal(p.ring,q.ring)
    }
})
test('trace the 34-generation line back to a child at launch',()=>{
    const a=E.oldestLine(shared,1000,1)
    assert.equal(a.length,35)
    assert.equal(a[0].id,189)
    assert.equal(a[0].born,-10)
    assert.equal(a.at(-1).id,6209)
    assert.equal(a.at(-1).born,981)
    assert.equal(a[0].job,a.at(-1).job)
})
test('opening the pipes changes survival and first shortage',()=>{
    assert.equal(E.warning(closed,1).year,434)
    assert.equal(E.warning(shared,1),undefined)
    assert.equal(closed.frames[1000].alive,327)
    assert.equal(shared.frames[1000].alive,478)
    assert.equal(closed.frames.at(-1).rings[1].count,7)
    assert.equal(shared.frames.at(-1).rings[1].count,158)
})
test('lower return can reverse the policy comparison',()=>{
    const v=link=>E.fly({rate:.993,link}).frames[1000]
    assert.equal(v(false).alive,320)
    assert.equal(v(true).alive,170)
})
test('empty ship cannot repopulate and a full breach never invents water',()=>{
    const s=E.fly({rate:.985,link:true})
    assert.equal(s.lost.year,838)
    assert.ok(s.frames.slice(838).every(f=>!f.alive))
    assert.deepEqual(E.oldestLine(s,1000,1),[])
    const r=E.fly({damage:1})
    assert.equal(r.frames[420].rings[1].water,0)
    assert.equal(E.fly({damage:0}).frames[420].rings[1].spill,0)
})
test('reject invalid return and tank settings',()=>{
    for(const c of [{rate:1.1},{rate:-1},{damage:1.4},{damage:-.01}])
        assert.throws(()=>E.fly(c),/Outside/)
})
