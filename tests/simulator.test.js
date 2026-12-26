// Run with node --test. Simulate only the DOM methods the handlers use.
const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
function setup(){
  const nodes={},requests=[]
  function element(){
    return {
      value:'',validity:{valid:true},classList:{toggle(){}},
      setAttribute(){},showModal(){},close(){},replaceChildren(){},
      set innerHTML(html){
        this.html=html
        for(const [tag,id] of html.matchAll(/<[^>]+ id="([^"]+)"[^>]*>/g)){
          nodes['#'+id]=Object.assign(element(),{
            value:tag.match(/value="([^"]+)"/)?.[1]||'',checked:tag.includes('checked')
          })
        }
      }
    }
  }
  const get=q=>nodes[q]??=element()
  const context=vm.createContext({
    window:{addEventListener(){}},document:{querySelector:get,addEventListener(){}},
    clearTimeout,setTimeout:()=>1,AbortController,
    fetch:async(url,options)=>{
      requests.push({url,options})
      return {ok:true,json:async()=>({choices:[{message:{content:'Check access.'}}]})}
    }
  })
  const run=src=>vm.runInContext(src,context)
  for(const path of ['presets/data.js','model.js','app.js'])run(fs.readFileSync(path,'utf8'))
  return {run,get,requests}
}
test('each fixture maps to its KPI, works offline and exports',()=>{
  const {run,requests}=setup()
  for(let i=0;i<4;i++){
    run('current='+i+';s=drafts[current];go()')
    assert.equal(run('classify(s.spec)'),i)
    assert.ok(run('brief().includes(s.kpi)'))
    assert.equal(run('summary(s).status'),'Blocked')
    for(const tab of [1,2,3,0])run('go('+tab+')')
  }
  assert.equal(requests.length,0)
})
test('power, exclusion, allocation and date arithmetic',()=>{
  const {run}=setup()
  assert.equal(run('experiment(s).daily'),4275)
  assert.ok(Math.abs(run('cdf(1.96)')-.975)<.00001)
  const n=run('experiment(s).n')
  assert.ok(n>11000&&n<11100)
  assert.ok(run('s.split=10; experiment(s).n')>n)
  assert.equal(run("shift('2028-02-28',2)"),'2028-03-01')
  assert.equal(run('s.mde=18;experiment(s)'),null)
})
test('thresholds, verdicts, notes, invalid states and brief stay in sync',()=>{
  const {get,run}=setup()
  run('go(1)')
  get('#m0').value=10;get('#panel').oninput()
  assert.equal(run('brief()'),'')
  get('#m0').value=23;get('#panel').oninput()
  assert.match(run('brief()'),/≥ 23 per 1k/)
  run('go(3,2)')
  get('#panel').oninput({target:{dataset:{index:0,key:'note'},value:'Review retries'}})
  get('#panel').oninput({target:{dataset:{index:0},value:'0'}})
  assert.match(get('#panel').html,/No risks/)
  assert.match(run('brief()'),/Review retries/)
  assert.equal(run('summary(s).score'),90)
  run('go(2)')
  get('#traffic').value=100;get('#panel').oninput()
  assert.equal(run('summary(s).score'),80)
})
test('custom text escapes markup, maps locally, and requires explicit BYOK review',async()=>{
  const {run,get,requests}=setup()
  get('#custom').onclick()
  assert.ok(get('#save').disabled)
  get('#spec').value='RBAC <img> '+'x'.repeat(10000)
  get('#spec').oninput();get('#save').onclick()
  assert.equal(run('s.index'),3)
  assert.match(get('#panel').html,/&lt;img&gt;/)
  get('#key').onclick();get('#secret').value='dummy-key';get('#enable').onclick()
  assert.equal(requests.length,0)
  run('edit()')
  await get('#suggest').onclick()
  assert.equal(requests.length,1)
  assert.equal(get('#advice').textContent,'Check access.')
  assert.doesNotMatch(run('brief()+JSON.stringify(drafts)'),/dummy-key/)
  get('#key').onclick();await run('review()')
  assert.equal(requests.length,1)
})
