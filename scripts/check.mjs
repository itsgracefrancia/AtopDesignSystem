// Run from any directory with Node.js 20 or later. No network or third-party packages.
import {readFileSync, readdirSync, existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
const base=fileURLToPath(new URL('../',import.meta.url))
const read=path=>readFileSync(base+path,'utf8')
const data=name=>JSON.parse(read('content/'+name+'.json'))
const site=data('site'), tokens=data('tokens/product'), components=data('components')
const inventory=data('inventory'), journeys=data('journeys'), checks=data('checklist')
const pages=site.sections.flatMap(section=>section.pages)
const routes=new Set(pages.map(p=>p.path))
const slug=text=>text.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')
const check=(value,message)=>assert.ok(value,message)
function files(folder=''){
  return readdirSync(base+folder,{withFileTypes:true}).flatMap(item=>{
    if(['.git','node_modules','.DS_Store'].includes(item.name))return []
    const path=folder+item.name
    check(!item.isSymbolicLink(),'Unexpected link at '+path)
    return item.isDirectory()?files(path+'/'):[path]
  })
}
const paths=files()
const source=read('assets/specimens.js')
const renderer=read('assets/content.js')
const ids=new Set()
const links=[]
check(routes.size===pages.length,'Duplicate page route')
check(new Set(pages.map(p=>p.file)).size===pages.length,'Repeated content file')
for(const page of pages){
  const path=page.path
  check(/^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(path),'Invalid path '+path)
  check(['guide','review','inventory'].includes(page.phase),'Missing phase '+path)
  check(page.title&&page.label&&page.lead&&page.keywords,'Missing page fields '+path)
  const text=read('content/'+page.file)
  check(text.trim().length>100,'Empty page '+path)
  for(const match of text.matchAll(/^## (.+)$/gm)){
    const id=path+':'+slug(match[1])
    check(!ids.has(id),'Duplicate heading '+id)
    ids.add(id)
  }
  for(const match of text.matchAll(/\]\(#\/([a-z0-9/:-]+)\)/g))links.push(match[1])
  for(const match of text.matchAll(/^::(\w+)(?: ([\w-]+))?$/gm)){
    const [,block,key]=match
    check(renderer.includes("case '"+block+"'"),'Unknown block '+block)
    if(block==='demo')check(source.includes('  '+key+': ['),'Unknown specimen '+key)
    if(block==='tokens'&&key)check(tokens.some(group=>group.id===key),'Missing tokens '+key)
    if(block==='steps')check(journeys[key],'Unknown sequence '+key)
    if(block==='index')check(site.sections.some(group=>group.id===key),'Missing index '+key)
  }
  for(const block of text.split(/\n\s*\n/)){
    if(!block.startsWith('|'))continue
    const rows=block.trim().split('\n')
    check(rows.length>=3&&rows.every(r=>r.split('|').length===rows[0].split('|').length),'Malformed table in '+path)
  }
}
for(const group of inventory.settings)for(const item of group.items)ids.add('inventory/settings:pref-'+slug(item))
for(const item of inventory.widgets){
  ids.add('inventory/widgets:widget-'+slug(item.name))
  links.push(item.route)
}
for(const link of links)check(routes.has(link)||ids.has(link),'Unknown link '+link)
for(const c of components){
  const page=pages.find(p=>p.path==='components/'+c.id)
  check(page?.phase==='review','Missing component page '+c.id)
  check(read('content/'+page.file).includes('::demo '+c.id),'Missing example '+c.id)
  check(c.group&&c.states&&c.properties&&c.description,'Incomplete component '+c.id)
}
for(const file of paths.filter(path=>path.startsWith('content/')&&path.endsWith('.md'))){
  check(pages.some(p=>'content/'+p.file===file),'Unlisted page '+file)
}
const names=new Set()
for(const item of tokens.flatMap(group=>group.items)){
  check(!names.has(item.name),'Duplicate product token '+item.name)
  check(/^[a-z][a-z-]*$/.test(item.name)&&/^(#[0-9a-f]{6}([0-9a-f]{2})?|\d+(\.\d+)?(px|ms))$/.test(item.value)&&item.use,'Invalid token '+item.name)
  names.add(item.name)
}
for(const m of read('assets/specimens.css').matchAll(/var\(--at-([a-z-]+)/g)){
  check(names.has(m[1]),'Undefined product token '+m[1])
}
check(journeys.task.length===19&&journeys.sessions.length===12,'Reconcile the documented journey lengths')
for(const steps of Object.values(journeys)){
  for(const [title,copy,scene] of steps)check(title&&copy&&source.includes("'"+scene+"'"),'Unknown state '+title)
}
check(checks.every(([label,items])=>label&&items.length),'Malformed review checks')
for(const m of read('index.html').matchAll(/(?:href|src)="\.\/([^"]+)"/g))check(existsSync(base+m[1]),'Missing asset '+m[1])
for(const path of paths.filter(f=>f.endsWith('.js')))execFileSync(process.execPath,['--check',base+path])
for(const f of paths){
  if(f==='assets/atop.png'){
    const hash=createHash('sha256').update(readFileSync(base+f)).digest('hex')
    check(hash==='6b1f471682ad74faae41675bdd863fd950dbb9f65a572e77d07278a0677b310a','Check application artwork before changing the identity reference')
    continue
  }
  const text=read(f)
  check(!text.includes('\0'),'Binary content needs manual review in '+f)
  check(!/(?:github_pat_|gh[pousr]_|sk-)[a-zA-Z0-9_-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(text),'Review potential credential in '+f)
  check(!/\/(?:Users|home|private\/tmp)\/[^/\s]+\/|[A-Za-z]:\\Users\\/.test(text),'Personal path in '+f)
  for(const m of text.matchAll(/https?:\/\/([^/"'\s)]+)/g)){
    check(['github.com','itsgracefrancia.github.io','www.w3.org'].includes(m[1]),'Review external address in '+f)
  }
}
console.log('Checked '+routes.size+' pages, '+components.length+' components, '+names.size+' tokens and '+links.length+' content links.')
console.log('Checked '+Object.values(journeys).flat().length+' guided states, '+inventory.widgets.length+' widget entries and '+inventory.settings.flatMap(g=>g.items).length+' Settings destinations.')
console.log('All checks passed. Review visual and keyboard behavior before publishing.')
