// Offline validation for this static design dictionary, with Node.js 22.14 or newer.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { strict as assert } from 'node:assert'
import { agents, totalSessions } from '../assets/sessions.js'
import { route, terms } from '../assets/content.js'
import { controlSample } from '../assets/controls.js'
import { anatomy } from '../assets/parts.js'
import { symbols } from '../assets/icons.js'
import { macFigure } from '../assets/symbols.js'

const dir=fileURLToPath(new URL('../',import.meta.url))
const read=(path,encoding='utf8')=>readFileSync(dir+path,encoding)
const data=name=>JSON.parse(read('content/'+name+'.json'))
const unique=(values,title)=>assert.equal(new Set(values).size,values.length,'Duplicate '+title)
const site=data('site'),tokens=data('tokens/product'),components=data('components')
const widgets=data('widgets'),settings=data('settings')
const content={site,tokens,components,widgets,settings}
const ids=components.map(c=>c.id)
const files=folder=>readdirSync(dir+folder,{withFileTypes:true}).flatMap(item=>{
  if(item.name.startsWith('.'))return []
  const path=folder+item.name
  return item.isDirectory()?files(path+'/'):[path]
})
const assets=files('assets/'),entries=files('content/')
const sources=assets.filter(f=>f.endsWith('.js'))
const html=read('index.html')
for(const f of sources)execFileSync(process.execPath,['--input-type=module','--check'],{input:read(f)})
for(const f of entries){assert.ok(f.endsWith('.json'),f);JSON.parse(read(f))}
for(const m of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g))assert.ok(existsSync(dir+m[1]),m[1])
assert.match(html,/default-src 'self'/)
assert.match(html,/connect-src 'self'/)
assert.equal(createHash('sha256').update(read('assets/atop.png',null)).digest('hex'),'6b1f471682ad74faae41675bdd863fd950dbb9f65a572e77d07278a0677b310a')
assert.deepEqual(site.sections.map(s=>s.id),['components','widgets','foundations'])
const values=new Set(tokens.flatMap(g=>g.items.map(t=>t.name)))
unique(tokens.flatMap(g=>g.items.map(t=>t.name)),'token')
unique(components.flatMap(c=>[c.id,...c.aliases]),'component or shortcut')
unique(widgets.map(w=>w.id),'widget')
unique(settings.groups.flatMap(g=>g.items),'Settings item')
unique(agents.map(p=>p.id),'agent')
unique(agents.flatMap(p=>p.sessions.map(s=>s.id)),'session')
assert.ok(agents.length>=3&&agents.every(a=>a.sessions.length>=3))
for(const a of agents)for(const item of a.sessions){
  assert.ok(item.title&&item.messages.length>=2&&item.action)
  if(item.progress)assert.ok(item.progress[1]>0&&item.progress[0]<=item.progress[1])
}
const css=assets.filter(f=>f.endsWith('.css')).map(f=>read(f)).join('\n')
for(const match of css.matchAll(/var\(--at-([\w-]+)/g))assert.ok(values.has(match[1]),'Undefined design value '+match[1])
for(const [id,,,,entry] of site.rules){
  assert.ok(tokens.some(t=>t.id===id),id)
  assert.ok(ids.includes(entry),entry)
}
for(const group of tokens)for(const t of group.items){
  assert.ok(t.name&&t.use&&/^(#[a-f0-9]{6,8}|[\d.]+(px|ms))$/i.test(t.value),t.name)
}
const specimens=read('assets/specimens.js')
for(const c of components){
  assert.ok(c.title&&c.description&&c.use&&c.states&&c.check&&c.measure,c.id)
  assert.ok(c.variants.length>=2,c.id)
  assert.equal(c.parts.length,3,c.id)
  const pane=['settings','sidebar'].includes(c.id)
  if(!pane)assert.equal(anatomy[c.id]?.length,3,c.id+' needs three anatomy markers')
  if(c.demo==='native'){
    c.variants.forEach((state,n)=>assert.ok(controlSample(c.id,n)?.content.length,c.id+' '+state))
  }else if(!pane){
    assert.ok(specimens.includes("case '"+c.id+"'"),'No preview for '+c.id)
    assert.ok(specimens.includes(c.demo+': ['),'No sample for '+c.id)
  }
  for(const v of c.tokens)assert.ok(values.has(v),c.id+' '+v)
  for(const name of [c.id,...c.aliases])assert.equal(route('#/components/'+name,content).entry?.id,c.id)
  const image=macFigure(c.id).match(/src="\.\/([^"]+)"/)
  if(image)assert.ok(assets.includes(image[1]),image[1])
}
for(const w of widgets){
  assert.ok(w.states.length===2&&w.description&&w.size&&w.phase)
  assert.ok(read('assets/panes.js').includes("case '"+w.id+"'"),w.id)
}
const search=terms(content)
for(const item of search){
  const result=route('#/'+item.path,content)
  assert.ok(item.title&&item.group&&!result.unknown,item.path)
  if(item.path.startsWith('components/'))assert.ok(result.entry,item.path)
}
for(const name of ['left','right','message','hand','gear','send','search','switcher'])assert.ok(symbols[name],name)
for(const f of [...assets,...entries,'index.html','README.md']){
  if(f.endsWith('.png')){
    assert.ok(f==='assets/atop.png'||/^assets\/mac\/[a-z]+-mac\.png$/.test(f))
    if(f!=='assets/atop.png'){
      const b=read(f,null)
      assert.equal(b.readUInt32BE(16),1760,f)
      assert.ok(b.readUInt32BE(20)>400,f)
    }
    continue
  }
  assert.ok(/\.(js|css|svg|json|html|md)$/.test(f),f)
  const txt=read(f)
  assert.doesNotMatch(txt,/(?:\/Users\/|\/private\/tmp\/|(?:node|file)-id=|gh[pousr]_[a-z0-9]{25,}|BEGIN [A-Z ]+PRIVATE KEY)/i,f)
  for(const link of txt.matchAll(/https?:\/\/([^/\s"'<>]+)/g))assert.ok(['github.com','itsgracefrancia.github.io','www.w3.org','developer.apple.com','webkit.org'].includes(link[1]),'Unexpected host in '+f)
}
console.log(components.filter(c=>c.group!=='Widgets').length+' components · '+widgets.length+' widgets · '+settings.groups.flatMap(g=>g.items).length+' Settings destinations · '+values.size+' design values')
console.log(agents.length+' agents · '+totalSessions+' sessions · '+search.length+' search results · '+assets.filter(f=>f.includes('/mac/')).length+' macOS references')
console.log('All offline checks passed.')
