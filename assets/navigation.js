import {entryPath,widgetPath} from './paths.js'
import {icon as i,escapeHTML as esc} from './icons.js'

export const groups=['Conversation','Files','Windows','Dashboard','Meetings','Setup','Controls','Settings']
const groupPath=group=>'components:group-'+group.toLowerCase()
export const category=path=>groups.find(g=>groupPath(g).endsWith(':'+path))

// Move a single navigation tree into a native modal on narrow displays.
export function setupNavigation({site,components,widgets},onRepeat){
  const get=id=>document.getElementById(id)
  const panel=get('rail'),drawer=get('nav'),nav=get('nav-items'),trigger=get('menu')
  const compact=window.matchMedia('(max-width: 899px)')
  const sections=[
    ['components','Components','grid'],['foundations','Foundations','layers'],
    ['widgets','Widgets','layout'],['components/settings','Settings','gear']
  ]
  const link=(path,title,icon='')=>`<a href="#/${path}">${icon?i(icon,18):''}${esc(title)}</a>`
  const heading=label=>`<p class="rail-label">${label}</p>`
  const index=groups.map(group=>{
    const items=components.filter(c=>c.group===group)
    return `<section class="rail-section">
      <div>${link(groupPath(group),group==='Settings'?'Settings controls':group)}
        <button aria-label="${group} components" aria-controls="group-${group}" aria-expanded="${group==='Conversation'}">${i('right',12)}</button>
      </div>
      <div class="sub-items" id="group-${group}">${items.map(c=>link('components/'+c.id,c.title)).join('')}</div>
    </section>`
  }).join('')
  nav.innerHTML=`<div class="rail-top">${sections.map(row=>link(...row)).join('')}</div>
    <div class="rail-list" data-list="components">${heading('Browse components')}${index}</div>
    <div class="rail-list" data-list="foundations" hidden>${heading('Foundations')}${site.rules.map(([key,name])=>link('foundations:rule-'+key,name)).join('')}${link('foundations:symbols','Phosphor icons')}</div>
    <div class="rail-list" data-list="widgets" hidden>${heading('Widgets')}${widgets.map(w=>link(widgetPath(w),w.title)).join('')}</div>`
  const scroller=()=>nav.clientHeight<nav.scrollHeight?nav:nav.querySelector('.rail-list:not([hidden])')
  const current=()=>nav.querySelector('[aria-current=page]')
  const reveal=()=>{
    const a=current()
    if(!a||!a.offsetHeight)return
    const scrollerEl=scroller()
    if(!scrollerEl?.contains(a))return
    const r=a.getBoundingClientRect(),s=scrollerEl.getBoundingClientRect()
    if(r.bottom>s.bottom-4)scrollerEl.scrollTop+=r.bottom-s.bottom+8
    if(r.top<s.top+4)scrollerEl.scrollTop+=r.top-s.top-8
  }
  function relocate(){
    const wasOpen=drawer.open,focused=panel.contains(document.activeElement)
    if(wasOpen)drawer.close()
    if(compact.matches){
      drawer.append(panel)
      if(focused)trigger.focus({preventScroll:true})
    }else{
      get('dock').append(panel)
      if(wasOpen)(current()||get('guide-search')).focus({preventScroll:true})
      reveal()
    }
  }
  relocate()
  compact.addEventListener('change',relocate)
  trigger.onclick=()=>{
    if(!compact.matches)return
    trigger.focus({preventScroll:true})
    drawer.showModal()
    trigger.setAttribute('aria-expanded','true')
    reveal()
    ;(current()||get('close-nav')).focus({preventScroll:true})
  }
  drawer.addEventListener('close',()=>trigger.setAttribute('aria-expanded','false'))
  drawer.addEventListener('click',e=>{if(e.target===drawer)drawer.close()})
  get('close-nav').onclick=()=>drawer.close()
  panel.addEventListener('click',e=>{
    const button=e.target.closest('.rail-section button')
    if(button){
      button.dataset.manual='true'
      button.setAttribute('aria-expanded',button.getAttribute('aria-expanded')!=='true')
      return
    }
    const a=e.target.closest('a[href^="#/"]')
    if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    if(drawer.open)drawer.close()
    if(a.hash===location.hash){e.preventDefault();onRepeat()}
  })
  return active=>{
    const {page,entry,focus}=active
    const matched=category(focus)
    const section=entry?.id==='settings'?'components/settings':page
    const path=entry?entryPath(entry)
      :matched?groupPath(matched):focus?`${page}:${focus}`:section
    const group=matched||entry?.group
    const target=[...nav.querySelectorAll('a')].find(a=>a.hash==='#/'+path)
    for(const list of nav.querySelectorAll('[data-list]'))list.hidden=list.dataset.list!==page
    for(const a of nav.querySelectorAll('a')){
      a.removeAttribute('aria-current')
      a.classList.toggle('in-section',a.hash==='#/'+section&&!!target&&a!==target)
    }
    const parent=nav.querySelector('.rail-top a[href="#/'+section+'"]')
    ;(target||parent)?.setAttribute('aria-current','page')
    if(group){
      const toggle=get('group-'+group)?.previousElementSibling.querySelector('button')
      if(toggle&&toggle.dataset.manual!=='true'){
        for(const section of nav.querySelectorAll('.rail-section button:not([data-manual])'))
          section.setAttribute('aria-expanded',section===toggle)
      }
      toggle?.setAttribute('aria-expanded','true')
    }
    if(!entry&&!matched&&!focus){nav.scrollTop=0;nav.querySelector('.rail-list:not([hidden])').scrollTop=0}
    reveal()
  }
}
