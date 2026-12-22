import {icon as i,escapeHTML as esc} from './icons.js'
import {pill,glyph,tag,specimen,close} from './example-kit.js'
import {avatar,action} from './chat-parts.js'
import {titles,miniContent,readings} from './setup-preview.js'

const names={...titles,progress:'Build progress',pinned:'Pinned Agent',service:'Calendar services'}
const size=id=>id==='agents'?4:id==='clock'?1:2
const pages=()=>[['calendar','music','pinned','service'],['system','progress']]
const roster=()=>`<div class="widget roster">
  <div class="widget-title"><strong>AI Agents</strong><button class="glass view-all">View All ${i('right',11)}</button></div>
  <div class="roster-rows">${['Robin','Iris','Maya'].map((name,k)=>`<div class="person">
    ${avatar(name)}<div class="identity"><div><b>${name}</b><span class="work">Working</span></div>
    <span class="detail">${['Design','Writing','Engineering'][k]}</span></div>
    ${action('message','Quick Reply','quick','row-act',14)+action('right','Open sessions','pick','row-act',14)}</div>`).join('')}</div></div>`
function tile(id,s){
  if(id==='agents')return roster()
  if(id==='system')return readings()
  if(id==='progress')return '<div class="at-tile wide edit-text"><b>Build progress</b><strong>Reviewing changes</strong><small>4 of 6 checks complete</small></div>'
  if(id==='pinned')return `<div class="at-tile wide edit-pinned"><b>Pinned Agent</b>
    <div>${avatar('Iris')}<span>Iris<small>Writing</small></span><span class="work">${i('busy',13)} Working</span></div>Checking the release notes</div>`
  if(id==='service')return `<div class="at-tile wide edit-text"><span>${i('shield',18)} Calendar · Services</span></div>`
  if(id==='clock'&&s.seconds)return miniContent(id).replace('9:41 AM','9:41:08 AM')
  return miniContent(id)
}
function cell(id,s){
  const selected=s.selected===id
  const minus=tag('remove-'+id,'<img src="./assets/minus.svg" alt="" width="10" height="10">',
    `class="widget-minus" aria-label="Remove ${names[id]} from dashboard"`)
  const hit=tag('tile-'+id,'',`class="widget-hit" aria-label="${names[id]}${s.edit?' options':''}"
    ${s.edit?'aria-haspopup="menu" aria-expanded="'+(s.menu===id)+'"':''}`)
  return `<div class="edit-cell mini-${id}" data-tile="${id}" data-selected="${selected&&s.edit}">
    <div inert aria-hidden="true">${tile(id,s)}</div>${hit}${s.edit?minus:''}</div>`
}
const option=(act,label,attrs='role="menuitem"')=>tag(act,label,attrs)
function context(s){
  const id=s.menu
  const extra=id==='clock'?option('seconds',(s.seconds?i('check',14):'')+'Show Seconds',
    `role="menuitemcheckbox" aria-checked="${!!s.seconds}"`):''
  return `<div class="toolbar-list edit-menu" role="menu" aria-label="${names[id]} options">
    ${extra}${option('settings','Widget Settings…')+option('move','Move to Page '+(s.page?1:2))}
    ${option('remove-'+id,'Remove from Dashboard')}</div>`
}
const cardGroups={agents:'Built-in',calendar:'Built-in',music:'Built-in',clock:'Built-in',system:'Built-in',pinned:'Agents',progress:'Custom'}
const used=items=>items.reduce((n,id)=>n+size(id),0)
function destination(s,id,start){
  let page=start
  while(s.pages[page]&&!s.pages[page].includes(id)&&used(s.pages[page])+size(id)>(s.wide||id==='agents'?8:3))page++
  return page
}
function picker(s){
  const choices=['All','Built-in','Agents','Custom']
  const where=s.destination
  const cards=Object.keys(cardGroups).filter(id=>id!=='progress'||s.filter==='Custom')
  return `<div class="surface edit-surface two-rows widget-picker">
    <div class="cap-actions">${glyph('pin',s.pinned?'Unpin':'Pin',s.pinned?'pinned':'pin',13,'glass')+close('Close widget gallery')}</div>
    <div class="dash-title"><b class="profile">Add Widgets</b>
      <div class="pick-destination"><select data-field="destination" aria-label="Add to collection">
        ${Array.from({length:Math.max(s.pages.length,where+1)},(_,k)=>`<option value="${k}" ${k===where?'selected':''}>Add to Collection ${k+1}</option>`).join('')}
      </select>${i('down',12)}</div>${pill('cancel','Cancel')}</div>
    <div class="widget-filters">
      <label>${i('search',16)}<input type="search" data-field="search" aria-label="Search widgets" placeholder="Search widgets" value="${esc(s.query)}"></label>
      <div role="group" aria-label="Widget type">${choices.map(t=>tag('filter-'+t,t,'aria-pressed="'+(t===s.filter)+'"')).join('')}</div></div>
    <div class="picker-cards">${cards.map(id=>{
      const title=id==='pinned'?'Iris':names[id],present=s.pages[where]?.includes(id)
      return `<div class="picker-item" data-card="${id}" data-search="${title.toLowerCase()}">
        <div class="picker-thumbnail" inert aria-hidden="true">${tile(id,s)}</div>
        ${tag('add-'+id,title+'<span>'+i(present?'check':'plus',16)+'</span>',
          `aria-label="${title}, ${present?'already on':'add to'} collection ${destination(s,id,where)+1}" ${present?'disabled':''}`)}
      </div>`}).join('')}
      <p hidden>No matching widgets</p></div>
    </div>`
}
function filterCards(s,api){
  const cards=[...api.root.querySelectorAll('[data-card]')]
  for(const card of cards){
    const miss=s.filter!=='All'&&cardGroups[card.dataset.card]!==s.filter
    card.hidden=miss||!card.dataset.search.includes(s.query.trim().toLowerCase())
  }
  api.get('.picker-cards p').hidden=cards.some(c=>!c.hidden)
}
function make(index){
  const wide=index>=2
  const s={index,edit:true,pinned:true,page:index===3?1:0,wide,pages:wide?pages():[['calendar','clock'],['system']],
    selected:wide?'agents':'clock',menu:index===1?'clock':null}
  if(s.page)s.pages[1].push('agents')
  return s
}
function dashboard(s){
  const items=s.pages[s.page],show=s.edit
  return `<div class="surface edit-surface ${s.wide?'two-rows':''}">
    <div class="cap-actions">${glyph('pin',s.pinned?'Unpin':'Pin',s.pinned?'pinned':'pin',13,'glass')+close('Close editor')}</div>
    <div class="dash-title">
      <span class="profile">Workspace ${i('down',13)}<small>Collection ${s.page+1}</small></span>
      ${show?glyph('add','Add widgets','plus',18,'glass')+pill('done','Done','primary'):glyph('edit','Edit dashboard','edit',17,'glass')}</div>
    <div class="edit-grid mini-grid ${s.slide?'next-grid':''}" ${s.menu||s.add?'inert':''}>
      ${items.map(id=>cell(id,s)).join('')||pill('add','Add Widgets')}</div>
    <div class="edit-dots">${s.pages.map((_,k)=>tag('page-'+k,'',`aria-label="Collection ${k+1}" aria-pressed="${k===s.page}"`)).join('')}</div>
    ${s.menu?context(s):''}</div>`
}
const target=id=>'[data-do="tile-'+id+'"]'
const firstOption='.edit-menu button'
function place(s,id,api,move=false){
  const from=s.page
  if(move)s.pages[from]=s.pages[from].filter(k=>k!==id)
  if(id==='agents')s.wide=true
  s.page=destination(s,id,move?(from===1?0:1):s.destination)
  const dest=s.pages[s.page]??=[]
  if(!dest.includes(id))dest.push(id)
  s.add=false;s.menu=null;s.selected=id;s.slide=from!==s.page;s.edit=true
  s.index=s.page===0?(s.wide?2:0):3
  api.draw(target(id),names[id]+' selected on collection '+(s.page+1)+'.')
  s.slide=false
}
function openOptions(s,id,api){
  s.menu=id;s.add=false;s.selected=id
  if(id==='clock'&&!s.wide)s.index=1
  api.draw(firstOption)
}
export const editor={'widget-editing':{
  labels:['Editing','Options','Full page','Next page'],make,
  part(){return specimen(480,`<div class="edit-grid mini-grid">${cell('calendar',make(0))+cell('clock',make(0))}</div>`)},
  render:s=>specimen(s.add||s.wide?700:536,s.add?picker(s):dashboard(s),'attached-preview'),
  bind(s,api){if(s.add)filterCards(s,api)},
  input(s,key,el,api){
    if(key==='search'){s.query=el.value;filterCards(s,api)}
    if(key==='destination'){s.destination=Number(el.value);api.draw('[data-field=destination]')}
  },
  hint:s=>s.add?'Choose a widget to place it. Escape closes the gallery.':
    s.wide&&!s.page?'Add AI Agents to see the next collection slide into view.':
    'Right-click a widget or press Shift + F10 for options. The minus button removes the widget.',
  menu(s,e,api){
    const id=e.target.closest('[data-tile]')?.dataset.tile
    if(!id||!s.edit)return
    e.preventDefault()
    openOptions(s,id,api)
  },
  key(s,e,api){
    if(s.edit&&e.shiftKey&&e.key==='F10'&&e.target.closest('[data-tile]')){
      e.preventDefault();openOptions(s,e.target.closest('[data-tile]').dataset.tile,api);return
    }
    if(s.add&&e.key==='Escape'){e.preventDefault();api.press('cancel');return}
    if(!s.menu)return
    const list=[...api.root.querySelectorAll(firstOption)]
    const n=list.indexOf(e.target)
    if(e.key==='Escape'){e.preventDefault();api.press('add');return}
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
    e.preventDefault()
    list[e.key==='Home'?0:e.key==='End'?list.length-1:(n+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus()
  },
  click(s,key,api,button,event){
    const {act,draw}=api
    if(key.startsWith('filter-')){s.filter=key.slice(7);draw(act(key));return}
    if(key==='add'||key==='cancel'||(key==='close'&&s.add)){
      const prev=s.menu
      s.add=!s.add&&!prev;s.menu=null
      if(s.index===1)s.index=0
      if(s.add){
        s.query='';s.filter='All'
        s.destination=used(s.pages[s.page])===(s.wide?8:3)?s.page+1:s.page
      }
      draw(s.add?'[data-field=search]':prev?target(prev):act('add'));return
    }
    if(key.startsWith('add-'))return place(s,key.slice(4),api)
    if(key==='move')return place(s,s.menu,api,true)
    if(key==='seconds'){
      s.seconds=!s.seconds;s.menu=null;s.index=0
      draw(target('clock'),s.seconds?'Seconds visible.':'Seconds hidden.');return
    }
    if(key.startsWith('tile-')||key==='settings'){
      const id=key==='settings'?s.menu:key.slice(5)
      if(key!=='settings'&&s.edit){
        if(event.detail===0)return openOptions(s,id,api)
        s.selected=id;s.add=false;s.menu=null
        draw(target(id),names[id]+' selected. Right-click for options.');return
      }
      const path={agents:'widgets/ai-agents',music:'widgets/music-media',calendar:'widgets/calendar',clock:'widgets/clock'}[id]
      if(path)location.hash='#/'+path
      else{s.menu=null;draw(target(id),'This widget is shown for placement only.')}
      return
    }
    if(key==='pin'){s.pinned=!s.pinned;draw(act(key));return}
    s.add=false;s.menu=null
    if(key.startsWith('remove-')){
      const id=key.slice(7)
      s.pages[s.page]=s.pages[s.page].filter(k=>k!==id)
      s.selected=null
      if(s.index===1)s.index=0
      draw(act('add'),names[id]+' removed from this collection.');return
    }
    if(key.startsWith('page-')){
      s.page=Number(key.slice(5));s.selected=null;s.index=s.page?3:s.wide?2:0
      draw(act(key));return
    }
    s.edit=key==='edit'
    draw(act(s.edit?'done':'edit'),s.edit?null:'Editing finished. Changes stay in this example.')
  }
}}
