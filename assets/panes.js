import {icon as i,escapeHTML as esc} from './icons.js'
import {examplePart} from './specimens.js'
const idFor=title=>title.toLowerCase().replace(/\s+/g,'-')
const traffic=`<span class="lights" aria-hidden="true"><i></i><i></i><i></i></span>`
const togglePane=`<button type="button" class="side-button" data-toggle-side aria-label="Toggle sidebar" aria-expanded="true">${i('switcher',15)}</button>`
function sidebar(settings,solo=false){
  let n=0
  return `<div class="preference-list"><div class="window-top">${traffic}${togglePane}</div><div class="pane-links" role="group" aria-label="Settings destinations">${settings.groups.map((group,j)=>`<div>${j?`<strong>${group.section}</strong>`:''}
    ${group.items.map(title=>{
      const [icon,color]=settings.icons[n++]
      return `<button type="button" class="pane-title" data-destination="${idFor(title)}" aria-pressed="${title==='General'}"><span style="--mark:${color}">${i(icon,12)}</span>${title}</button>`
    }).join('')}</div>`).join('')}</div></div>`
}
const choose=(label,choices)=>`<label class="n-row"><span class="n-title">${label}</span><span class="pref-choice"><select>${choices.map(name=>`<option>${name}</option>`).join('')}</select>${i('open',14)}</span></label>`
const general=()=>`<div class="pref-group">
  <label class="n-row"><span class="n-title">Open Atop at login</span><input type="checkbox" role="switch" class="n-toggle"></label>
  ${choose('Open the notch',['Progressive','Click','Hover'])}
  ${choose('Close the notch',['Contextual','Pointer exit','Click outside'])}
  <label class="n-row n-delay"><span class="n-title">Close delay</span>
    <input type="range" class="n-range" min="0" max="1000" step="50" value="400" aria-label="Close delay" aria-valuetext="400 milliseconds"><output aria-hidden="true">400 ms</output>
  </label>
  </div>
  <h4>Prevent idle system sleep</h4>
  <div class="pref-group">
    ${choose('On battery',['Disabled','Automatic'])}
    ${choose('On external power',['Disabled','Automatic'])}
    <p>Automatic keeps the Mac awake during local agent work. The display may sleep. Individual agent choices take priority.</p>
  </div>
  <div class="pref-group">
    <div class="n-row setup-row"><img alt="" src="./assets/atop.png" width="40" height="40"><b>Atop</b><button data-local>Show Setup…</button></div>
    <div class="n-row pref-links"><button data-local>Licenses…</button><button data-local>Support Atop ${i('external',11)}</button></div>
  </div>`
function windowBody(settings,solo){
  return `<div class="native preferences ${solo?'sidebar-only':''}">${sidebar(settings,solo)}
    ${solo?'':`<div class="pref-content">
      <div class="window-top"><div class="restore-side">${traffic}${togglePane}</div><b>General</b></div>
      <div class="general">${general()}</div>
      <div class="unreviewed" hidden><span>Reference needed</span><p>Only the menu entry is documented for this pane. Its layout and settings are still open.</p></div>
    </div>`}
    </div>`
}
export function settingsCard(id,settings){
  const side=id==='sidebar'
  return `<div class="spec-art art-card pane-card ${side?'side-card':''}" aria-hidden="true">
    <div inert>${side?sidebar(settings):`<div class="native"><div class="window-top">${traffic}${togglePane}<b>General</b></div>${general()}</div>`}</div></div>`
}
export function settingsExample(id,settings){
  const solo=id==='sidebar'
  return `<div class="lab settings-lab"><div class="lab-head">${solo?
    `<div class="segments" role="group" aria-label="Sidebar width"><button data-side="177" aria-pressed="true">177 pt</button><button data-side="231" aria-pressed="false">231 pt</button></div>`:
    '<span class="pane-label">General</span>'}
    <button data-pane-reset class="plain reset at-btn" data-tier="quaternary" aria-label="Reset Settings example">${i('refresh',16)}</button></div>
    <div class="window-floor">${windowBody(settings,solo)}</div>
    <div class="lab-foot"><span class="lab-note" role="status">${solo?'Choose a row to inspect the selected state.':'Try a control or toggle the sidebar. Changes stay in the example.'}</span></div>
  </div>`
}
export function settingsDiagram(c,settings) {
  return `<div class="parts-view"><div class="window-floor annotated" inert aria-hidden="true">${windowBody(settings,c.id==='sidebar')}</div>
    <ol>${c.parts.map((p,k)=>`<li><span aria-hidden="true">${k+1}</span>${p}</li>`).join('')}</ol></div>`
}
export function setupSettings(main,settings,focus=''){
  const root=main.querySelector('.settings-lab')
  if(!root)return
  const solo=!!root.querySelector('.sidebar-only'), get=sel=>root.querySelector(sel)
  const note=text=>get('.lab-note').textContent=text
  function changePane(id,update=true){
    const current=[...root.querySelectorAll('[data-destination]')].find(b=>b.dataset.destination===id)
    if(!current)return
    for(const b of root.querySelectorAll('[data-destination]')){
      b.setAttribute('aria-pressed',b===current)
      b.tabIndex=b===current?0:-1
    }
    const list=get('.pane-links')
    if(current.offsetTop<list.scrollTop||current.offsetTop+current.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=current.offsetTop-list.offsetTop-4
    const title=current.textContent.trim()
    if(!solo){
      get('.pane-label').textContent=title
      get('.pref-content b').textContent=title
      get('.general').hidden=id!=='general'
      get('.unreviewed').hidden=id==='general'
    }
    note(solo?title+' selected.':id==='general'?'Try a control or toggle the sidebar. Changes stay in the example.':title+' · Only the destination is recorded.')
    if(update)history.replaceState(null,'',location.pathname+'#/components/'+(solo?'sidebar':'settings')+(id==='general'?'':':pref-'+id))
  }
  changePane(focus&&focus.startsWith('pref-')?focus.slice(5):'general',false)
  root.addEventListener('click',event=>{
    const button=event.target.closest('button')
    if(!button)return
    if(button.hasAttribute('data-pane-reset')){
      get('.window-floor').innerHTML=windowBody(settings,solo)
      if(solo)get('[data-side="177"]').click()
      changePane('general')
    }else if(button.hasAttribute('data-toggle-side')){
      const off=get('.preferences').classList.toggle('collapsed-sidebar')
      root.querySelectorAll('[data-toggle-side]').forEach(b=>b.setAttribute('aria-expanded',!off))
      get(off&&!solo?'.restore-side button':'.preference-list .side-button').focus({preventScroll:true})
      note(off?'Sidebar collapsed.':'Sidebar expanded.')
    }else if(button.dataset.destination){button.focus({preventScroll:true});changePane(button.dataset.destination)}
    else if(button.dataset.side){
      get('.preferences').style.setProperty('--side',button.dataset.side+'px')
      for(const b of root.querySelectorAll('[data-side]'))b.setAttribute('aria-pressed',b===button)
      get('.preferences').classList.remove('collapsed-sidebar')
      get('[data-toggle-side]').setAttribute('aria-expanded','true')
    }else if(button.hasAttribute('data-local'))note(button.textContent.trim().replace('…','')+' is shown for context. No window or link was opened.')
  })
  root.addEventListener('input',event=>{
    if(event.target.type==='range'){
      const value=event.target.value
      get('output').textContent=value+' ms'
      event.target.style.setProperty('--p',value/10+'%')
      event.target.setAttribute('aria-valuetext',value+' milliseconds')
    }
  })
  root.addEventListener('keydown',event=>{
    const b=event.target.closest('[data-destination]')
    if(!b||!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return
    event.preventDefault()
    const list=[...root.querySelectorAll('[data-destination]')]
    const index=event.key==='Home'?0:event.key==='End'?list.length-1:list.indexOf(b)+(event.key==='ArrowDown'?1:-1)
    const next=list[Math.min(list.length-1,Math.max(0,index))]
    next.focus();next.click()
  })
}


function widgetContent(id,k){
  const heading=(label,icons='')=>`<div class="w-head"><b>${label}</b>${icons}</div>`
  const media=()=>`<div class="track-name"><span class="track-art"></span><span>Long Way Home<small>Winter Coast</small></span></div>
    <div class="position"></div><div class="music-actions">${i('backward',16)}${i('pause',16)}${i('forward',16)}</div>`
  const custom=label=>heading(label,i('pin',12)+i('lock',12))
  const tile=(body,extra='')=>`<div class="widget w-small ${extra}">${body}</div>`
  switch(id){
    case 'ai-agents':return examplePart('agents',k?0:1).content
    case 'pinned-agent':return `<div class="widget pinned-tile">
        <div class="widget-title"><strong>Pinned Agent</strong><button class="glass view-all">View All ${i('right',11)}</button></div>
        ${k?`<div class="offline"><img src="./assets/atop.png" width="48" height="48" alt=""><small>Agent offline</small><span>Connections</span></div>`:
        `<div class="pinned-tile-row">${examplePart('session-link',1).content}</div>`}</div>`
    case 'calendar':return k?`<div class="calendar-layout"><div>Next event</div><div>${i('check',14)} Agenda</div><small>Monthly · Requires Large</small><small>Calendar and agenda · Requires Wide</small></div>`:
      tile(`${heading(i('calendar',15)+' Calendar')}<span>Choose calendars</span><b class="access-prompt">Enable Access</b>`,'calendar-tile')
    case 'music-media':return tile(k?'<small>Not Playing</small>':media(),k?'idle':'playing')
    case 'clock':return tile(`${heading(k?'Timer':'Clock',i('plus',16))}<span class="dial">${k?'15:00':'11:56 AM'}</span>
      <small>${i('play',13)} ${k?'2 items':'05:00'}</small>`,'time-tile')
    case 'system-monitor':return tile(`${heading(i('activity',15)+' System')}
      ${['CPU','RAM','GPU'].map((label,n)=>`<div class="metric"><span>${label}</span>${k&&n===2?'<small>Unavailable</small>':
      `<span><span style="width:${[24,73,57][n]}%"></span></span><span>${[24,73,57][n]}%</span>`}</div>`).join('')}
      <div class="network"><span>${i('arrowdown',12)} 11 KB/s</span><span>${i('arrowup',12)} 27 KB/s</span></div>`,'metrics')
    case 'temporary-widget':return tile(k?custom('Checklist')+'<p>Check introduction<br>Review type scale<br>Polish examples<br>Export for review</p>':custom('Status')+'<p>I finished the outline.</p>','published')
    case 'saved-widget':return tile(`${custom(k?'Review window':'Files')}<div class="dial">${k?'03:27':'24 <small>files</small>'}</div>`,'published')
  }
}
export function widgetsPage({site,widgets}) {
  const card=w=>`<article class="widget-guide" id="widget-${w.id}">
    <div class="widget-sample"><div class="widget-art" aria-hidden="true" inert><div class="product static-widget">${widgetContent(w.id,0)}</div></div></div>
    <div class="w-about"><div class="w-title"><h2>${w.title}</h2><span>${w.phase}</span></div>
      <p>${esc(w.description)}</p>
      <div class="w-states" role="group" aria-label="${esc(w.title)} state">
        <div class="segments">${w.states.map((state,k)=>`<button data-w="${w.id}" data-state="${k}" aria-pressed="${k===0}">${state}</button>`).join('')}</div>
        ${w.id==='ai-agents'?`<a class="more-link" href="#/widgets/ai-agents">Try it ${i('right',13)}</a>`:`<span>${w.size}</span>`}
      </div>
    </div></article>`
  return `<div class="wrap interior">
    <nav class="chapters" aria-label="Design system">${site.sections.map(({id,name})=>id==='widgets'?`<h1><a href="#/widgets" aria-current="page">Widgets</a></h1>`:`<a href="#/${id}">${name}</a>`).join('')}</nav>
    <p class="intro-note">Compare tile states at the same size. Reference examples show existing layouts. Calendar access and idle media also appear in the working dashboard.</p>
    <div class="widget-grid">${widgets.map(card).join('')}</div>
  </div>`
}
export function setupWidgets(main){
  const grid=main.querySelector('.widget-grid')
  if(!grid)return
  grid.addEventListener('click',event=>{
    const button=event.target.closest('[data-w]')
    if(!button)return
    const article=button.closest('article')
    article.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',b===button))
    article.querySelector('.static-widget').innerHTML=widgetContent(button.dataset.w,+button.dataset.state)
  })
}
