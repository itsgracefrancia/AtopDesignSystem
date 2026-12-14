import { icon as i, escapeHTML as esc } from './icons.js'

// All examples are local illustrations. No authentication, service or device access.
const avatar = (name, size = 32) => `<span class="avatar" aria-hidden="true" style="--diameter:${size}px">${name[0]}</span>`
const busy = '<span class="busy" aria-hidden="true"></span>'
const action = (name, label, key, extra='', size=15) =>
  `<button class="glass ${extra}" aria-label="${label}" title="${label}" data-act="${key}">${i(name,size)}</button>`
const hand = (label='Review permission', key='hand') => action('hand', label, key, 'orange')
const count = () => `<span class="count">${i('tasks',13)}5 of 8 tasks complete</span>`
const widgetTitle = () => `<div class="widget-title"><strong>AI Agents</strong><button class="glass view-all" data-act="all">View All ${i('right',11)}</button></div>`
const status = (waiting=false) => waiting ? '<span class="attention">Waiting for approval</span>' : '<span class="work">Working</span>'
const avatarStrip = () => `<div class="strip">${avatar('Robin',20)}<span class="camera"></span>${busy}</div>`
function topBar(s, permission=false) {
  return `<div class="cap-actions">${permission ? hand(s.scene==='irisfold'?'Reopen permission':'Fold permission','fold'):''}${action('pin',s.pinned?'Unpin':'Pin','pin',s.pinned?'selected':'',13)}${action('x','Close','close','',16)}</div>`
}
function preview(s) {
  return `<div class="preview-panel">${avatarStrip()}
    <button class="peek" data-act="dashboard" title="Open dashboard">
      <span class="peek-header">${avatar('Robin',30)}<span><b>Robin</b><small>Design</small></span><span class="work">${busy} Working</span></span>
      <span>Review typography</span>${s.tasks ? count():''}
    </button></div>`
}
function featured(s) {
  return `<div class="widget featured">${widgetTitle()}
    <div class="featured-identity">${avatar('Robin',34)}<div><b>Robin</b><small>Design</small></div>${action('message','Quick Reply to Robin','quick','row-act',14)}</div>
    <div class="recent"><b>Recent activity</b><span class="work">${busy} Working</span></div>
    <div class="updates">
      <div><time>9:41</time>${busy}<b>Review typography</b></div>
      <div><time>9:39</time><span class="done">${i('check',9)}</span>Checked section headings</div>
      <div><time>9:37</time><span class="done">${i('check',9)}</span>Opened the release notes</div>
    </div>
    <div class="widget-footer">${s.tasks ? count():''}<button data-act="robin">Open Session ${i('right',12)}</button></div>
  </div>`
}
function roster(s) {
  const people=[['Robin','Review typography','robin'],['Iris','Read the release notes','irisfold'],['Maya','Engineering','maya']]
  return `<div class="widget roster">${widgetTitle()}<div class="roster-rows">${people.map(([name,task,id],idx)=>
    `<div class="person">${avatar(name)}
      <div class="identity"><div><b>${name}</b>${status(idx===1)}</div><span class="detail ${!idx?'strong':''}">${task}</span>${s.tasks&&!idx?count():''}</div>
      ${idx===1?hand('Review Iris’s permission'):action('message','Quick Reply to '+name,idx?'quickmaya':'quick','row-act',14)}
      ${action('right','Open '+name+'’s session',id,'row-act',14)}</div>`).join('')}</div></div>`
}
const sessions=[
  ['Writing','Read the release notes','hand','Waiting for approval','irisfold'],
  ['Accounts','Update the account list','busy','Working','accounts'],
  ['Dashboard redesign','Check search behavior','moon','Idle','redesign']
]
function sessionPicker(s) {
  return `<div class="widget picker">
    <div class="picker-title">${action('left','Back to agents','back','',13)}<b>Iris</b><span>3 sessions</span>${action('search','Find a session','find','',14)}</div>
    ${s.find?`<input class="session-search" type="search" aria-label="Find a session" placeholder="Find a session" value="${esc(s.query)}">`:''}
    <div class="session-rows">${sessions.map(([name,detail,symbol,state,key])=>`<button data-act="${key}" class="session-cell ${symbol}" title="${name} · ${state}">
      ${symbol==='busy'?busy:i(symbol,14)}<span>${name}<small>${detail}</small><span class="sr-only"> ${state}</span></span>${i('right',12)}</button>`).join('')}
      <span class="no-session" hidden>No matching sessions</span>
    </div></div>`
}
function composer(s, name='Robin', compact=false) {
  const show=s.showModel ?? (name==='Robin')
  return `<div class="message-field ${compact?'compact':''} ${s.focus?'sim-focus':''}">
    <div class="input-row">
      <button data-act="plus" aria-label="Attachments" title="Attachments">${i('plus',17)}</button>
      <input class="draft" type="text" maxlength="120" aria-label="Message ${name}" autocomplete="off" placeholder="Message ${name}…" value="${esc(s.text)}">
      <button aria-label="Send sample message" class="send" data-act="send" ${!s.text.trim()?'disabled':''}>${i('send',17)}</button>
    </div>
    ${show?'<div class="model"><span>Model</span> Swift</div>':''}
  </div>`
}
function quick(s) {
  const maya=s.scene==='quickmaya', name=maya?'Maya':'Robin'
  return `<div class="widget quick">
    <div class="quick-head">${action('left','Back to widget','back','',12)}${avatar(name,21)}<b>${name}</b><small>${maya?'Engineering':'Design'}</small>${action('right','Open Session',maya?'maya':'robin','',12)}</div>
    ${composer({...s,focus:true},name,true)}
    ${s.sent?`<div class="sample-bubble">${esc(s.sent)}</div>`:''}
  </div>`
}
function agentWidget(s) {
  if(s.scene.startsWith('quick')) return quick(s)
  if(s.scene==='picker') return sessionPicker(s)
  return s.scene==='many'?roster(s):featured(s)
}
function dashboard(s) {
  return `<div class="dash">${topBar(s)}
    <div class="dash-title"><button class="profile" data-act="profile">Essentials ${i('down',18)}</button>
    ${action('edit','Edit dashboard','edit','',19)}${action('gear','Settings','settings','',18)}</div>
    <div class="tiles">${agentWidget(s)}<div class="widget secondary-tile">
      <strong>${i('calendar',15)} Calendar</strong>
      <span>Choose calendars</span><button data-act="access">Enable Access</button></div>
      <div class="widget secondary-tile media">Not Playing</div>
    </div>
  </div>`
}
function directory(s) {
  return `<div class="directory">${topBar(s)}
    <b>Agents</b><small>1 agent · 1 session</small>
    <button class="widget" data-act="robin"><span class="featured-identity">${avatar('Robin',32)}<span><b>Robin</b><small>Design</small></span>${busy}</span>
    <span>Review typography</span>${s.tasks?count():''}${status()}</button></div>`
}
function requestBox(s, name) {
  const which = s.scene
  if(which==='folded'||which==='irisfold') return `<button class="folded" data-act="fold">${i('hand',16)}${s.sent?'Read Draft.md · Still pending':'1 pending request'}<strong>Review ${i('right',12)}</strong></button>`
  if(which==='queued') return `<div class="confirmation" role="status">${busy} Response queued</div>`
  if(which==='approved'||which==='denied') return `<div class="confirmation" role="status">${i(which==='approved'?'check':'x',19)}<div>Read access ${which}<small>Draft.md · Notes</small></div></div>`
  if(!['iris','request','failed'].includes(which)) return ''
  const failed=which==='failed'
  return `<div class="permission ${failed?'failed':''}">
      <div class="request-title">${failed?i('alert',25):hand('Fold permission','fold')}
        <div><strong>${failed?'Couldn’t send your '+(s.choice==='denied'?'denial':'approval'):'Allow '+name+' to read Draft.md?'}</strong>
        <small>${failed?name+' still needs permission to read Draft.md.':'Notes &nbsp;·&nbsp; Read only'}</small></div></div>
      <div class="decisions">${failed?
        '<button data-act="retry">Retry</button><button data-act="cancel">Cancel</button>':
        '<button data-act="approve">Approve</button><button data-act="deny">Deny</button>'}</div>
    </div>`
}
function chat(s) {
  const robin=s.person==='Robin'||(['robin','request','folded','details','queued'].includes(s.scene) && s.person!=='Iris')
  const maya=s.scene==='maya', name=robin?'Robin':maya?'Maya':'Iris'
  const task=robin&&s.tasks
  const waiting=['iris','irisfold','request','folded','failed'].includes(s.scene)
  const open=s.scene==='details'
  const header=`<div class="conversation-head">
    ${action('left','Back','back')}${avatar(name,34)}
    <div class="identity"><div><b>${name}</b>${waiting?i('hand',12):s.scene==='denied'?'':busy}${s.scene==='denied'?'<span>Waiting for your message</span>':status(waiting)}</div>
      <small>${robin?'Design':maya?'Engineering':'Writing'}</small></div>
    ${action('more','More','more')}${action('window','Open in New Window','window')}</div>`
  const history=robin?['I’m reviewing the typography in the release notes.']:maya?['I’m checking the latest build.']:
    ['The shortcuts and settings updates are ready for review.','Check the release notes for missing changes.','I can compare the draft with our list of changes. Where should I start?','Start with keyboard shortcuts.','I found the draft in Notes.']
  const transcript=history.map((line,n)=>n%2?`<div class="sample-bubble">${line}</div>`:`<div class="entry"><div>${avatar(name,20)}<b>${name}</b><time>9:${robin?'41':maya?'38':36+n} AM</time></div>${line}</div>`).join('')
  return `<div class="conversation">${topBar(s,waiting)}
    <div class="reading">${header}
      ${task?`<div class="tracker"><button data-act="details" aria-expanded="${open}">${busy} Review typography <span>5 of 8 tasks complete</span>${i(open?'up':'down',12)}</button>
      ${open?'<div><button data-act="pause">Pause</button><button data-act="stop">Cancel</button></div>':''}</div>`:''}
      <div class="history ${waiting||!robin&&!maya?'at-end':''}">
        <div class="entries">${transcript}${task?`<button class="current-task" data-act="details">${busy} Review typography ${i('right',12)}</button>`:''}
        ${s.sent?`<div class="sample-bubble">${esc(s.sent)}</div>`:''}</div>
        ${requestBox(s,name)}
      </div>
      ${composer(s,name)}
    </div>
  </div>`
}
function shown(s) {
  if(s.scene==='collapsed') return `<button data-act="preview" aria-label="Show task preview">${avatarStrip()}</button>`
  if(s.scene==='preview') return preview(s)
  if(s.scene==='directory') return directory(s)
  if(['one','pinned','many','quick','quickmaya','picker'].includes(s.scene)) return dashboard(s)
  return chat(s)
}
function display(s) {
  const kind=['collapsed','preview','directory'].includes(s.scene)?s.scene:['one','pinned','many','quick','quickmaya','picker'].includes(s.scene)?'dashboard':'chat'
  return `<div class="desktop ${kind}">
    <div class="menubar" aria-hidden="true"><span>Finder</span><span>File</span><span>Edit</span><span>View</span><span class="flex"></span>${i('wifi',15)}${i('battery',18)}<span>9:41 AM</span></div>
    <div class="surface">${shown(s)}</div>
  </div>`
}
function standalone(s) {
  if(s.kind==='composer') return `<div class="stage small">${composer(s,'Robin',s.compact)}</div>`
  if(s.kind==='glass') return `<div class="stage small"><div class="glass-row">
    ${action('left','Back','back') }${action('more','More','more') }${action('window','Open in New Window','window') }${action('pin',s.pinned?'Unpin':'Pin','pin',s.pinned?'selected':'')}
    ${action('x','Close','close')}${action('edit','Edit dashboard','edit')}${action('gear','Settings','settings')}${action('search','Search','search')}
    <button class="glass view-all" data-act="all">View All ${i('right',11)}</button></div></div>`
  if(s.kind==='sessions'||s.kind==='agents') return `<div class="stage widget-stage">${agentWidget(s)}</div>`
  return display(s)
}

const presets = {
  home: ['Atop on macOS','preview',[['collapsed','Notch'],['preview','Preview'],['one','Dashboard'],['iris','Conversation']]],
  shell: ['Display attachment','preview',[['collapsed','Notch'],['preview','Preview'],['one','Dashboard'],['robin','Conversation']]],
  dashboard: ['Dashboard','one',[['one','One agent'],['many','Three agents'],['pinned','Pinned']]],
  glass: ['Independent actions','glass',[]],
  agents: ['AI Agents','one',[['one','One agent'],['many','Three agents'],['picker','Sessions']]],
  sessions: ['Session picker','picker',[['picker','All sessions'],['searching','Search'],['empty','No matches']]],
  tasks: ['Task visibility','preview',[['preview','Preview'],['one','Dashboard'],['robin','Conversation']]],
  composer: ['Message field','robin',[['regular','Conversation'],['compact','Quick Reply']]],
  approval: ['Permission panel','iris',[['iris','Open'],['irisfold','Folded'],['failed','Failed'],['approved','Approved'],['denied','Denied']]],
  missing: ['Optional information','robin',[]],
  task: ['Review a task','collapsed',[]],
  sessionsFlow: ['Open a session','one',[]]
}
function sceneState(kind) {
  return { kind, scene:presets[kind][1], step:0, tasks:true, showModel:kind==='missing'||kind==='composer'?true:null,
    pinned:false, compact:false, text:'', sent:'', focus:false, find:false, query:'', failure:false, choice:'approved', person:'', stack:[] }
}
const help = {
  access:'Calendar access is shown for context. This example never requests permission.',
  profile:'Essentials is the active profile. The profile list is in the product inventory.',
  settings:'Settings opens the macOS preferences window. See the Settings menu inventory.',
  edit:'Edit dashboard uses a pencil and its own glass button.',
  plus:'Attachment handling is listed under Files & access.',
  more:'More is independent of Open in New Window.',
  window:'Open in New Window has its own target. The window flow is awaiting review.',
  accounts:'Accounts is working. This cell opens that conversation.',
  redesign:'Dashboard redesign is idle. This cell opens that conversation.',
  pause:'Pause applies to this task. No command was sent.',
  stop:'Cancel applies to this task. No command was sent.'
}
function options(s,steps) {
  const kinds=presets[s.kind][2]
  const selected=s.kind==='composer'?(s.compact?'compact':'regular'):s.kind==='sessions'&&s.find?(s.query==='Lighthouse'?'empty':'searching'):s.scene
  const toggle=(name,label,on)=>`<label><input type="checkbox" data-flag="${name}" ${on?'checked':''}>${label}</label>`
  if(steps) return `<div class="journey-bar">
    <label>Step <select aria-label="Journey step" data-sequence>${steps.map(([name],k)=>`<option value="${k}" ${s.step===k?'selected':''}>${String(k+1).padStart(2,'0')} · ${name}</option>`).join('')}</select></label>
    <div class="pager"><button data-step="-1" aria-label="Previous step" ${s.step===0?'disabled':''}>${i('left',14)}</button><span>${s.step+1} / ${steps.length}</span>
    <button data-step="1" aria-label="Next step" ${s.step===steps.length-1?'disabled':''}>${i('right',14)}</button></div></div>`
  return `<div class="lab-options">
    ${kinds.length?`<div class="segments" role="group" aria-label="Example state">${kinds.map(([key,label])=>`<button data-scene="${key}" aria-pressed="${selected===key}">${label}</button>`).join('')}</div>`:''}
    ${['tasks','missing','agents'].includes(s.kind)?toggle('tasks','Tasks reported',s.tasks):''}
    ${['composer','missing','approval'].includes(s.kind)?toggle('showModel','Model reported',s.showModel):''}
    ${s.kind==='composer'?toggle('focus','Show focus',s.focus):''}
    ${s.kind==='approval'?toggle('failure','Fail next response',s.failure):''}
    ${s.kind==='glass'?toggle('opaque','Reduce transparency',s.opaque):''}
    ${s.kind==='shell'?`<label>Display <select data-width aria-label="Display width">${[1280,1512,1920,2560].map(w=>`<option ${(s.width||1512)===w?'selected':''}>${w}</option>`).join('')}</select></label>`:''}
    </div>`
}
function hint(s,steps) {
  if(steps) return steps[s.step][1]
  const width={collapsed:263,preview:354,one:680,robin:536}
  if(s.kind==='shell'&&width[s.scene]) {
    const screen=s.width||1512, body=width[s.scene]
    return `${screen} pt display · ${(screen-body)/2} pt each side · ${body} pt ${s.scene==='collapsed'?'activity region':'body'} · center x = ${screen/2}`
  }
  if(s.kind==='composer') return `${s.compact?290:500} × ${s.compact?(s.showModel?64:41):(s.showModel?74:49)} pt · ${s.showModel?'Read-only model':'No model line'} · Return to try a sample reply`
  if(s.kind==='glass') return 'Try each action or toggle Reduce transparency.'
  if(s.kind==='sessions') return 'Each cell is one target. Type a session name to check the search states.'
  if(s.kind==='agents') return '316 × 290 pt · Select a control to check its role.'
  if(s.kind==='approval') return 'Try a decision or send a sample message. No access is granted.'
  if(s.kind==='missing') return 'Toggle each value independently and check the remaining space.'
  if(s.kind==='tasks') return 'Switch off Tasks reported to remove the count.'
  if(s.kind==='home') return 'Choose a state to explore the same display.'
  return 'Controls in this example run locally.'
}
function attachLab(root, data) {
  const kind=root.dataset.demo
  if(!presets[kind]) throw new Error('Unsupported example '+kind)
  const steps=kind==='task'?data.task:kind==='sessionsFlow'?data.sessions:null
  let s=sceneState(kind), delay
  function clearResponse() { clearTimeout(delay) }
  function say(message) { root.querySelector('.lab-note').textContent=message }
  function fit() {
    const viewport=root.querySelector('.viewport'), canvas=root.querySelector('.product')
    if(!viewport||!canvas) return
    const compact=viewport.clientWidth<canvas.offsetWidth
    const full=s.actual&&compact
    const ratio=full?1:Math.min(1,viewport.clientWidth/canvas.offsetWidth)
    viewport.classList.toggle('actual',Boolean(full))
    canvas.style.setProperty('--zoom',ratio)
    viewport.style.height=Math.ceil(canvas.offsetHeight*ratio)+'px'
    const badge=root.querySelector('.scale')
    if(badge) {
      badge.disabled=!compact
      badge.textContent=full?'Fit to width':compact?Math.round(ratio*100)+'% · View 1×':'1×'
      badge.title=full?'Fit to width':compact?'Inspect at actual size':'Actual size'
    }
    if(full) viewport.scrollLeft=(canvas.offsetWidth-viewport.clientWidth)/2
  }
  function draw(message='',refocus='') {
    if(steps) {
      s.scene=steps[s.step][2]
      s.pinned=s.scene==='pinned'
    }
    const inert=steps?'inert':''
    const small=['glass','agents','sessions','composer'].includes(kind)
    root.classList.toggle('compact-lab',small)
    root.innerHTML=`<div class="lab-head">${options(s,steps)}
      <button class="plain reset" data-reset aria-label="Reset example" title="Reset example">${i('refresh',16)}</button></div>
      <div class="viewport"><div class="product ${s.opaque?'opaque':''} ${small?'tight':''}" ${inert}>${standalone(s)}</div></div>
      <div class="lab-foot"><span class="lab-note" role="status">${esc(message||hint(s,steps))}</span><button class="scale" data-scale></button></div>`
    fit()
    const history=root.querySelector('.history')
    if(history&&s.sent) history.scrollTop=history.scrollHeight
    const pinned=root.querySelector('[data-act="pin"]')
    if(pinned) pinned.setAttribute('aria-pressed',s.pinned)
    if(s.find) filterSessions()
    if(refocus) {
      const target=root.querySelector(refocus) || root.querySelector('.lab-head button:not(:disabled)')
      if(target&&!target.disabled) target.focus({preventScroll:true})
      else root.querySelector('select')?.focus({preventScroll:true})
    }
  }
  function filterSessions() {
    const cells=[...root.querySelectorAll('.session-cell')]
    if(!cells.length)return
    for(const b of cells) b.hidden=!b.textContent.toLowerCase().includes(s.query.trim().toLowerCase())
    root.querySelector('.no-session').hidden=cells.some(b=>!b.hidden)
  }
  function move(by) {
    if(!steps)return
    s.step=Math.max(0,Math.min(steps.length-1,s.step+by))
    draw('',`[data-step="${by}"]`)
  }
  function changeScene(key) {
    clearResponse()
    s.find=['searching','empty'].includes(key)
    s.query=key==='empty'?'Lighthouse':''
    s.text='';s.sent='';s.person='';s.stack=[]
    s.pinned=key==='pinned'
    if(kind==='composer') s.compact=key==='compact'
    else s.scene=s.find?'picker':key
    draw('',s.find?'.session-search':`[data-scene="${key}"]`)
  }
  function navigate(key,back=false) {
    clearResponse()
    if(!back) s.stack.push(s.scene)
    s.scene=key
    s.pinned=key==='pinned'||s.pinned
    s.text='';s.sent='';s.person=''
    draw('',key.startsWith('quick')?'.draft':'.product button:not(:disabled)')
  }
  function respond(choice) {
    clearResponse()
    const isIris=s.scene==='iris'||(s.scene==='failed'&&s.person!=='Robin')
    s.person=isIris?'Iris':'Robin'
    s.choice=choice
    if(s.failure) {
      s.scene='failed';s.failure=false
      draw('Delivery failed. No decision was confirmed.','[data-act="retry"]')
      return
    }
    s.scene='queued'
    draw('Waiting for confirmation in the example.','.draft')
    delay=setTimeout(()=>{
      if(!root.isConnected||s.scene!=='queued') return
      const focus=root.contains(document.activeElement)
      s.scene=choice
      draw('Sample decision confirmed. No files were accessed.',focus?'.draft':'')
    },1050)
  }
  function interact(key,button) {
    if(steps) return
    if(key==='pin') {
      s.pinned=!s.pinned
      draw(s.pinned?'Pinned. Select Pin again to unpin.':'Unpinned.','[data-act="pin"]')
      return
    }
    if(kind==='glass') { say(help[key]||button.getAttribute('aria-label')||button.textContent.trim());return }
    if(key==='find') {
      s.find=!s.find;s.query=''
      draw('',s.find?'.session-search':'[data-act="find"]')
      return
    }
    if(key==='send') {
      if(!s.text.trim())return
      s.sent=s.text.trim();s.text=''
      if(s.scene==='iris')s.scene='irisfold'
      if(s.scene==='request')s.scene='folded'
      draw('Sample message sent locally. It grants no access.','.draft')
      return
    }
    if(key==='fold') {
      if(s.scene==='failed'){say('Retry or cancel the failed response first.');return}
      s.scene=({iris:'irisfold',irisfold:'iris',request:'folded',folded:'request'})[s.scene]||s.scene
      draw('The same request is still pending.','[data-act="fold"]')
      return
    }
    if(key==='approve'||key==='deny'||key==='retry') {
      respond(key==='retry'?s.choice:key==='approve'?'approved':'denied')
      return
    }
    if(key==='cancel') {
      s.scene=s.person==='Robin'?'request':'iris'
      draw('The attempt was cancelled. Access is still pending.','[data-act="approve"]')
      return
    }
    if(key==='details') {
      s.scene=s.scene==='details'?'robin':'details'
      draw('Task details '+(s.scene==='details'?'expanded.':'collapsed.'),'[data-act="details"]')
      return
    }
    if(key==='back') {
      if(kind==='sessions') {say('Back returns to the AI Agents widget.');return}
      if(!s.stack.length&&['approval','missing','agents'].includes(kind)&&s.scene!=='picker') {
        say('Back returns to the previous view without making a decision.');return
      }
      navigate(s.stack.pop()||(s.scene==='picker'?'many':'one'),true)
      return
    }
    if(help[key]){say(help[key]);return}
    if(kind==='sessions'||kind==='agents'&&!key.startsWith('quick')) {
      const notes={all:'View All opens the agents list.',hand:'Open Iris’s permission in chat without granting access.',robin:'Open Robin’s Design session.',irisfold:'Open Iris’s Writing session with its pending request.',maya:'Open Maya’s Engineering session without a task count.'}
      say(notes[key]||'Open the selected session.')
      return
    }
    if(key==='close'&&['missing','approval'].includes(kind)){say('Close leaves any unanswered request pending.');return}
    if(key==='all'&&s.scene==='many') {say('View All opens the complete agent list.');return}
    const next=({dashboard:'one',all:'directory',hand:'iris',close:'collapsed'})[key]||key
    navigate(next)
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.hasAttribute('data-scale')) {
      s.actual=!s.actual
      fit()
    }else if(b.hasAttribute('data-reset')){
      clearResponse();s=sceneState(kind);draw('','[data-reset]')
    }else if(b.dataset.step) move(Number(b.dataset.step))
    else if(b.dataset.scene) changeScene(b.dataset.scene)
    else if(b.dataset.act) interact(b.dataset.act,b)
  })
  root.addEventListener('change',e=>{
    const b=e.target
    if(b.dataset.flag) {
      s[b.dataset.flag]=b.checked
      const selector=b.dataset.flag==='focus'&&b.checked?'.draft':`[data-flag="${b.dataset.flag}"]`
      draw('',selector)
    }else if(b.hasAttribute('data-width')){s.width=Number(b.value);draw('','[data-width]')}
    else if(b.hasAttribute('data-sequence')){s.step=+b.value;draw('','[data-sequence]')}
  })
  root.addEventListener('input',e=>{
    if(e.target.matches('.draft')){
      s.text=e.target.value
      root.querySelector('.send').disabled=!s.text.trim()
    }else if(e.target.matches('.session-search')){s.query=e.target.value;filterSessions()}
  })
  root.addEventListener('keydown',e=>{
    if(e.target.matches('.draft')&&e.key==='Enter'&&!e.isComposing) {
      e.preventDefault();interact('send');return
    }
    if(e.key==='Escape'){
      if(e.target.matches('.draft')&&s.text){
        e.preventDefault();s.text='';draw('Sample draft cancelled. The request is unchanged.','.draft')
      }else if(s.find)interact('find')
      else if(s.scene==='failed')interact('cancel')
      else if(s.stack.length)interact('back')
    }
    if(steps&&!e.target.matches('select')&&['ArrowRight','ArrowLeft'].includes(e.key)) {
      e.preventDefault();move(e.key==='ArrowLeft'?-1:1)
    }
  })
  draw()
  // Defer width changes to the next frame. Measuring here and changing the
  // parent height synchronously would create a resize loop in WebKit.
  let width=root.clientWidth,frame=0
  const observer=new ResizeObserver(()=>{
    if(width===root.clientWidth)return
    width=root.clientWidth
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(fit)
  })
  observer.observe(root)
  return ()=>{clearResponse();cancelAnimationFrame(frame);observer.disconnect()}
}
export function mountSpecimens(main,journeys) {
  const clean=[...main.querySelectorAll('[data-demo]')].map(root=>attachLab(root,journeys))
  return ()=>clean.forEach(dispose=>dispose())
}
