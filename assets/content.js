import {widgetPath} from './paths.js'
import {slug,point,termText} from './library.js'
async function load(name){
  const r=await fetch('./content/'+name+'.json')
  if(!r.ok)throw Error('Dictionary data unavailable')
  return r.json()
}
export async function read(){
  const [site,components,tokens,settings,widgets]=await Promise.all(
    ['site','components','tokens/product','settings','widgets'].map(load))
  const values=new Map(tokens.flatMap(group=>group.items.map(t=>[t.name,t])))
  for(const t of values.values())document.documentElement.style.setProperty('--at-'+t.name,t.value)
  return {site,components,tokens,settings,widgets,values}
}

// Earlier guide links still resolve to their shortest useful destination.
const oldPaths={
  patterns:'components/approval','patterns/open-session':'components/sessions','patterns/permissions':'components/approval','patterns/missing':'components/conversation-header',
  journeys:'components','agent-ui':'components/agents','agent-ui/tasks':'components/tasks','agent-ui/identity':'components/status',
  'agent-ui/chat':'components/composer','agent-ui/consent':'components/approval','agent-ui/recovery':'components/approval',
  'get-started':'components','get-started/design':'foundations','get-started/content':'foundations:rule-type',
  'get-started/build':'foundations:rule-size','get-started/checklist':'foundations','get-started/develop':'foundations',
  'get-started/maintain':'components',updates:'components','release-phases':'components',
  tools:'foundations','tools/display':'components/shell','tools/states':'components/conversation-header','tools/tokens':'foundations',
  'inventory':'widgets','foundations/tokens':'foundations','foundations/icons':'foundations:symbols','foundations/keyboard':'components/glass','foundations/access':'components/glass'
}
const ruleFor={layout:'size',grid:'size',radius:'size',borders:'spacing',identity:'colour',materials:'colour',content:'type'}
export function route(hash,data) {
  const [path,anchor='']=hash.replace(/^#\/?/,'').split(':')
  let [url,focus=anchor]=(Object.hasOwn(oldPaths,path)?oldPaths[path]:path).split(':')
  const [name,id,view]=url.split('/')
  if(!name||name==='design-system')return {page:'components',home:true,focus}
  if(name==='components'&&id){
    const c=data.components.find(c=>c.id===id||c.aliases.includes(id))
    if(c)return {page:c.group==='Widgets'?'widgets':name,entry:c,view:view==='anatomy'||focus==='anatomy'?'anatomy':'live',focus}
    return {page:name}
  }
  if(name==='inventory'||name==='surfaces'){
    if(id==='settings'||focus.startsWith('pref-'))return {page:'components',entry:data.components.find(c=>c.id==='settings'),view:'live',focus}
    return {page:'widgets',focus}
  }
  if(name==='widgets'&&id){
    const w=data.widgets.find(w=>w.id===id)
    if(w?.entry)return {page:name,entry:data.components.find(c=>c.id===w.entry),view:view==='anatomy'?'anatomy':'live',focus}
    if(w)return {page:name,focus:'widget-'+w.id}
  }
  if(name==='foundations'&&id){
    const rule=Object.hasOwn(ruleFor,id)?ruleFor[id]:id
    return {page:name,focus:focus||'rule-'+rule}
  }
  if(data.site.sections.some(s=>s.id===name))return {page:name,focus}
  return {page:'components',unknown:true}
}

export function terms({site,components,tokens,settings,widgets}){
  const result=[]
  const add=(title,group,path,icon,description='')=>result.push({title,group,path,icon,haystack:[title,group,description].join(' ').toLowerCase()})
  for(const section of site.sections)add(section.name,'Section',section.id,section.icon,section.description)
  for(const c of components)if(c.group!=='Widgets')add(c.title,c.group,'components/'+c.id,c.icon,termText(c))
  for(const [id,title,heading,text] of site.rules)add(title,'Foundations','foundations:rule-'+id,'layers',heading+' '+text)
  for(const group of tokens)for(const t of group.items)add(t.name,point(t.value),'foundations:token-'+t.name,'layers','token --at-'+t.name+' '+t.value+' '+t.use+' '+group.label)
  add('Phosphor icons','Foundations','foundations:symbols','grid','Phosphor SVG icons Regular Bold Fill hand question mark check status Allo Variable')
  for(const group of settings.groups)for(const title of group.items)add(title,'Settings · '+group.section,'components/settings:pref-'+slug(title),'gear',title==='General'?settings.notes.flat().join(' '):'')
  for(const w of widgets)add(w.title,'Widget',widgetPath(w),w.icon,w.description+' '+w.states.join(' ')+(w.entry?' '+termText(components.find(c=>c.id===w.entry)):''))
  return result
}
