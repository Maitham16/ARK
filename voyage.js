const Ark=(()=>{
    const names=['Dawn','Vale','Keel']
    const roles=['Grower','Technician','Steward']
    const beds=160,end=1000,impact=420
    const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
    const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0)
    function draw(seed,year,id,k){
        let s=seed*9901+year*9323+id*173+k*75683
        s=Math.imul(s^(s>>>15),2246822519)
        s=Math.imul(s^(s>>>13),3266489917)
        return ((s^(s>>>16))>>>0)/4294967296
    }
    function board(s,r,born,parent=null){
        const id=s.people.length+1
        const key=3*(r.serial++)+r.id+1
        const person={id,key,ring:r.id,born,parent:parent?.id||0,
            family:parent?.family||id,gen:parent?parent.gen+1:0,
            job:Math.floor(draw(s.seed,born,key,1)*3),died:null}
        person.limit=68+Math.floor(25*draw(s.seed,born,key,2))
        s.people.push(person)
        r.crew.push(person)
        return person
    }
    function launch(seed){
        const rings=names.map((name,id)=>({
            name,id,serial:0,crew:[],food:450,water:1370,
            net:0,loss:0,spill:0,served:1
        }))
        const s={seed,people:[],rings}
        for(const r of rings){
            for(let i=0;i<beds;i++){
                const age=Math.floor(65*draw(seed,0,r.id*beds+i,3))
                board(s,r,-age)
            }
        }
        return s
    }
    function roster(r,y){
        const shifts=[0,0,0]
        for(const p of r.crew){
            const age=y-p.born
            if(age>=18&&age<68)shifts[p.job]++
        }
        return shifts
    }
    function rupture(r,y,damage){
        r.net=0
        r.spill=r.id===1&&y===impact?r.water*damage:0
        r.water-=r.spill
    }
    function share(rings){
        const pop=sum(rings,r=>r.crew.length)
        if(!pop)return
        const supply=sum(rings,r=>r.water)
        for(const r of rings){
            const target=supply*r.crew.length/pop
            r.net=target-r.water
            r.water=target
        }
    }
    function operate(s,r,y,rate){
        const n=r.crew.length
        const [farm,pumps,care]=roster(r,y)
        const used=Math.min(n,r.water)
        const flow=n?used/n:0
        const wear=n?Math.max(0,.19-pumps/n)*.016:0
        r.loss=used*(1-rate+wear)
        r.water-=r.loss
        const light=.88+.22*draw(s.seed,y,r.id,4)
        const harvest=(n*.72+farm*1.8)*flow*light
        const meals=Math.min(n,r.food+harvest)
        r.food=Math.min(600,r.food+harvest-meals)
        r.served=n?Math.min(flow,meals/n):0
        return care
    }
    function live(s,r,y,care){
        const before=r.crew.length
        const help=care/Math.max(1,before)
        const risk=(1-r.served)*Math.max(.4,.91-help)
        r.crew=r.crew.filter(p=>{
            if(y-p.born<p.limit&&draw(s.seed,y,p.key,5)>=risk)return true
            p.died=y
            return false
        })
        r.deaths=before-r.crew.length
    }
    function births(s,r,y){
        r.born=0
        for(const p of r.crew.slice()){
            if(r.crew.length>=beds)break
            const age=y-p.born
            if(age<22||age>39)continue
            if(draw(s.seed,y,p.key,6)<.082*r.served**3){
                board(s,r,y,p)
                r.born++
            }
        }
    }
    function step(s,y,rule){
        for(const r of s.rings)rupture(r,y,rule.damage)
        if(rule.link&&y>=impact)share(s.rings)
        for(const r of s.rings){
            const care=operate(s,r,y,rule.rate)
            live(s,r,y,care)
            births(s,r,y)
        }
    }
    function snapshot(s,y){
        const rings=s.rings.map(r=>({
            name:r.name,count:r.crew.length,food:r.food,water:r.water,
            net:r.net,loss:r.loss,spill:r.spill,served:r.served,
            born:r.born||0,deaths:r.deaths||0,shifts:roster(r,y),
            ids:r.crew.map(p=>p.id)
        }))
        const crew=s.rings.flatMap(r=>r.crew)
        const families=new Set(crew.map(p=>p.family))
        return {year:y,rings,alive:crew.length,families:families.size,
            generation:Math.max(0,...crew.map(p=>p.gen)),
            water:sum(rings,r=>r.water),food:sum(rings,r=>r.food)}
    }
    function fly(options={}){
        const rule={seed:17,rate:.995,damage:.84,link:false,...options}
        if(!(rule.rate>=.95&&rule.rate<=1&&rule.damage>=0&&rule.damage<=1))
            throw Error('Outside the flight controls')
        const s=launch(rule.seed)
        const frames=[snapshot(s,0)]
        for(let y=1;y<=end;y++){
            step(s,y,rule)
            frames.push(snapshot(s,y))
        }
        const empty=frames.find(f=>f.rings.some(r=>!r.count))
        const lost=frames.find(f=>!f.alive)
        return {rule,frames,people:s.people,empty,lost}
    }
    function lineage(run,id){
        const chain=[]
        while(id){
            const p=run.people[id-1]
            if(!p)break
            chain.unshift(p)
            id=p.parent
        }
        return chain
    }
    function ledger(run,y=end){
        const rows=run.frames.slice(0,y+1)
        const total=k=>sum(rows,f=>sum(f.rings,r=>r[k]))
        const water=rows.at(-1).water
        const leak=total('spill'),filters=total('loss')
        return {water,leak,filters,
            error:rows[0].water-water-leak-filters}
    }
    function warning(run,i){
        return run.frames.find(f=>{
            const r=f.rings[i]
            return f.year&&r.served<1
        })
    }
    function oldestLine(run,y,i){
        const ids=run.frames[y].rings[i].ids
        const people=ids.map(id=>run.people[id-1])
        const tip=people.sort((a,b)=>b.gen-a.gen)[0]
        return lineage(run,tip?.id)
    }
    return {names,roles,beds,end,impact,fly,lineage,ledger,warning,oldestLine}
})()
if(typeof module!=='undefined')module.exports=Ark
