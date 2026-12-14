import {icon as i,escapeHTML as esc} from './icons.js'
import {settingsCard,settingsExample,settingsDiagram} from './panes.js'
import {symbolsFor,symbolGuidance,macFigure,symbolNames} from './symbols.js'
import {figure} from './specimens.js'
import {partExamples} from './parts.js'
import {nativeExample} from './controls.js'

export const slug=value=>value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
export const point=value=>value.replace(/px$/,' pt')
export const sections=(site,page)=>`<nav class="chapters" aria-label="Design system">
  ${site.sections.map(({id,name})=>id===page?`<h1><a href="#/${id}" aria-current="page">${name}</a></h1>`:`<a href="#/${id}">${name}</a>`).join('')}
</nav>`
const copy=(text,label,word='')=>`<button class="copy plain" data-copy="${esc(text)}" aria-label="${esc(label)}" title="${esc(label)}">${i('copy',15)}${word}</button>`
const link=(path,title)=>`<a class="more-link" href="#/${path}">${esc(title)} ${i('right',12)}</a>`
const heading=(text,key)=>`<h2 id="${key}"><a class="jump-title" href="#/foundations:${key}">${text}${i('link',15)}</a></h2>`
const jumpList=(section,items)=>`<nav class="subnav" aria-label="Jump to">${items.map(([id,name])=>`<a href="#/${section}:${id}">${name}</a>`).join('')}</nav>`
const groupFilter=(groups,active)=>`<div class="segments library-filter" role="group" aria-label="Component group">${groups.map(name=>`<button data-filter="${name}" aria-pressed="${active===name}">${name==='Conversation'?'<span class="wide-name">Conversation</span><span class="short-name">Chat</span>':name}</button>`).join('')}</div>`
export const termText=c=>[c.title,c.group,c.measure,c.description,c.keywords,...c.aliases,...c.parts,...c.variants,...symbolNames(c.id)].join(' ').toLowerCase()
export const matches=(text,query)=>query.toLowerCase().trim().split(/\s+/).every(term=>text.includes(term))
const examples=(c,settings)=>`<article class="term-card" id="term-${c.id}" data-entry="${c.id}">
    ${['settings','sidebar'].includes(c.id)?settingsCard(c.id,settings):figure(c.id)}
    <div class="term-body"><h2><a href="#/components/${c.id}">${esc(c.title)}${i('right',16)}</a></h2>
      <p>${esc(c.description)}</p></div>
  </article>`
export function dictionary({site,components,settings},home,filters) {
  return (home?`<section class="sky" aria-label="Interactive sample with three agents and nine sessions">
      <div class="showcase" data-demo="showcase"></div>
    </section>`:'')+`<div class="wrap collection ${home?'intro':'interior'}">
    ${sections(site,'components')}
    <div class="filter-strip">${groupFilter(['All','Controls','Settings','Dashboard','Conversation'],filters.group)}
      <label class="filter-field">${i('search',16)}<input type="search" placeholder="Filter components" autocomplete="off" aria-label="Filter components" value="${esc(filters.q)}"></label>
      <span class="sr-only" id="group-count" role="status"></span>
    </div>
    <div class="dictionary">${components.filter(c=>c.group!=='Widgets').map(c=>examples(c,settings)).join('')}</div>
    <div id="empty" class="empty" hidden><h2>No matching components</h2><button data-clear class="soft-button">Clear filters</button></div>
  </div>`
}
export function applyFilters(main,components,filters){
  let count=0
  main.querySelectorAll('[data-filter]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.filter===filters.group))
  for(const c of components){
    const el=main.querySelector('#term-'+c.id)
    if(!el)continue
    const alsoControl=['dropdown','switch','slider','form-row'].includes(c.id)&&filters.group==='Controls'
    el.hidden=!(filters.group==='All'||filters.group===c.group||alsoControl)||!matches(termText(c),filters.q)
    if(!el.hidden)count++
  }
  main.querySelector('#empty').hidden=count!==0
  main.querySelector('#group-count').textContent=count+' matching component'+(count===1?'':'s')
}
const anatomy=c=>{
  const [id,k]=partExamples[c.id]||[c.id,0]
  return `<div class="parts-view">
    <div class="anatomy-figure" data-parts="${c.id}">
      ${figure(id,k,'detail',c.title+' · '+c.parts.join(', '))}<svg class="leaders" aria-hidden="true"></svg>
    </div>
    <ol>${c.parts.map((item,n)=>`<li><span aria-hidden="true">${n+1}</span>${esc(item)}</li>`).join('')}</ol>
  </div>`
}
const chip=t=>`<a class="value-link" href="#/foundations:token-${t.name}">${t.value.startsWith('#')?swatch(t):''}${t.name} <code>${point(t.value)}</code></a>`
const related={
  agents:'sessions',sessions:'agents',glass:'dashboard',dashboard:'agents',shell:'dashboard',status:'approval',approval:'composer',
  'quick-reply':'composer',composer:'approval',tasks:'conversation-header','conversation-header':'composer',
  dropdown:'form-row',switch:'form-row',slider:'form-row',checkbox:'radio',radio:'dropdown',menu:'conversation-header',
  button:'approval','text-field':'text-area','text-area':'text-field','form-row':'settings',settings:'sidebar',sidebar:'settings'
}
export const badge=reference=>`<span class="phase ${reference?'reference':''}">${reference?'Reference':'Ready for review'}</span>`
export function entry({components,values,settings},c,view='live'){
  const reference=macFigure(c.id)
  if(view==='macos'&&!reference)view='live'
  const pane=['settings','sidebar'].includes(c.id)
  const native=pane||c.demo==='native'
  const next=components.find(item=>item.id===related[c.id])
  const linkCopy=`<button class="soft-button share" data-share aria-label="Copy link to ${esc(c.title)}">${i('link',15)}<span>Copy link</span></button>`
  return `<article class="wrap interior definition">
    <div class="def-tools"><a href="#/${c.group==='Widgets'?'widgets':'components'}" data-return>${i('left',15)} ${c.group==='Widgets'?'Widgets':'Components'}</a>${linkCopy}</div>
    <div class="def-heading"><h1>${esc(c.title)}</h1>${badge(native)}</div>
    <p class="summary">${esc(c.description)}</p>
    <div class="workbench">
      <div class="demonstration">
        <div class="example-top">
          <div class="segments" role="group" aria-label="Example view">${(reference?['Live','Anatomy','macOS']:['Live','Anatomy']).map(v=>`<button data-view="${v.toLowerCase()}" aria-pressed="${view===v.toLowerCase()}">${v}</button>`).join('')}</div>
          <span>${native?'Native control · Sample values':'Sample data'}</span>
        </div>
        <div data-panel="live" ${view==='live'?'':'hidden'}>${pane?settingsExample(c.id,settings):native?nativeExample(c):`<div class="lab" data-demo="${c.demo}"></div>`}</div>
        <div data-panel="anatomy" ${view==='anatomy'?'':'hidden'}>${pane?settingsDiagram(c,settings):anatomy(c)}</div>
        ${reference?`<div data-panel="macos" ${view==='macos'?'':'hidden'}>${reference}</div>`:''}
        ${native?'<p class="fine">Sample values illustrate the control. Final defaults are still open.</p>':''}
      </div>
      <aside class="guidance" aria-label="Design guidance">
        <div class="measure">${i(native?'layers':'layout',17)}<strong>${esc(c.measure)}</strong></div>
        ${[['Use',c.use],['States',c.states],['Check',c.check]].map(([title,copy])=>`<section><h2>${title}</h2><p>${esc(copy)}</p></section>`).join('')}
        ${c.tokens.length?`<section><h2>Values</h2><div class="chips">${c.tokens.map(name=>chip(values.get(name))).join('')}</div></section>`:''}
        ${symbolsFor(c.id)}
        ${link(next.id==='agents'?'widgets/ai-agents':'components/'+next.id,next.title)}
      </aside>
    </div>
  </article>`
}
const swatch=t=>`<span class="swatch" aria-hidden="true" style="--swatch:${t.value}"></span>`
function mark(t,g){
  if(g==='colour')return swatch(t)
  if(g==='type')return `<span aria-hidden="true" class="type-sample" style="font-size:${t.value}">Aa</span>`
  if(g==='motion')return i('clock',16)
  if(t.name.includes('radius'))return `<span aria-hidden="true" class="radius-sample" style="border-top-right-radius:min(19px,${t.value})"></span>`
  return `<span aria-hidden="true" class="length-sample" style="--length:${t.value}"></span>`
}
function valuesList(group) {
  return `<dl class="values">${group.items.map(t=>`<div class="value" id="token-${t.name}">
    <dt><a href="#/foundations:token-${t.name}"><span class="glyph">${mark(t,group.id)}</span><code>${t.name}</code></a></dt>
    <dd>${esc(t.use)}</dd><dd><code>${point(t.value)}</code>${copy(point(t.value),'Copy '+t.name+' value')}</dd>
  </div>`).join('')}</dl>`
}
export function foundations({site,tokens,components}) {
  return `<div class="wrap interior">
    ${sections(site,'foundations')}
    ${jumpList('foundations',[...site.rules.map(r=>['rule-'+r[0],r[1]]),['symbols','SF Symbols']])}
    <div class="foundation-stack">${site.rules.map(([key,title,headline,description,term])=>`<section class="rule">
      <div class="rule-title">${heading(title,'rule-'+key)}<h3>${headline}</h3>
        <p>${description}</p>${link('components/'+term,components.find(c=>c.id===term).title)}
      </div>
      ${valuesList(tokens.find(g=>g.id===key))}
    </section>`).join('')}${symbolGuidance()}</div>
  </div>`
}
