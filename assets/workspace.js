import {fitPreview,togglePreview} from './preview.js'
import {icon as i,escapeHTML as esc} from './icons.js'
import {action,avatar,busy,bubble,composer,sessionSidebar,sidebarButton,topBar,pickerContent,filterRows} from './chat-parts.js'
import {sampleSessions,activityList,reader,observeReader,swiftExample} from './transcript.js'
import {installDrag} from './window-drag.js'

const tabs='window-tabs',detached='detached-window',live='live-transcript',list='session-sidebar'
const modes={
  [list]:[['visible','Sidebar shown'],['hidden','Hidden']],
  [live]:[['earlier','2 new messages'],['latest','Latest']],
  [detached]:[['window','Detached'],['compact','Compact'],['attached','In notch']],
  [tabs]:[['separate','Separate'],['grouped','Grouped']]
}
function initial(id){
  const sessions=sampleSessions(id)
  return {id,sessions,name:[tabs,detached].includes(id)?'North':'Iris',active:sessions[0].id,
    mode:id===tabs?'grouped':id===live?'earlier':modes[id][0][0],
    sidebar:id!==tabs,pinned:false,actual:false,closed:false,menu:'',order:['frontend','index']}
}
const isWindow=s=>s.floating||[tabs,detached].includes(s.id)&&s.mode!=='attached'
const grouped=s=>s.mode==='grouped'
const pair=s=>s.mode==='separate'
const session=(s,key)=>s.sessions.find(t=>t.id===key)
const withDraft=s=>s.sessions.map(t=>({...t,draft:t.file||t.text.trim()}))
const selectTab=(t,active)=>`<div class="tab-slot">
  <button type="button" role="tab" aria-selected="${active}" tabindex="${active?'0':'-1'}" data-act="tab-${t.id}" data-drag="tab">${t.title}</button>
</div>`
function tabBar(s){
  return `<div class="tab-group">
    <div class="tab-bar" role="tablist" aria-label="Conversations">${s.order.map(key=>selectTab(session(s,key),key===s.active)).join('')}</div>
    <button data-act="close-tab" data-side="${s.order.indexOf(s.active)}" aria-label="Close ${session(s,s.active).title} tab">${i('x',11)}</button>
  </div>`
}
function identity(s,t){
  const working=t.state==='busy'
  return `${avatar(s.name)}
    <div class="identity"><div><b>${s.name}</b>${working?busy:i('moon',12)}
    <span class="${working?'work':'idle'}">${working?'Working':'Idle'}</span></div>
    ${grouped(s)?'':`<small>${t.title}</small>`}</div>`
}
function workspaceHeader(s,t){
  const floated=isWindow(s)
  const menu=s.menu===t.id
  return `<div class="conversation-head" ${pair(s)?'data-drag="window"':''}>
    ${floated?'<div aria-hidden="true" class="traffic"><span></span><span></span><span></span></div>':action('left','Back to sessions','back')}
    ${sidebarButton(s.sidebar)}${identity(s,t)}
    <div class="window-actions">
      ${floated?action(s.pinned?'pinned':'pin',s.pinned?'Unpin window':'Pin window','pin'):''}
      <button class="glass" data-act="more" aria-label="More" aria-expanded="${menu}" title="More">${i('more',16)}</button>
      ${menu?'<div class="conversation-menu"><button data-act="disconnect">Disconnect…</button></div>':''}
      ${floated?action('return','Return to notch','return'):action('window','Open in New Window','window')}
    </div>
  </div>`
}
function taskLine(t){
  if(!t.task)return ''
  return `<div class="tracker"><button data-act="task" aria-expanded="${!!t.details}">${busy} ${t.task}
      <span>3 of 5 tasks complete</span>${i(t.details?'up':'down',11)}</button>
      ${t.details?'<div><button data-act="pause">Pause</button><button data-act="cancel">Cancel</button></div>':''}</div>`
}
function pane(s,t){
  const unread=s.mode==='earlier'&&t.id==='search'
  return `<div class="conversation-columns" ${grouped(s)?'role="tabpanel" aria-label="'+t.title+'"':''}>
    ${s.sidebar?sessionSidebar(withDraft(s),t.id):''}
    <div class="session-body">${reader(t)}${taskLine(t)}
      ${t.id==='search'?`<button data-act="jump" class="at-btn follow-button" data-tier="primary" ${unread?'':'hidden'}>${unread?'2 new messages':'Jump to latest'} ${i('arrowdown',14)}</button>`:''}
      ${composer({...t,multiline:true},s.name)}
    </div>
  </div>`
}
function windowFrame(s,t){
  return `<div class="window-frame ${s.mode==='compact'?'compact-window':''}" data-session="${t.id}" aria-label="${t.title} window" role="group">
    ${workspaceHeader(s,t)}${grouped(s)?tabBar(s):''}${pane(s,t)}
  </div>`
}
function sheet(s,t){
  return `<div class="desktop chat"><div class="menubar" aria-hidden="true"></div>
    <div class="surface" data-session="${t.id}">
      <div class="conversation">${topBar(s)}
        <div class="reading">${workspaceHeader(s,t)}${pane(s,t)}</div>
      </div>
    </div>
  </div>`
}
function stage(s){
  const t=session(s,s.active)
  if(s.picker){
    const items=s.sessions.map(t=>({...t,action:t.task||({search:'Check the index',accounts:'Update the account list',frontend:'No messages yet'})[t.id]}))
    return `<div class="stage widget-stage">${pickerContent(s,{name:s.name,sessions:items},'Return to conversation')}</div>`
  }
  if(s.closed)return '<div class="closed-example"><button class="at-btn" data-act="reopen" data-tier="secondary">Reopen conversation</button></div>'
  if(!isWindow(s))return sheet(s,t)
  return `<div class="window-desktop ${pair(s)?'pair':''}">
    ${pair(s)?s.sessions.map(t=>windowFrame(s,t)).join(''):windowFrame(s,t)}
  </div>`
}
function hint(s){
  if(s.picker)return 'Choose a session to continue. Each session keeps its own draft.'
  if(s.closed)return 'The draft stays with its session.'
  if(s.id===tabs){
    if(pair(s))return 'Drag one title bar onto the other window. The preview controls also change the arrangement.'
    if(grouped(s))return 'Switch tabs with the arrow keys. Drag a tab away to give it a window of its own.'
    return 'Use the preview controls to bring back either arrangement.'
  }
  if(s.id===detached)return 'Try the sidebar, Pin or Return to notch. The file and draft are local examples.'
  if(s.id===list)return 'Edit the draft, switch to Accounts and come back. Hide the sidebar to narrow the sheet.'
  return s.mode==='earlier'?'Select the new-message count to follow Iris.':'Scroll up to pause following. Expand an activity or copy the code.'
}
function toolbar(s){
  return `<div class="lab-head">
    <div class="segments" role="group" aria-label="Preview state">${modes[s.id].map(([key,label])=>
      `<button data-mode="${key}" aria-pressed="${s.mode===key&&!s.closed&&!s.picker}">${label}</button>`).join('')}</div>
    <button class="plain reset at-btn" data-tier="quaternary" data-reset aria-label="Reset example" title="Reset example">${i('refresh',16)}</button>
  </div>`
}
function changeMode(s,mode){
  s.mode=mode
  s.closed=false
  s.picker=false
  s.menu=''
  if(mode==='latest'||mode==='earlier'){
    s.active='search'
    session(s,'search').position=mode==='earlier'?0:null
  }
  if(mode==='grouped')s.sidebar=false
  if(['hidden','compact'].includes(mode))s.sidebar=false
  if(['visible','window','separate'].includes(mode))s.sidebar=true
  if(mode==='separate')s.order=['frontend','index']
}

// Catalog and anatomy views use the same parts as the interactive examples.
export function workspacePart(id,catalog=false){
  if(!Object.hasOwn(modes,id))return null
  const s=initial(id)
  if(catalog&&(id===tabs||id===detached)){
    const t=s.sessions[0]
    const excerpt=`<div class="compact-window window-excerpt">
      ${workspaceHeader({...s,pinned:id===detached},t)}
      ${id===tabs?tabBar(s):''}
      <div class="entries">${bubble(t.lines[0],true)}${id===detached?bubble(t.lines[1],false):''}</div>
    </div>`
    return {width:334,zoom:1,content:excerpt,kind:'workspace-sample'}
  }
  if(catalog&&id===live)return {width:312,zoom:1,content:swiftExample()+activityList(),kind:'workspace-sample'}
  const parts={
    [list]:[176,()=>sessionSidebar(withDraft(s),s.active)],
    [live]:[302,()=>activityList()],
    [detached]:[464,()=>workspaceHeader({...s,pinned:true},s.sessions[0])],
    [tabs]:[350,()=>tabBar(s)]
  }
  const [width,render]=parts[id]
  return {width,content:render(),zoom:1,kind:'workspace-sample'}
}

function mount(root){
  const id=root.dataset.workspace
  let s=initial(id),unobserve=[],timer
  const get=selector=>root.querySelector(selector)
  const say=note=>{get('.lab-note').textContent=note}
  const focus=selector=>get(selector)?.focus({preventScroll:true})
  const act=name=>'[data-act="'+name+'"]'
  const frameKey=el=>el.closest('[data-session]')?.dataset.session||s.active
  const fit=()=>fitPreview(root,s)
  const sizeDraft=field=>{
    field.style.height='auto'
    field.style.height=Math.min(60,field.scrollHeight)+'px'
  }
  function clean(){
    for(const stop of unobserve)stop()
    unobserve=[]
    clearTimeout(timer)
  }
  function draw(selector='',message=''){
    clean()
    root.innerHTML=toolbar(s)+`<div class="viewport" tabindex="-1">
      <div class="product scene">${stage(s)}</div></div>
      <div class="lab-foot"><span class="lab-note" role="status"></span><button class="scale" data-scale></button></div>`
    say(message||hint(s))
    if(s.picker)filterRows(root,s.query||'')
    root.querySelectorAll('textarea.draft').forEach(sizeDraft)
    for(const region of root.querySelectorAll('.history')){
      const t=session(s,frameKey(region))
      const jump=region.closest('.session-body').querySelector(act('jump'))
      unobserve.push(observeReader(region,t,above=>{
        if(!jump)return
        if(!above&&s.mode==='earlier'){
          s.mode='latest'
          for(const mode of root.querySelectorAll('[data-mode]'))mode.setAttribute('aria-pressed',mode.dataset.mode==='latest')
          jump.innerHTML='Jump to latest '+i('arrowdown',14)
          say(hint(s))
        }
        jump.hidden=!above
      }))
    }
    fit()
    if(selector)focus(selector)
  }
  const switchTo=(key,source)=>{
    s.active=key
    s.menu=''
    if(s.mode==='single'&&id===tabs)s.mode='grouped'
    draw(source,session(s,key).title+' selected.')
  }
  function arrange(combine,active,order){
    if(order)s.order=order
    if(active)s.active=active
    changeMode(s,combine?'grouped':'separate')
    draw(combine?act('tab-'+s.active):'[data-session="'+s.active+'"] .draft',
      combine?'Both conversations now share a window.':'The conversations have separate windows.')
  }
  const drag=installDrag(root,arrange,say,()=>hint(s))
  function send(t){
    if(!t.text.trim()&&!t.file)return
    t.sent.push([t.file,t.text.trim()].filter(Boolean).join('\n'))
    t.text=''
    t.file=''
    t.position=null
    if(t.id==='search')s.mode='latest'
    draw('[data-session="'+t.id+'"] .draft','Message sent in this example only.')
  }
  root.addEventListener('input',e=>{
    if(e.target.matches('.session-search')){
      s.query=e.target.value
      filterRows(root,s.query)
      return
    }
    if(!e.target.matches('textarea.draft'))return
    const t=session(s,frameKey(e.target))
    t.text=e.target.value
    sizeDraft(e.target)
    e.target.closest('.message-field').querySelector('.send').disabled=!t.text.trim()&&!t.file
    for(const row of root.querySelectorAll(act('switch-'+t.id)+' small')){
      row.querySelector('.draft-indicator')?.remove()
      if(t.file||t.text.trim())row.insertAdjacentHTML('beforeend','<span class="draft-indicator">·&nbsp; Draft</span>')
    }
  })
  root.addEventListener('toggle',event=>{
    const detail=event.target
    if(!detail.matches('details[data-detail]')||!root.contains(detail))return
    const t=session(s,frameKey(detail))
    t.open[detail.open?'add':'delete'](detail.dataset.detail)
    const region=detail.closest('.history')
    if(t.position==null)region.scrollTop=region.scrollHeight
  },true)
  root.addEventListener('keydown',e=>{
    if(e.isComposing||e.defaultPrevented)return
    const t=session(s,frameKey(e.target))
    if(e.key==='Escape'&&s.picker){
      e.preventDefault()
      get(act(s.find?'find':'back')).click()
      return
    }
    if(e.target.matches('[role=tab]')&&['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){
      e.preventDefault()
      const key=e.key==='Home'?s.order[0]:e.key==='End'?s.order.at(-1):s.order.find(key=>key!==s.active)
      switchTo(key,act('tab-'+key))
    }else if(e.key==='Delete'&&e.target.matches('[role=tab]')){
      e.preventDefault()
      get(act('close-tab')).click()
    }else if(e.key==='Enter'&&e.target.matches('textarea.draft')&&!e.shiftKey){
      e.preventDefault()
      send(t)
    }else if(e.key==='Escape'&&s.menu){
      e.preventDefault()
      s.menu=''
      draw('[data-session="'+t.id+'"] '+act('more'))
    }
  })
  root.addEventListener('click',async e=>{
    const button=e.target.closest('button')
    if(drag.suppress(e))return
    if(!button||!root.contains(button)){
      if(s.menu){s.menu='';draw()}
      return
    }
    if(button.hasAttribute('data-scale')){togglePreview(root,s,button,e);return}
    if(button.hasAttribute('data-reset')){s=initial(id);draw('[data-reset]');return}
    const {act:key,mode}=button.dataset
    if(mode){
      s.floating=false
      changeMode(s,mode)
      draw('[data-mode="'+mode+'"]')
      return
    }
    if(!key)return
    const ref=frameKey(button)
    const t=session(s,ref)
    const parent='[data-session="'+ref+'"] '
    if(key!=='more')s.menu=''
    if(key.startsWith('session-')){
      s.picker=false
      return switchTo(key.slice(8),act('back'))
    }
    if(key.startsWith('tab-'))return switchTo(key.slice(4),act(key))
    if(key.startsWith('switch-')){
      const target=key.slice(7)
      if(pair(s)){
        focus('[data-session="'+target+'"] .draft')
        say(session(s,target).title+' is open in the other window.')
        return
      }
      return switchTo(target,act(key))
    }
    switch(key){
      case 'toggle-sidebar':
        s.sidebar=!s.sidebar
        if(id===list)s.mode=s.sidebar?'visible':'hidden'
        if(s.mode==='compact'&&s.sidebar)s.mode='window'
        draw(parent+act(key),s.sidebar?'Sessions shown.':'Sessions hidden.')
        break
      case 'pin':
        s.pinned=!s.pinned
        draw(parent+act('pin'),s.pinned?'Pinned.':'Unpinned.')
        break
      case 'window':
        if(id===tabs||id===detached)changeMode(s,'window')
        else s.floating=true
        draw(act('return'),'The conversation is in a window.')
        break
      case 'return':
        s.active=ref
        if(id===tabs||id===detached)changeMode(s,'attached')
        else s.floating=false
        draw(act('window'),'Back in the notch. The draft stays with its session.')
        break
      case 'jump':
        changeMode(s,'latest')
        draw('.history','Following the latest messages.')
        break
      case 'task':
        t.details=!t.details
        draw(parent+act(key))
        break
      case 'pause':case 'cancel':
        say('Task actions are shown for context. No command was sent.')
        break
      case 'plus':
        t.file='sample.txt'
        draw(parent+act('remove-file'),'Sample attachment added. No files were read.')
        break
      case 'remove-file':
        t.file=''
        draw(parent+act('plus'),'Sample attachment removed. The text is unchanged.')
        break
      case 'send': send(t); break
      case 'copy-code':
        try{
          await navigator.clipboard.writeText(button.closest('.swift-example').querySelector('code').textContent)
          if(!root.contains(button))return
          button.innerHTML=i('check',14)
          say('Code copied.')
          clearTimeout(timer)
          timer=setTimeout(()=>{button.innerHTML=i('copy',14)},1500)
        }catch{if(root.contains(button))say('Copy unavailable. Select the code to copy it manually.')}
        break
      case 'more':
        s.menu=s.menu===ref?'':ref
        draw(parent+act(s.menu?'disconnect':'more'))
        break
      case 'disconnect': draw(parent+act('more'),'This example has no connected agent.');break
      case 'close-tab':
        s.active=s.order.find(k=>k!==s.active)
        s.mode='single'
        draw('.draft','The other conversation remains open. Reset to restore both tabs.')
        break
      case 'close':
        s.closed=true
        draw(act('reopen'))
        break
      case 'reopen':
        s.closed=false
        draw('.draft')
        break
      case 'find':
        s.find=!s.find
        s.query=''
        draw(s.find?'.session-search':act('find'))
        break
      case 'back':
        s.picker=!s.picker
        s.find=false
        s.query=''
        draw(s.picker?act('session-'+s.active):act('back'))
        break
    }
  })
  draw()
  const observer=new ResizeObserver(fit)
  observer.observe(root)
  const main=root.closest('main')
  main.addEventListener('example-resize',fit)
  return ()=>{observer.disconnect();main.removeEventListener('example-resize',fit);drag.dispose();clean()}
}
export function mountWorkspaces(main){
  const clean=[...main.querySelectorAll('[data-workspace]')].map(mount)
  return ()=>clean.forEach(stop=>stop())
}
