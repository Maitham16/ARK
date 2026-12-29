const E=require('./voyage.js')
const y=Number(process.argv[2])
const link=process.argv[3]==='open'
const run=E.fly({link}),f=run.frames[y]
const budget=E.ledger(run,y)
if(Math.abs(budget.error)>.00001)throw Error('Missing water')
const m=f.rings[1]
console.log('Year',y,'people',f.alive)
console.log('Rings',...f.rings.map(r=>r.count))
console.log('Vale water',Math.round(m.water),'transfer',Math.round(m.net))
