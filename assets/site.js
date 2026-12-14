import {icon as i,escapeHTML as esc} from './icons.js'
import {widgetsPage,setupSettings,setupWidgets} from './panes.js'
import {read,route,terms} from './content.js'
import {dictionary,entry,applyFilters,foundations,matches} from './library.js'
import {mountSpecimens,mountFigures} from './specimens.js'

const $=id=>document.getElementById(id)
const main=$('main'),nav=$('nav'),finder=$('finder'),query=$('query')
const filters={group:'All',q:''}
const publicURL='https://itsgracefrancia.github.io/AtopDesignSystem/index.html'
let active,libraryReturn,release=()=>{},timeout
function announce(text){
  clearTimeout(timeout)
  $('notice').textContent=text
  timeout=setTimeout(()=>{$('notice').textContent=''},2600)
}
function appearance(event){
  const mode=document.documentElement.dataset.mode
  const name={system:'System',light:'Light',dark:'Dark'}[mode]
  const next={system:'Light',light:'Dark',dark:'System'}[mode]
  const button=$('theme-toggle')
  button.title=name+' appearance · Switch to '+next
  button.setAttribute('aria-label',button.title)
  button.innerHTML=i({system:'monitor',light:'sun',dark:'moon'}[mode],17)
  if(event)announce(name+' appearance')
}
function menu(data){
  $('nav-items').innerHTML=data.site.sections.map(s=>`<a class="index-row" href="#/${s.id}"><span class="index-icon">${i(s.icon,19)}</span><span><b>${s.name}</b><small>${s.description}</small></span>${i('right',13)}</a>`).join('')
  $('menu').onclick=()=>{$('menu').focus({preventScroll:true});nav.showModal()}
  for(const box of [nav,finder]){
    box.querySelector('.dismiss').onclick=()=>box.close()
    box.addEventListener('click',event=>{
      if(event.target.closest('a'))box.close()
      if(event.target===box){
        const {bottom,left,right}=box.getBoundingClientRect()
        if(event.clientY>bottom||event.clientX<left||event.clientX>right)box.close()
      }
    })
  }
  const db=terms(data)
  let list=[],selection=0
  function select(n){
    if(!list.length)return
    selection=(n+list.length)%list.length
    const option=$('match-'+selection)
    $('results').querySelector('[aria-selected=true]')?.setAttribute('aria-selected','false')
    option.setAttribute('aria-selected','true')
    query.setAttribute('aria-activedescendant',option.id)
    option.scrollIntoView({block:'nearest'})
  }
  function update(){
    const value=query.value.toLowerCase().trim()
    const rank=item=>{
      const key=item.title.toLowerCase()
      return key===value?100:key.startsWith(value)?80:key.includes(value)?60:item.group.toLowerCase().includes(value)?30:10
    }
    list=value?db.filter(item=>matches(item.haystack,value)).sort((a,b)=>rank(b)-rank(a)):
      ['widgets/ai-agents','components/dropdown','components/approval','foundations:rule-size','components/settings','components/sessions'].map(path=>db.find(item=>item.path===path))
    $('results').innerHTML=list.length?list.map(({title,group,icon},n)=>`<div id="match-${n}" class="result" role="option" aria-selected="false" data-match="${n}">${i(icon,16)} <b>${esc(title)}</b><small>${esc(group)}</small></div>`).join(''):'<div class="no-result">No matches. Try a component name or value.</div>'
    $('result-count').textContent=value?list.length+(list.length===1?' result':' results'):'Quick links'
    query.removeAttribute('aria-activedescendant')
    select(0)
  }
  function open(){
    if(nav.open)nav.close()
    if(!finder.open){query.value='';finder.showModal();update()}
    query.focus()
  }
  function pick(n){
    if(!list[n])return
    finder.close()
    const target='#/'+list[n].path
    if(location.hash===target)render(data)
    else location.hash=target
  }
  $('guide-search').onclick=()=>{$('guide-search').focus({preventScroll:true});open()}
  query.oninput=update
  query.addEventListener('keydown',event=>{
    if(event.isComposing)return
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){
      event.preventDefault()
      select(selection+(event.key==='ArrowUp'?-1:1))
    }else if(event.key==='Enter'){event.preventDefault();pick(selection)}
    else if(event.key==='Escape'){event.preventDefault();finder.close()}
  })
  $('results').onclick=e=>{
    const row=e.target.closest('[data-match]')
    if(row)pick(+row.dataset.match)
  }
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.defaultPrevented)return
    if((e.key.toLowerCase()==='k'&&(e.metaKey||e.ctrlKey))||(e.key==='/'&&!e.target.closest('input,textarea,select,[contenteditable]'))){
      e.preventDefault();open()
    }
  })
}
function syncHeader(){
  document.body.classList.toggle('moved',window.scrollY>3)
}
function goto(item){
  if(item.tagName==='DETAILS')item.open=true
  item.tabIndex=-1
  item.focus({preventScroll:true})
  item.scrollIntoView({block:'start'})
  item.classList.add('located')
}
function render(data,first=false) {
  const previous=active
  active=route(location.hash,data)
  const {page,home,focus,unknown}=active
  const c=active.entry
  if(previous?.page==='components'&&!previous.entry&&c&&c.group!=='Widgets'){
    libraryReturn={y:scrollY,home:previous.home,id:c.id}
  }else if(page!=='components'){
    libraryReturn=null
  }
  const back=previous?.entry&&page==='components'&&!c&&libraryReturn&&Boolean(home)===Boolean(libraryReturn.home)
  if(!back&&page==='components'&&!c)Object.assign(filters,{q:'',group:'All'})
  nav.close();finder.close()
  release()
  document.body.classList.toggle('is-home',!!home)
  const section=data.site.sections.find(s=>s.id===page)
  document.title=home?data.site.name:(c?.title||section.name)+' · '+data.site.name
  if(c)main.innerHTML=entry(data,c,active.view)
  else if(page==='components'){
    main.innerHTML=dictionary(data,home,filters)
    applyFilters(main,data.components,filters)
  }else if(page==='foundations')main.innerHTML=foundations(data)
  else main.innerHTML=widgetsPage(data)
  setupSettings(main,data.settings,focus)
  setupWidgets(main)
  const stopLab=mountSpecimens(main),stopFigures=mountFigures(main)
  release=()=>{stopLab();stopFigures()}
  const target=focus&&document.getElementById(focus)
  if(target&&main.contains(target))goto(target)
  else if(back){
    window.scrollTo(0,libraryReturn.y)
    main.querySelector('#term-'+libraryReturn.id+' a')?.focus({preventScroll:true})
    libraryReturn=null
  }else {
    window.scrollTo(0,0)
    if(!first)main.focus({preventScroll:true})
  }
  syncHeader()
  if(unknown)announce('No matching entry. Showing the dictionary.')
}
function interactions(data){
  main.addEventListener('input',event=>{
    if(!event.target.closest('.filter-field'))return
    filters.q=event.target.value
    applyFilters(main,data.components,filters)
  })
  main.addEventListener('click',async event=>{
    const target=event.target.closest('button,a')
    if(!target)return
    if(target.hasAttribute('data-return')&&libraryReturn?.home){
      event.preventDefault()
      location.hash='#/design-system'
      return
    }
    if(target.hasAttribute('data-filter')||target.hasAttribute('data-clear')){
      filters.group=target.dataset.filter||'All'
      if(target.hasAttribute('data-clear')){
        filters.q=''
        const field=main.querySelector('.filter-field input')
        field.value=''
        field.focus()
      }
      applyFilters(main,data.components,filters)
    }
    if(target.hasAttribute('data-view')){
      const view=target.dataset.view
      main.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view))
      main.querySelectorAll('[data-panel]').forEach(panel=>{panel.hidden=panel.dataset.panel!==view})
      main.dispatchEvent(new Event('example-resize'))
      active.view=view
      history.replaceState(null,'','#/'+(active.entry.group==='Widgets'?'widgets/ai-agents':'components/'+active.entry.id)+(view==='live'?'':'/'+view))
    }
    if(target.hasAttribute('data-copy')||target.hasAttribute('data-share')){
      const link=target.hasAttribute('data-share')
      const pref=main.querySelector('.settings-lab [data-destination][aria-pressed=true]')?.dataset.destination
      const sub=active.view==='live'?(pref&&pref!=='general'?':pref-'+pref:''):'/'+active.view
      const text=link?publicURL+'#/'+(active.entry.group==='Widgets'?'widgets/ai-agents':'components/'+active.entry.id)+sub:target.dataset.copy
      try{
        await navigator.clipboard.writeText(text)
        announce(link?'Link copied':text+' copied')
      }catch{announce('Copy unavailable. Select the value or address directly.')}
    }
  })
  document.querySelector('.skip').onclick=e=>{e.preventDefault();(main.querySelector('.chapters')||main).scrollIntoView();(main.querySelector('.chapters h1 a')||main).focus({preventScroll:true})}
  addEventListener('scroll',syncHeader,{passive:true})
  addEventListener('hashchange',()=>render(data))
  history.scrollRestoration='manual'
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=i(el.dataset.icon,el.closest('footer')?13:16))
document.addEventListener('appearance',appearance)
appearance()
read().then(data=>{
  menu(data)
  interactions(data)
  render(data,true)
}).catch(error=>{
  main.innerHTML='<div class="load wrap"><h1>Couldn’t load the dictionary</h1><p>Check the connection and try again.</p><button class="soft-button">Reload</button></div>'
  main.querySelector('button').onclick=()=>location.reload()
  console.error(error)
})
