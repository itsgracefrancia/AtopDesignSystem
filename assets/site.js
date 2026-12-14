import { icon as i, escapeHTML as esc } from './icons.js'
import { createContent, slug } from './content.js'
import { mountSpecimens } from './specimens.js'

const $ = id=>document.getElementById(id)
const main=$('main'),nav=$('nav'),outline=$('outline'),menu=$('menu'),dialog=$('finder'),query=$('query')
const compact = matchMedia('(max-width: 940px)')
const phases = {review:'Ready for review',inventory:'Current inventory',guide:'Guide'}
const read = async file=>{
  const res=await fetch('./content/'+file)
  if(!res.ok)throw Error('Could not load '+file)
  return file.endsWith('.json') ? res.json() : res.text()
}
let toastTimer
function toast(message) {
  clearTimeout(toastTimer)
  $('toast').textContent=message
  $('toast').classList.add('shown')
  toastTimer=setTimeout(()=>$('toast').classList.remove('shown'),2000)
}
function openNav(value) {
  menu.setAttribute('aria-expanded',value)
  document.body.classList.toggle('nav-closed',!value)
  nav.inert=!value
  $('scrim').hidden=!value||!compact.matches
  main.inert=outline.inert=value&&compact.matches
  if(compact.matches&&value)nav.querySelector('[aria-current]')?.focus()
}
function icons() {
  document.querySelectorAll('[data-icon]').forEach(n=>{n.innerHTML=i(n.dataset.icon,n===menu?20:17)})
}
function wireNavigation() {
  openNav(!compact.matches)
  compact.addEventListener('change',()=>openNav(!compact.matches))
  menu.onclick=()=>openNav(menu.getAttribute('aria-expanded')!=='true')
  $('scrim').onclick=()=>{openNav(false);menu.focus()}
  nav.addEventListener('click',event=>{if(event.target.closest('a')&&compact.matches) openNav(false)})
  document.querySelector('.skip').onclick=event=>{event.preventDefault();if(compact.matches)openNav(false);main.focus();scrollTo(0,0)}
  document.addEventListener('keydown',event=>{
    if(!dialog.open&&event.key==='Escape'&&compact.matches&&!$('scrim').hidden) {openNav(false);menu.focus()}
  })
  document.addEventListener('click',async event=>{
    const btn=event.target.closest('[data-copy]')
    if(!btn)return
    const target=btn.dataset.copy
    try {
      await navigator.clipboard.writeText(target)
      toast('Copied '+target)
    }catch{
      const range=document.createRange()
      range.selectNodeContents(btn)
      const selection=getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      toast('Value selected. Use your keyboard to copy.')
    }
  })
}
function setupSearch({site,components,pages,tokens,inventory}) {
  const list=pages.map(page=>({path:page.path,title:page.title,group:page.section.label,
    extra:[page.label,page.keywords,page.lead].join(' '),icon:page.section.icon}))
  for(const g of tokens)for(const t of g.items)list.push({
    path:'foundations/tokens:token-'+t.name,title:'--at-'+t.name,group:'Token · '+t.value,extra:t.use+' '+t.value,icon:'layers'
  })
  for(const group of inventory.settings)for(const label of group.items)list.push({
    path:'inventory/settings:pref-'+slug(label),title:label,group:'Settings · '+group.section,extra:'settings preference menu '+(label==='General'?inventory.general.flat().join(' '):''),icon:'gear'
  })
  for(const w of inventory.widgets)list.push({
    path:'inventory/widgets:widget-'+slug(w.name),title:w.name,group:'Widget · '+w.group,extra:'widget '+w.coverage+' '+w.options,icon:w.icon
  })
  for(const c of components) list.find(item=>item.path==='components/'+c.id).extra+=' '+c.states+' '+c.properties
  let current=0,results=[]
  const matches=$('matches')
  function focus(index) {
    if(!results.length){query.removeAttribute('aria-activedescendant');return}
    current=(index+results.length)%results.length
    const options=matches.querySelectorAll('[role="option"]')
    options.forEach((item,k)=>item.setAttribute('aria-selected',k===current))
    query.setAttribute('aria-activedescendant','result-'+current)
    options[current]?.scrollIntoView({block:'nearest'})
  }
  function filter() {
    const value=query.value.trim().toLowerCase(),terms=value.split(/\s+/)
    const rank=item=>{
      const name=item.title.toLowerCase(),text=(item.title+' '+item.group+' '+item.extra).toLowerCase()
      if(terms.some(term=>!text.includes(term)))return 0
      return name===value?8:name.startsWith(value)?6:name.includes(value)?5:terms.every(term=>name.includes(term))?4:2
    }
    const suggestions=['components/agents','components/composer','components/approval','inventory/widgets','inventory/settings','foundations/tokens','patterns','get-started/checklist']
    results=value?list.filter(rank).sort((a,b)=>rank(b)-rank(a)):suggestions.map(path=>list.find(r=>r.path===path))
    matches.innerHTML=results.length?results.map((r,k)=>`<div role="option" aria-selected="false" id="result-${k}" data-position="${k}">
      ${i(r.icon,17)}<div><strong>${esc(r.title)}</strong><span>${esc(r.group)}</span></div>${i('right',14)}</div>`).join(''):'<div class="empty-results">No matches. Try “model”, “focus” or “widgets”.</div>'
    $('result-count').textContent=value?results.length+(results.length===1?' result':' results'):'Useful pages'
    matches.scrollTop=0;focus(0)
  }
  function visit(k) {
    if(!results[k])return
    dialog.close()
    if(compact.matches)openNav(false)
    const hash='#/'+results[k].path
    if(location.hash===hash) window.dispatchEvent(new Event('hashchange'))
    else location.hash=hash
  }
  function openSearch() {
    if(dialog.open)return
    query.value=''
    dialog.showModal()
    query.focus()
    filter()
  }
  $('shortcut').dataset.shortcut=/Mac|iPad|iPhone/.test(navigator.platform)?'⌘ K':'Ctrl K'
  $('search').onclick=openSearch
  $('close-search').onclick=()=>dialog.close()
  query.oninput=filter
  matches.onclick=e=>{const opt=e.target.closest('[data-position]');if(opt)visit(+opt.dataset.position)}
  query.onkeydown=e=>{
    if(e.isComposing)return
    if(e.key==='Enter'){e.preventDefault();visit(current)}
    if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();focus(current+(e.key==='ArrowUp'?-1:1))}
    if(e.key==='Escape'){e.preventDefault();dialog.close()}
  }
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return
    const rect=dialog.getBoundingClientRect()
    if(e.clientY<rect.top||e.clientY>rect.bottom||e.clientX<rect.left||e.clientX>rect.right)dialog.close()})
  document.addEventListener('keydown',e=>{
    if(((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')||
      (e.key==='/'&&!dialog.open&&!e.target.matches('input,textarea,select'))){
      e.preventDefault();openSearch()
    }
  })
}
async function start(){
  icons()
  const [site,components,tokens,inventory,journeys,checks]=await Promise.all(
    ['site','components','tokens/product','inventory','journeys','checklist'].map(name=>read(name+'.json')))
  const pages=site.sections.flatMap(section=>section.pages.map(page=>({...page,section})))
  const data={site,components,tokens,inventory,journeys,checks,pages}
  const content=createContent(data)
  tokens.forEach(g=>g.items.forEach(t=>document.documentElement.style.setProperty('--at-'+t.name,t.value)))
  nav.innerHTML=`<div class="nav-list">${site.sections.map(section=>`<details id="nav-${section.id}" ${['get-started','foundations','components'].includes(section.id)?'open':''}>
    <summary>${i(section.icon,17)}<span>${esc(section.label)}</span>${i('right',13)}</summary>
    <div>${section.pages.map(page=>`<a href="#/${page.path}">${esc(page.label)}</a>`).join('')}</div>
  </details>`).join('')}</div>
  <a class="nav-version" href="#/updates">${i('history',15)}<span>Guide v${esc(site.version)}</span>${i('arrow',14)}</a>`
  wireNavigation()
  setupSearch(data)
  let dispose=()=>{},seq=0,current='',anchors=[]
  const cache=new Map()
  function updateOutline(){
    const active=anchors.filter(el=>el.getBoundingClientRect().top<130).at(-1)||anchors[0]
    outline.querySelectorAll('[data-heading]').forEach(a=>a.classList.toggle('here',active&&a.dataset.heading===active.id))
  }
  addEventListener('scroll',updateOutline,{passive:true})
  function pagination(idx,dir) {
    const page=pages[idx+dir]
    if(!page)return '<span></span>'
    return `<a href="#/${page.path}">${dir<0?i('left',16):''}<div><small>${dir<0?'Previous':'Next'}</small><strong>${esc(page.title)}</strong></div>${dir>0?i('right',16):''}</a>`
  }
  async function render() {
    const run=++seq
    const [path,anchor]=location.hash.replace(/^#\/?/,'').split(':')
    const p=pages.find(item=>item.path===(path||'get-started'))
    if(!p) {
      dispose();current='';anchors=[];outline.innerHTML=''
      main.innerHTML='<h1>Page not found</h1><p>This page may have moved. <a href="#/get-started">Return to the guide</a> or use Search.</p>'
      return
    }
    if(current===p.path&&anchor){content.jump(anchor);return}
    const source=cache.get(p.file)||await read(p.file)
    cache.set(p.file,source)
    if(seq!==run)return
    dispose()
    current=p.path
    const idx=pages.findIndex(page=>page.path===p.path)
    const home=p.path==='get-started'
    nav.querySelectorAll('[aria-current]').forEach(a=>a.removeAttribute('aria-current'))
    const selected=nav.querySelector('a[href="#/'+p.path+'"]')
    selected.setAttribute('aria-current','page')
    selected.closest('details').open=true
    if(selected.offsetTop<nav.scrollTop+10||selected.offsetTop+64>nav.scrollTop+nav.clientHeight) nav.scrollTop=selected.offsetTop-nav.clientHeight/3
    if(compact.matches)openNav(false)
    document.title=home?p.title:p.title+' · Atop Design System'
    main.innerHTML=`<article class="${home?'home':''}">
        <div class="trail"><a href="#/${p.section.id}">${esc(p.section.label)}</a>${i('right',12)}<span>${esc(p.label)}</span>
          ${home?`<span class="version">v${site.version}</span>`:`<span class="phase ${p.phase}">${phases[p.phase]}</span>`}</div>
        <h1>${esc(p.title)}</h1>
        <p class="lead">${esc(p.lead)}</p>
        ${content.render(source,p)}
      </article>
      <div class="prev-next">${pagination(idx,-1)}${pagination(idx,1)}</div>
      <footer><span>© 2026 Atop · All rights reserved</span>
        <a href="${site.repo}/blob/main/content/${p.file}">Page source ${i('external',13)}</a>
        <a href="${site.repo}">GitHub ${i('external',13)}</a></footer>`
    content.wireContent(main)
    dispose=mountSpecimens(main,journeys)
    anchors=[...main.querySelectorAll('article>h2')]
    outline.innerHTML=`<div>${anchors.length?`<strong>On this page</strong>${anchors.map(h=>`<a data-heading="${h.id}" href="#/${p.path}:${h.id}">${esc(h.textContent.trim())}</a>`).join('')}`:''}
      <a class="source-link" href="${site.repo}/blob/main/content/${p.file}">${i('code',15)} Page source</a></div>`
    if(run>1)main.focus({preventScroll:true})
    scrollTo(0,0)
    if(anchor) content.jump(anchor)
    updateOutline()
  }
  addEventListener('hashchange',()=>render().catch(errorPage))
  await render()
}
function errorPage(error) {
  console.error(error)
  main.innerHTML='<h1>Unable to open the guide</h1><p>Check your connection and <a href="./">try again</a>. You can also <a href="https://github.com/itsgracefrancia/AtopDesignSystem/tree/main/content">read the documents on GitHub</a>.</p>'
}
start().catch(errorPage)
