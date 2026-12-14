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
import { symbols, roles, icon } from '../assets/icons.js'
import { artwork } from '../assets/phosphor.js'
import { workspacePart } from '../assets/workspace.js'
import { sampleSessions,activityList } from '../assets/transcript.js'
import { entry } from '../assets/library.js'
import { groups,category } from '../assets/navigation.js'
import { patternPart } from '../assets/patterns.js'
import { symbolNames } from '../assets/symbols.js'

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
  }else if(c.demo==='workspace'){
    assert.ok(workspacePart(c.id)?.content,c.id+' needs an anatomy example')
    assert.ok(workspacePart(c.id,true)?.content,c.id+' needs a catalog preview')
    const first=sampleSessions(c.id),second=sampleSessions(c.id)
    assert.notEqual(first[0],second[0],c.id+' sessions must be local to each example')
    unique(first.map(t=>t.id),c.id+' sessions')
  }else if(c.demo==='pattern'){
    assert.ok(patternPart(c.id)?.content,c.id+' needs a shared renderer')
  }else if(!pane){
    assert.ok(specimens.includes("case '"+c.id+"'"),'No preview for '+c.id)
    assert.ok(specimens.includes(c.demo+': ['),'No sample for '+c.id)
  }
  for(const v of c.tokens)assert.ok(values.has(v),c.id+' '+v)
  for(const name of [c.id,...c.aliases])assert.equal(route('#/components/'+name,content).entry?.id,c.id)
  assert.ok(symbolNames(c.id).every(Boolean),c.id)
}
for(const w of widgets){
  assert.ok(w.states.length===2&&w.description&&w.size&&w.phase)
  assert.ok(read('assets/panes.js').includes("case '"+w.id+"'"),w.id)
}
const search=terms(content)
for(const item of search){
  assert.ok(roles[item.icon],item.title+' icon '+item.icon)
  const result=route('#/'+item.path,content)
  assert.ok(item.title&&item.group&&!result.unknown,item.path)
  if(item.path.startsWith('components/'))assert.ok(result.entry,item.path)
}
for(const group of groups){
  assert.ok(components.some(c=>c.group===group),group)
  assert.equal(category('group-'+group.toLowerCase()),group)
}
assert.doesNotMatch(html+read('assets/library.js'),/data-demo="showcase"|class="chapters"/)
assert.match(html,/id="nav-items"/)
assert.match(html,/href="\.\/assets\/navigation\.css"/)
const dimensions=Object.fromEntries(tokens.flatMap(g=>g.items.map(t=>[t.name,t.value])))
for(const [key,expected] of Object.entries({action:'34px',decision:'34px',shortcut:'28px',portrait:'34px',field:'50px',compact:'44px',failure:'#ff453a'}))assert.equal(dimensions[key],expected,key)
assert.match(activityList(),/data-detail="issue"[\s\S]*?data-phosphor="warning"/)
assert.match(css,/\.activity\.issue>summary>span\{color:var\(--at-failure\)\}/)
assert.equal(roles.expand,'arrows-out-simple')
assert.equal(roles.pinned,'push-pin:fill')
assert.equal(roles.return,'arrow-line-up')
assert.equal(roles.switcher,'sidebar-simple')
const model={...content,values:new Map(tokens.flatMap(g=>g.items.map(t=>[t.name,t])))}
for(const c of components.filter(item=>item.demo==='workspace')){
  assert.match(entry(model,c),new RegExp('data-workspace="'+c.id+'"'))
  assert.ok(search.some(item=>item.path==='components/'+c.id))
}
assert.match(css,/@font-face\s*\{\s*font-family:"Allo Variable"/)
assert.match(css,/font-variation-settings:\s*"ROND" 50/)
assert.match(css,/--ui:\s*"Allo Variable"/)
assert.match(html,/href="\.\/assets\/AlloVariable\.woff2" as="font"/)
assert.equal(createHash('sha256').update(read('assets/AlloVariable.woff2',null)).digest('hex'),'d7179b8324fe9bf458bf50a6d212c58d6e0dfbb49334899526f0852eed3b76f5')
assert.match(read('licenses/Allo-OFL.txt'),/SIL OPEN FONT LICENSE/i)
assert.match(read('licenses/Phosphor-MIT.txt'),/Phosphor Icons/)
for(const [name,key] of Object.entries(roles)){
  assert.ok(artwork[key],name)
  assert.doesNotMatch(artwork[key],/script|href=|<image|<foreign|\bon\w+=/i,key)
  assert.ok(icon(name).includes('viewBox="0 0 256 256"'),key)
}
for(const match of (html+sources.map(f=>read(f)).join('\n')).matchAll(/(?:data-icon=|\bi\(|\baction\()['"]([\w-]+)['"]/g)){
  if(!['primary','secondary','tertiary','quaternary','destructive','link'].includes(match[1]))assert.ok(roles[match[1]],match[1])
}
for(const [name] of settings.icons)assert.ok(roles[name],name)
for(const name of ['left','right','message','hand','gear','send','search','switcher'])assert.ok(symbols[name],name)
for(const f of [...assets,...entries,'index.html','README.md']){
  if(f==='assets/AlloVariable.woff2')continue
  if(f.endsWith('.png')){
    assert.equal(f,'assets/atop.png')
    continue
  }
  assert.ok(/\.(js|css|svg|json|html|md)$/.test(f),f)
  const txt=read(f)
  assert.doesNotMatch(txt,/figma\.com|SF Symbols|SF Pro|system-ui|apple-system|Ready for review/i,f)
  if(f.endsWith('.js')&&!f.endsWith('/icons.js'))assert.doesNotMatch(txt,/<svg(?! class="leaders")|<i class="ph-/i,f)
  assert.doesNotMatch(txt,/(?:\/Users\/|\/private\/tmp\/|(?:node|file)-id=|gh[pousr]_[a-z0-9]{25,}|BEGIN [A-Z ]+PRIVATE KEY)/i,f)
  for(const link of txt.matchAll(/https?:\/\/([^/\s"'<>]+)/g))assert.ok(['github.com','itsgracefrancia.github.io','www.w3.org','developer.apple.com','webkit.org'].includes(link[1]),'Unexpected host in '+f)
}
console.log(components.filter(c=>c.group!=='Widgets').length+' components · '+widgets.length+' widgets · '+settings.groups.flatMap(g=>g.items).length+' Settings destinations · '+values.size+' design values')
console.log(agents.length+' agents · '+totalSessions+' sessions · '+search.length+' search results · '+Object.keys(artwork).length+' Phosphor SVGs')
console.log('All offline checks passed.')
