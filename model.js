const classify = spec => presets.slice(0,4).findIndex(p=>p.match.test(spec))
const metrics = [
  ['Support tickets','per 1k users',12,18],
  ['Refund rate','%',1.2,2],
  ['p99 latency','ms',350,550],
  ['p99 errors','% per minute',0.3,1]
]
const categories=['Core flow','Empty state','Stale cache','Permissions','Abuse','Usability']
const verdicts=['Ship','Mitigate','Block']
function plan(index){
  const p=presets[index]
  return {index,spec:p.spec,cuts:p.cuts,kpi:p.kpi,base:p.base,traffic:p.traffic,
    split:50,mde:2,window:3,days:7,limits:metrics.map(m=>m[3]),
    excluded:[false,false,true],date:localDate(),risks:categories.map((category,i)=>({
      category,title:p.risks[2*i],note:p.risks[2*i+1],owner:['Engineering','Design','Platform','Security','Trust','QA'][i],
      verdict:[2,0,1,0,1,0][i]
    }))}
}
function localDate(){
  const d=new Date()
  return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
function shift(date,days){
  return new Date(+new Date(date+'T00:00:00Z')+days*86400000).toISOString().split('T')[0]
}
const segments=[['New accounts',15],['Enterprise',10],['Internal users',5]]
function cdf(x){
  const t=1/(1+0.2316419*Math.abs(x))
  const tail=.39894228*Math.exp(-x*x/2)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))
  return x<0?tail:1-tail
}
function experiment(s){
  const p=s.base/100,d=s.mde/100,r=s.split/100,q=p+d
  if(!(p>0 && q<1 && d>0 && s.traffic>=1 && s.traffic<=1e7 && Number.isInteger(s.traffic) && s.base>=1 && s.mde>=.1)) return null
  const daily=Math.floor(s.traffic*(1-segments.reduce((a,x,i)=>a+(s.excluded[i]?x[1]:0),0)/100))
  if(!daily)return null
  const variance=p*(1-p)/(1-r)+q*(1-q)/r
  const n=Math.ceil(variance*((1.96+.841621)/d)**2)
  const z=d*Math.sqrt(daily*s.days/variance)
  return {n,daily,days:Math.ceil(n/daily),power:100*(cdf(z-1.96)+cdf(-z-1.96)),se:100*d/z}
}
function summary(s){
  const counts=verdicts.map((v,i)=>s.risks.filter(x=>x.verdict===i).length)
  const exp=experiment(s)
  const valid=s.spec.trim() && s.date && s.kpi.trim() && exp && s.limits.every((x,i)=>x>metrics[i][2] && x<=(metrics[i][1].includes('%')?100:1e7))
  const score=Math.max(0,100-18*counts[2]-5*counts[1]-(exp?.power>=80?0:10))
  return {counts,exp,score:valid?score:'—',status:!valid?'Incomplete':counts[2]?'Blocked':score<100?'Needs review':'Ready'}
}
