const E=Ark
const $=id=>document.getElementById(id)
const show=(id,t)=>$(id).textContent=t
const fmt=n=>Math.round(n).toLocaleString('en-US')
const colors=['#ffbc74','#65f4d5','#abbaff']
let run,year=0,id=1,seed=17,link=false
let rate=995,damage=84,speed=10
const ship=Ship($('ship'),inspect)
const rings=document.querySelectorAll('[data-ring]')
const shots=document.querySelectorAll('[data-shot]')
const pressed=(b,on)=>b.setAttribute('aria-pressed',on)
function camera(name){
    ship.view(name)
    for(const b of shots)pressed(b,b.dataset.shot===name)
}
for(const b of shots)b.onclick=()=>camera(b.dataset.shot)
for(const [i,b] of rings.entries()){
    b.style.setProperty('--t',colors[i])
    b.onclick=()=>inspect(i)
}
function inspect(i){
    play(false)
    id=i
    update()
}
let playing=false,carry=0,then
function play(on){
    playing=on
    carry=0
    show('play',on?'Pause':'Play')
}
function update(){
    const f=run.frames[year],r=f.rings[id]
    const phase=!f.alive?'Empty ship':year===E.end?'Arrived':
        year===E.impact?'Tank rupture':year?'In transit':'Departure'
    show('phase',phase)
    show('yearLabel','Year '+fmt(year))
    show('population',f.alive)
    show('families',f.families)
    show('gen',f.generation)
    show('food',fmt(f.food))
    show('water',fmt(f.water))
    for(const [j,b] of rings.entries()){
        show('n'+j,f.rings[j].count)
        pressed(b,j===id)
    }
    show('deck',r.name)
    $('deck').style.color=colors[id]
    show('stock',fmt(r.water))
    show('net',(Math.round(r.net)>0?'+':'')+fmt(Math.round(r.net)||0))
    show('served',fmt(r.served*100)+'%')
    show('births',r.born)
    show('deaths',r.deaths)
    show('meals',fmt(r.food))
    show('crew',r.shifts.join(' / '))
    show('status',!r.count?'Unoccupied':r.served<1?'Shortage':'Supplied')
    $('status').dataset.alert=String(r.served<1||!r.count)
    $('family').disabled=!r.count
    $('number').value=$('year').value=year
    show('report',message(f))
    graph()
    ship.set(f,link,id)
}
function message(f){
    if(!f.alive)return 'Last passenger lost in year '+run.lost.year
    if(year===420)return 'Vale lost '+fmt(f.rings[1].spill)+' water units'
    if(year===1000)return f.alive+' passengers reached the planet'
    if(!year)return 'Departure · 480 passengers'
    return link&&year>420?'Water shared across all three rings':'Separate water tanks'
}
function graph(){
    const c=$('graph').getContext('2d')
    c.clearRect(0,0,2160,144)
    c.fillStyle='#283856'
    for(const y of [8,72,136])c.fillRect(0,y,2160,2)
    for(const i of [0,2,1]){
        c.beginPath()
        for(let y=0;y<=year;y++)c.lineTo(3+y*2.15,136-run.frames[y].rings[i].count*.8)
        c.strokeStyle=colors[i]
        c.lineWidth=4
        c.stroke()
    }
    c.fillStyle='#ff8278'
    c.fillRect(906,0,3,144)
    c.fillStyle='#ffffff'
    c.fillRect(3+year*2.15,0,3,144)
}
function go(y){
    play(false)
    year=Math.max(0,Math.min(1000,Math.round(y)))
    update()
}
$('year').oninput=e=>go(+e.target.value)
$('number').onchange=e=>go(+e.target.value)
$('number').onkeydown=e=>{
    if(e.key==='Enter')e.target.blur()
}
$('back').onclick=()=>go(year-1)
$('next').onclick=()=>go(year+1)
$('before').onclick=()=>go(419)
$('impact').onclick=()=>go(420)
$('finish').onclick=()=>go(1000)
$('short').onclick=()=>{
    play(false)
    const f=E.warning(run,id)
    if(f)go(f.year)
    else show('report','No shortage in '+E.names[id]+' in 1,000 years')
}
function flight(shared){
    return E.fly({seed,link:shared,rate:rate/1000,damage:damage/100})
}
function launch(){
    run=flight(link)
    show('seed','Flight '+seed)
    show('rateval',(rate/10).toFixed(1)+'%')
    show('damageval',damage+'%')
    pressed($('sealed'),!link)
    pressed($('open'),link)
    $('rate').value=rate
    $('damage').value=damage
    go(year)
}
$('sealed').onclick=()=>{link=false;launch()}
$('open').onclick=()=>{link=true;launch()}
$('rate').oninput=e=>{rate=+e.target.value;launch()}
$('damage').oninput=e=>{damage=+e.target.value;launch()}
$('seed').onclick=()=>{seed++;launch()}
function tempo(n){
    speed=n
    show('speed',n+' yr/s')
}
$('speed').onclick=()=>tempo(speed===10?100:speed===100?1:10)
$('restart').onclick=()=>{
    year=0
    seed=17
    id=1
    link=false
    rate=995
    damage=84
    tempo(10)
    camera('ship')
    launch()
}
$('play').onclick=()=>{
    if(!playing&&year===1000)go(0)
    play(!playing)
}
function modal(title,content){
    play(false)
    show('title',title)
    show('flight','Flight '+seed+' · Year '+fmt(year))
    $('body').innerHTML=content
    if(!$('modal').open)$('modal').showModal()
}
const row=(k,v)=>'<div class="row"><span>'+k+'</span><b>'+v+'</b></div>'
$('rules').onclick=()=>modal('Flight rules',$('about').innerHTML)
$('log').onclick=()=>{
    const b=E.ledger(run,year)
    modal('Water ledger',row('At departure','4,110')+
        row('Lost through the breach',fmt(b.leak))+
        row('Lost in recycling',fmt(b.filters))+
        row('Still in storage',fmt(b.water))+
        row('Unaccounted for',Math.abs(b.error).toFixed(5))+
        '<p>One unit supplies one passenger for a year. Values rounded separately.</p>')
}
$('compare').onclick=()=>{
    let text=''
    for(const policy of [false,true]){
        const v=link===policy?run:flight(policy)
        const f=v.frames.at(-1),q=E.warning(v,1)
        text+='<h3>'+(policy?'Open':'Closed')+' · '+f.alive+' arrivals</h3>'+
            row('Dawn / Vale / Keel',f.rings.map(r=>r.count).join(' / '))+
            row('First shortage in Vale',q?q.year:'None')
    }
    modal('Year 1,000 · '+(rate/10).toFixed(1)+'% return',
        '<p>Tank loss '+damage+'% in year 420. Same launch crew.</p>'+text)
}
$('family').onclick=()=>{
    const line=E.oldestLine(run,year,id)
    let k=line.length-1
    function card(){
        const p=line[k]
        const when=p.born<=0?'Age '+(-p.born)+' at launch':'Year '+p.born
        modal(E.names[id]+' · Family '+p.family,
            '<strong>Passenger '+p.id+'</strong>'+
            row('Generation',p.gen)+row('Born',when)+
            row('Assigned role',E.roles[p.job])+
            row('Life at this date',p.died&&p.died<=year?'Died in year '+p.died:'Age '+(year-p.born))+
            '<div class="switch"><button id="founder">Founder</button>'+
            '<button id="parent">Parent</button><button id="child">Child</button>'+
            '<button id="tip">Latest</button></div>'+
            '<p>Longest surviving line in this ring at the selected date. One recorded parent per birth.</p>')
        $('parent').disabled=$('founder').disabled=k===0
        $('child').disabled=$('tip').disabled=k===line.length-1
        $('parent').onclick=()=>{k--;card()}
        $('child').onclick=()=>{k++;card()}
        $('founder').onclick=()=>{k=0;card()}
        $('tip').onclick=()=>{k=line.length-1;card()}
    }
    card()
}
$('csv').onclick=()=>{
    const lines=['flight,return,loss,open,year,alive,dawn,vale,keel,water,food,families,gen']
    for(const f of run.frames){
        lines.push([seed,rate/1000,damage/100,link,f.year,f.alive,
            ...f.rings.map(r=>r.count),f.water,f.food,f.families,f.generation].join(','))
    }
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}))
    a.download='ARK-'+seed+'-'+(link?'open':'closed')+'.csv'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function loop(ms){
    const dt=Math.min(.25,(ms-(then??ms))/1000)
    then=ms
    if(playing){
        carry+=dt*speed
        if(carry>=1){
            year=Math.min(1000,year+Math.floor(carry))
            carry%=1
            if(year===1000)play(false)
            update()
        }
    }
    ship.draw(ms)
    requestAnimationFrame(loop)
}
camera('ship')
launch()
requestAnimationFrame(loop)
