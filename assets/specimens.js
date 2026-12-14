import { agents, byAgent, activePair, totalSessions } from './sessions.js'
import { controlSample, mountControls } from './controls.js'
import { drawParts } from './parts.js'
import { icon as i, escapeHTML as esc } from './icons.js'
import {patternPart,mountPatterns} from './patterns.js'
// All examples are local illustrations. No authentication, service or device access.
const avatar = (name, size = 32) => `<span class="avatar" aria-hidden="true" style="--diameter:${size}px">${name[0]}</span>`
const busy = `<span class="busy" aria-hidden="true">${i('busy',14)}</span>`
const action = (name, label, key, extra='', size=15) =>
  `<button class="glass ${extra}" aria-label="${label}" title="${label}" data-act="${key}">${i(name,name==='x'?12:size)}</button>`
const hand = (label='Review permission', key='hand') => action('hand', label, key, 'orange')
const count = () => `<span class="count">${i('tasks',13)}5 of 8 tasks complete</span>`
const widgetTitle = () => `<div class="widget-title"><strong>AI Agents</strong><button class="glass view-all" data-act="all">View All ${i('right',11)}</button></div>`
const status = (waiting=false) => waiting ? '<span class="attention">Waiting for approval</span>' : '<span class="work">Working</span>'
const avatarStrip = () => `<div class="strip">${avatar('Robin',20)}<span class="camera"></span>${busy}</div>`
function topBar(s, permission=false) {
  return `<div class="cap-actions">${permission ? hand(s.scene==='irisfold'?'Reopen permission':'Fold permission','fold'):''}${action(s.pinned?'pinned':'pin',s.pinned?'Unpin':'Pin','pin',s.pinned?'selected':'',13)}${action('x','Close','close','',16)}</div>`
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
const stageName={hand:'Waiting for approval',busy:'Working',moon:'Idle',denied:'Waiting for your message'}
function stateOf(s,session) {
  if(session.id==='writing'&&s.decision)return s.decision==='approved'?'busy':'denied'
  return session.state
}
function roster(s) {
  return `<div class="widget roster">${widgetTitle()}<div class="roster-rows">${agents.map(({name,id,sessions})=>{
    const session=sessions[0], attention=stateOf(s,session)==='hand'
    return `<div class="person">${avatar(name)}
      <div class="identity"><div><b>${name}</b>${stateOf(s,session)==='denied'?'<span>Waiting</span>':status(attention)}</div><span class="detail ${session.progress?'strong':''}">${session.action}</span>${s.tasks&&session.progress?count():''}</div>
      ${attention?hand('Review Iris’s permission'):action('message','Quick Reply to '+name,'reply-'+id,'row-act',14)}
      ${action('right','Open '+name+'’s sessions','pick-'+id,'row-act',14)}</div>`
  }).join('')}</div></div>`
}
function sessionPicker(s) {
  const agent=byAgent(s.who||'iris')
  return `<div class="widget picker">
    <div class="picker-title">${action('left','Back to agents','back','',13)}<b>${agent.name}</b><span>${agent.sessions.length} sessions</span>${action('search','Find a session','find','',14)}</div>
    ${s.find?`<input class="session-search" type="search" autocomplete="off" aria-label="Find a session" placeholder="Find a session" value="${esc(s.query)}">`:''}
    <div class="session-rows">${agent.sessions.map(item=>{
      const state=stateOf(s,item)
      return `<button data-act="session-${item.id}" class="session-cell ${state==='busy'?'working':state}" title="${item.title} · ${stageName[state]}">
      ${state==='busy'?busy:i(state==='denied'?'message':state,14)}<span>${item.title}<small>${item.action}</small><span class="sr-only"> ${stageName[state]}</span></span>${i('right',12)}</button>`
    }).join('')}
      <span class="no-session" role="status" hidden>No matching sessions</span>
    </div></div>`
}
function composer(s, name='Robin', compact=false) {
  const model=s.showModel===false?'':s.model||((s.showModel??(name==='Robin'))?'Swift':'')
  return `<div class="message-field ${compact?'compact':''} ${s.focus?'sim-focus':''}">
    <div class="input-row">
      <button data-act="plus" aria-label="Attachments" title="Attachments">${i('plus',17)}</button>
      <input class="draft" type="text" maxlength="120" aria-label="Message ${name}" autocomplete="off" placeholder="Message ${name}…" value="${esc(s.text)}">
      ${model?`<span class="model" role="note" aria-label="Model ${esc(model)}">${esc(model)}</span>`:''}
      <button aria-label="Send sample message" class="send" data-act="send" ${!s.text.trim()?'disabled':''}>${i('send',17)}</button>
    </div>

  </div>`
}
function quick(s) {
  const [agent,session]=activePair(s)
  const {name}=agent
  const recent=session.messages.slice(-2)
  return `<div class="widget quick">
    <div class="quick-head">${action('left','Back to widget','back','',12)}${avatar(name,24)}<b>${name}</b><small>${session.title}</small>${action('right','Open Session','session-'+session.id,'',12)}</div>
    <div class="history" tabindex="0" aria-label="Recent messages"><div class="entries">
      ${recent.map((line,j)=>bubble(line,(session.messages.length-recent.length+j)%2)).join('')}
      ${s.sent?bubble(s.sent,true):''}</div></div>
    ${s.tasks&&session.progress?`<span class="count">${i('tasks',13)}${session.progress.join(' of ')} tasks complete</span>`:''}
    ${composer({...s,model:session.model,showModel:s.showModel??!!session.model},name,true)}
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
  const team=s.single?agents.slice(0,1):agents
  return `<div class="directory">${topBar(s)}
    <div class="dir-head">${action('left','Back to widget','back','',13)}<b>Agents</b><small>${s.single?'1 agent · 1 session':agents.length+' agents · '+totalSessions+' sessions'}</small></div>
    ${team.map(({name,id,sessions})=>{
      const item=sessions[0],state=stateOf(s,item)
      return `<button class="widget" data-act="${s.single?'robin':'pick-'+id}"><span class="featured-identity">${avatar(name,32)}<span><b>${name}</b><small>${s.single?item.title:sessions.length+' sessions'}</small></span>${i('right',14)}</span>
        <span>${item.action}</span>${s.tasks&&item.progress?count():''}<span class="${state==='hand'?'attention':'work'}">${stageName[state]}</span></button>`
    }).join('')}</div>`
}
function requestBox(s, name) {
  const which = s.scene
  if(which==='folded'||which==='irisfold') return `<button class="folded" data-act="fold">${i('hand',16)}Read Draft.md · Pending<strong>Review ${i('right',12)}</strong></button>`
  if(which==='queued') return `<div class="confirmation" role="status">${busy} Response queued</div>`
  if(which==='approved'||which==='denied') return `<div class="confirmation" role="status">${i(which==='approved'?'check':'x',19)}<div>Read access ${which}<small>Draft.md · Notes</small></div></div>`
  if(!['iris','request','failed'].includes(which)) return ''
  const failed=which==='failed'
  return `<div class="permission ${failed?'failed':''}">
      <div class="request-title">${failed?i('alert',25):hand('Fold permission','fold')}
        <div><strong>${failed?'Couldn’t send your '+(s.choice==='denied'?'denial':'approval'):'Allow '+name+' to read Draft.md?'}</strong>
        <small>${failed?name+' still needs permission to read Draft.md.':'Notes &nbsp;·&nbsp; Read only'}</small></div></div>
      <div class="decisions">${failed?
        '<button class="at-btn" data-tier="primary" data-act="retry">Retry</button><button class="at-btn" data-tier="secondary" data-act="cancel">Cancel</button>':
        '<button class="at-btn" data-tier="primary" data-act="approve">Approve</button><button class="at-btn" data-tier="secondary" data-act="deny">Deny</button>'}</div>
    </div>`
}
function bubble(line,mine) {
  return `<div class="${mine?'sample-bubble':'entry'}"><span class="sr-only">${mine?'You':'Agent'} · </span>${esc(line)}</div>`
}
function chat(s) {
  const robin=s.person==='Robin'||(['robin','request','folded','details','queued'].includes(s.scene) && s.person!=='Iris')
  const maya=s.scene==='maya', name=robin?'Robin':maya?'Maya':'Iris'
  const [agent,selected]=activePair(s)
  const item=s.session?selected:byAgent(name.toLowerCase()).sessions[0]
  const owner=s.session?agent.name:name
  const task=s.tasks&&item.progress
  const taskLabel=task?item.progress.join(' of ')+' tasks complete':''
  const idle=item.state==='moon'
  const waiting=['iris','irisfold','request','folded','failed'].includes(s.scene)
  const open=s.scene==='details'
  const header=`<div class="conversation-head">
    ${action('left','Back','back')}${avatar(owner,34)}
    <div class="identity"><div><b>${owner}</b>${idle?i('moon',13):waiting?i('hand',12):s.scene==='denied'?'':busy}${idle?'<span>Idle</span>':s.scene==='denied'?'<span>Waiting for your message</span>':status(waiting)}</div>
      <small>${item.title}</small></div>
    ${action('more','More','more')}${action('window','Open in New Window','window')}</div>`
  const transcript=item.messages.map((line,n)=>bubble(line,n%2)).join('')
  return `<div class="conversation">${topBar(s,waiting)}
    <div class="reading">${header}
      <div class="history at-end" tabindex="0" aria-label="Conversation with ${owner}">
        <div class="entries">${transcript}${s.sent?bubble(s.sent,true):''}</div>
      </div>
      ${task?`<div class="tracker"><button data-act="details" aria-expanded="${open}">${busy} ${item.action} <span>${taskLabel}</span>${i(open?'up':'down',12)}</button>
      ${open?'<div><button data-act="pause">Pause</button><button data-act="stop">Cancel</button></div>':''}</div>`:''}
      ${requestBox(s,owner)}
      ${composer({...s,model:item.model,showModel:s.showModel??!!item.model},owner)}
    </div>
  </div>`
}
const isWidget=s=>['one','pinned','many','quick','quickmaya','picker'].includes(s.scene)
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
    ${action('left','Back','back') }${action('more','More','more') }${action('window','Open in New Window','window') }${action(s.pinned?'pinned':'pin',s.pinned?'Unpin':'Pin','pin',s.pinned?'selected':'')}
    ${action('x','Close','close')}${action('edit','Edit dashboard','edit')}${action('gear','Settings','settings')}${action('search','Search','search')}
    <button class="glass view-all" data-act="all">View All ${i('right',11)}</button></div></div>`
  if(s.kind==='showcase')return isWidget(s)?agentWidget(s):shown(s)
  if((['sessions','agents','reply'].includes(s.kind))&&isWidget(s)) return `<div class="stage widget-stage">${agentWidget(s)}</div>`
  return display(s)
}

const presets = {
  showcase: ['Explore Atop','many',[]],
  home: ['Atop on macOS','preview',[['collapsed','Notch'],['preview','Preview'],['many','Dashboard'],['iris','Conversation']]],
  shell: ['Display attachment','preview',[['collapsed','Notch'],['preview','Preview'],['many','Dashboard'],['robin','Conversation']]],
  dashboard: ['Dashboard','many',[['many','Three agents'],['one','One agent'],['pinned','Pinned']]],
  glass: ['Independent actions','glass',[]],
  agents: ['AI Agents','many',[['many','Three agents'],['one','One agent'],['picker','Sessions']]],
  sessions: ['Session picker','picker',[['picker','All sessions'],['searching','Search'],['empty','No matches']]],
  tasks: ['Task visibility','preview',[['preview','Preview'],['many','Dashboard'],['robin','Conversation']]],
  reply: ['Quick Reply','quick',[['quick','Quick Reply'],['many','Three agents']]],
  composer: ['Message field','robin',[['regular','Conversation'],['compact','Quick Reply']]],
  approval: ['Permission panel','iris',[['iris','Open'],['irisfold','Folded'],['failed','Failed'],['approved','Approved'],['denied','Denied']]],
  missing: ['Optional information','robin',[]],
}
function sceneState(kind) {
  return { kind, scene:presets[kind][1], tasks:true, showModel:kind==='missing'||kind==='composer'?true:null,
    who:kind==='sessions'?'iris':kind==='reply'?'robin':'', session:kind==='reply'?'design':'', messages:{}, drafts:{}, decision:'', single:false,
    pinned:false, compact:false, text:'', sent:'', focus:false, find:false, query:'', failure:false, choice:'approved', person:'', stack:[] }
}
const help = {
  access:'Calendar access is shown for context. This example never requests permission.',
  profile:'Essentials is the active profile in this example.',
  settings:'Open Settings window under Components to try the General controls.',
  edit:'Edit dashboard uses a pencil and its own glass button.',
  plus:'Attachment selection is outside this example. No files are accessed.',
  more:'More is independent of Open in New Window.',
  window:'Open in New Window has its own target. The example stays on this page.',
  accounts:'Accounts is working. This cell opens that conversation.',
  redesign:'Dashboard redesign is idle. This cell opens that conversation.',
  pause:'Pause applies to this task. No command was sent.',
  stop:'Cancel applies to this task. No command was sent.'
}
function options(s) {
  const kinds=presets[s.kind][2]
  const selected=s.kind==='composer'?(s.compact?'compact':'regular'):s.kind==='sessions'&&s.find?(s.query==='Lighthouse'?'empty':'searching'):s.scene
  const toggle=(name,label,on)=>`<label><input type="checkbox" data-flag="${name}" ${on?'checked':''}>${label}</label>`
  return `<div class="lab-options">
    ${kinds.length?`<div class="segments" role="group" aria-label="Example state">${kinds.map(([key,label])=>`<button data-scene="${key}" aria-pressed="${selected===key}">${label}</button>`).join('')}</div>`:''}
    ${['tasks','missing','agents','reply'].includes(s.kind)?toggle('tasks','Tasks reported',s.tasks):''}
    ${['composer','missing','approval'].includes(s.kind)?toggle('showModel','Model reported',s.showModel):''}
    ${s.kind==='composer'?toggle('focus','Show focus',s.focus):''}
    ${s.kind==='approval'?toggle('failure','Fail next response',s.failure):''}
    ${s.kind==='glass'?toggle('opaque','Reduce transparency',s.opaque):''}
    ${s.kind==='shell'?`<label>Display <span class="select-box"><select data-width aria-label="Display width">${[1280,1512,1920,2560].map(w=>`<option ${(s.width||1512)===w?'selected':''}>${w}</option>`).join('')}</select>${i('open',13)}</span></label>`:''}
    </div>`
}
function hint(s) {
  const width={collapsed:263,preview:354,many:680,one:680,robin:536}
  if(s.kind==='shell'&&width[s.scene]) {
    const screen=s.width||1512, body=width[s.scene]
    return `${screen} pt display · ${(screen-body)/2} pt each side · ${body} pt ${s.scene==='collapsed'?'activity region':'body'} · center x = ${screen/2}`
  }
  if(s.kind==='composer') return `${s.compact?'290 × 41':'500 × 49'} pt · ${s.showModel?'Read-only model':'Model omitted'} · Return to try a sample reply`
  if(s.kind==='glass') return 'Try each action or toggle Reduce transparency.'
  if(s.session)return activePair(s).map(item=>item.title||item.name).join(' · ')+' · Replies stay in this example.'
  if(s.scene==='picker') return 'Open a session or search by title and activity. Back returns to the agent list.'
  if(s.kind==='agents') return 'Use a chevron to browse sessions. The orange hand opens a pending request.'
  if(s.kind==='approval') return 'Try a decision or send a sample message. No access is granted.'
  if(s.kind==='missing') return 'Toggle each value independently and check the remaining space.'
  if(s.kind==='tasks') return 'Switch off Tasks reported to remove the count.'
  if(s.kind==='home') return 'Choose a state to explore the same display.'
  return 'Controls in this example run locally.'
}
function showcaseNote(s){
  if(s.scene==='many'||s.scene==='directory')return agents.length+' agents · '+totalSessions+' sessions · Sample data'
  if(s.scene==='picker')return byAgent(s.who).name+' · '+byAgent(s.who).sessions.length+' sessions · Sample data'
  return activePair(s).map(item=>item.title||item.name).join(' · ')+' · Sample data'
}
function attachLab(root) {
  const kind=root.dataset.demo
  if(!presets[kind]) throw new Error('Unsupported example '+kind)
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
    const small=['glass','composer'].includes(kind)||(['agents','sessions','reply'].includes(kind)&&isWidget(s))
    root.classList.toggle('compact-lab',small)
    if(kind==='showcase'){
      const stage=s.scene==='many'?0:s.scene==='picker'?1:2
      const width=isWidget(s)?352:s.scene==='directory'?368:536
      root.dataset.scene=s.scene
      root.style.setProperty('--stage-width',width+'px')
      const title=s.scene==='directory'?'Directory':s.scene==='quick'?'Quick Reply':'Chat'
      root.innerHTML=`<div class="viewport"><div class="product hero-product" style="width:${width}px">${standalone(s)}</div></div>
        <div class="switch-scene"><div class="segments" role="group" aria-label="Explore the sample dashboard">${['Agents','Sessions',title].map((label,n)=>`<button data-jump="${n}" aria-pressed="${n===stage}">${label}</button>`).join('')}</div>
        <button class="reset" data-reset aria-label="Reset example" title="Reset example">${i('refresh',15)}</button></div>
        <span class="lab-note" role="status">${esc(message||showcaseNote(s))}</span>`
    }else{
      root.innerHTML=`<div class="lab-head">${options(s)}
        <button class="plain reset at-btn" data-tier="quaternary" data-reset aria-label="Reset example" title="Reset example">${i('refresh',16)}</button></div>
        <div class="viewport"><div class="product ${s.opaque?'opaque':''} ${small?'tight':''}">${standalone(s)}</div></div>
        <div class="lab-foot"><span class="lab-note" role="status">${esc(message||hint(s))}</span><button class="scale" data-scale></button></div>`
    }
    fit()
    const history=root.querySelector('.history')
    if(history)history.scrollTop=history.scrollHeight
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
  function changeScene(key) {
    clearResponse()
    s.find=['searching','empty'].includes(key)
    s.query=key==='empty'?'Lighthouse':''
    s.text='';s.sent='';s.person='';s.stack=[];s.who='';s.session=''
    s.single=key==='one'
    s.pinned=key==='pinned'
    if(kind==='composer') s.compact=key==='compact'
    else s.scene=s.find?'picker':key
    if(s.scene==='picker')s.who='iris'
    if(s.scene==='quick'){s.who='robin';s.session='design'}
    draw('',s.find?'.session-search':`[data-scene="${key}"]`)
  }
  function preserve() {
    if(s.session)s.drafts[s.session]=s.text
  }
  function navigate(key,trigger='',who='',session='') {
    clearResponse()
    preserve()
    const {scene,find,query,single}=s
    s.stack.push({scene,trigger,who:s.who,session:s.session,find,query,single})
    Object.assign(s,{scene:key,who,session,find:false,query:'',person:'',text:s.drafts[session]||'',sent:s.messages[session]||''})
    if(key==='picker')s.single=false
    draw('',key.startsWith('quick')?'.draft':'.product [data-act="back"], .product .roster .view-all, .product .cap-actions button, .product .peek')
  }
  function goBack() {
    clearResponse()
    preserve()
    const prev=s.stack.pop()||{scene:'many',who:'',session:'',find:false,query:'',single:false}
    Object.assign(s,prev,{person:'',text:s.drafts[prev.session]||'',sent:s.messages[prev.session]||''})
    draw('',prev.trigger?`[data-act="${prev.trigger}"]`:'.view-all')
  }
  function openSession(id,trigger,agent=s.who) {
    const scene=id==='writing'?(s.decision|| (trigger==='hand'?'iris':'irisfold')):'conversation'
    navigate(scene,trigger,agent,id)
  }
  function jump(level){
    const who=s.who||'iris',id=s.session||byAgent(who).sessions[0].id
    if((level===0&&s.scene==='many')||(level===1&&s.scene==='picker')||(level===2&&!['many','picker'].includes(s.scene)))return
    clearResponse()
    preserve()
    const roster={scene:'many',trigger:'pick-'+who,who:'',session:'',find:false,query:'',single:false}
    const picker=s.stack.find(item=>item.scene==='picker'&&item.who===who)||{...roster,scene:'picker',trigger:'session-'+id,who}
    Object.assign(s,level?picker:roster,{stack:level?[roster]:[],text:'',sent:''})
    if(level===2)openSession(id,'session-'+id)
    else draw('',`[data-jump="${level}"]`)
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
      if(s.session==='writing')s.decision=choice
      draw('Sample decision confirmed. No files were accessed.',focus?'.draft':'')
    },1050)
  }
  function interact(key,button) {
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
      if(s.session)s.messages[s.session]=s.sent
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
      s.scene=s.scene==='details'?(s.session?'conversation':'robin'):'details'
      draw('Task details '+(s.scene==='details'?'expanded.':'collapsed.'),'[data-act="details"]')
      return
    }
    if(key==='back') {
      goBack()
      return
    }
    if(help[key]){say(help[key]);return}
    if(key==='close'){
      clearResponse()
      preserve()
      Object.assign(s,{scene:['agents','sessions','showcase','missing','approval'].includes(kind)?'many':'collapsed',
        who:'',session:'',text:'',sent:'',stack:[],query:'',find:false,single:false,pinned:false})
      draw('','[data-act=preview],.view-all')
      return
    }
    if(key.startsWith('pick-'))return navigate('picker',key,key.slice(5))
    if(key.startsWith('reply-')||key==='quick'){
      const who=key==='quick'?'robin':key.slice(6)
      return navigate('quick',key,who,byAgent(who).sessions[0].id)
    }
    if(key.startsWith('session-'))return openSession(key.slice(8),key)
    if(key==='hand')return openSession('writing',key,'iris')
    if(key==='robin')return openSession('design',key,'robin')
    navigate(({dashboard:'many',all:'directory'})[key]||key,key)
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.hasAttribute('data-jump')){jump(+b.dataset.jump);return}
    if(b.hasAttribute('data-scale')) {
      s.actual=!s.actual
      fit()
    }else if(b.hasAttribute('data-reset')){
      clearResponse();s=sceneState(kind);draw('','[data-reset]')
    }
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
  const parent=root.closest('main')
  parent?.addEventListener('example-resize',fit)
  return ()=>{clearResponse();cancelAnimationFrame(frame);observer.disconnect();parent?.removeEventListener('example-resize',fit)}
}
export function mountSpecimens(main) {
  const clean=[...main.querySelectorAll('[data-demo]')].map(root=>attachLab(root))
  clean.push(mountControls(main),mountPatterns(main))
  return ()=>clean.forEach(dispose=>dispose())
}

// Catalog cards and reference figures use the same markup as the live examples.
// Decorative copies are inert. A card has exactly one interactive target.
function fragment(html, query, n=0) {
  const t=document.createElement('template')
  t.innerHTML=html
  const match=t.content.querySelectorAll(query)[n]
  if(!match)throw Error('Unknown example part '+query)
  return match.outerHTML
}
export function examplePart(id,k=0) {
  const basic=patternPart(id,k)||controlSample(id,k)
  if(basic)return basic
  const s=sceneState('agents')
  s.who='iris'
  const conversation=scene=>chat({...s,scene})
  const tile=(content,cls='')=>`<div class="mini-tile ${cls}">${content}</div>`
  const item=(content,width,zoom=1,kind='')=>({content,width,zoom,kind})
  const single=()=>featured(s),people=()=>roster(s)
  switch(id){
    case 'shell':{
      const scene=['preview','collapsed','many'][k]
      return item(display({...s,scene}),scene==='many'?740:419,1,'edge-sample')
    }
    case 'dashboard':
      return item(fragment(dashboard({...s,pinned:k===1}),'.cap-actions')+fragment(dashboard(s),'.dash-title')+
        (k===2?`<div class="tiles mini-dash">${roster(s)}${fragment(dashboard(s),'.secondary-tile')}${fragment(dashboard(s),'.media')}</div>`:''),680,1,'header-sample')
    case 'conversation-header':return item(fragment(conversation(['robin','iris','maya'][k]),'.conversation-head'),500)
    case 'glass':return k===1?item(fragment(widgetTitle(),'.view-all'),77,1.6):
      item(`<div class="glass-row">${action('left','Back','back')}${action('more','More','more')}${action('window','Open in New Window','window')}${action('pin','Pin','pin',k===2?'selected':'')}${action('x','Close','close')}</div>`,167,1.22)
    case 'pin':return item(action('pin',k?'Unpin':'Pin','pin',k?'selected':'',15),27,1.55)
    case 'view-all':return item(tile(widgetTitle()+(k?fragment(people(),'.person',0):''),'mini-view'),316)
    case 'avatar':return item(`<div class="sample-people">${(k?['Robin','Iris','Maya']:['Robin']).map(name=>avatar(name,k?32:34)).join('')}<b>${k?'': 'Robin'}</b></div>`,k?142:92,k?1:1.25)
    case 'agents':return item(k===0?single():k===1?people():sessionPicker(s),316)
    case 'agent-card':return item(`<div class="directory">${fragment(directory({...s,tasks:!k}),'.widget')}</div>`,332)
    case 'sessions':{
      const tmp=document.createElement('div')
      tmp.innerHTML=sessionPicker({...s,find:k!==0,query:k===2?'Lighthouse':''})
      if(k===2){
        tmp.querySelectorAll('.session-cell').forEach(n=>n.remove())
        tmp.querySelector('.no-session').hidden=false
      }
      return item(tmp.innerHTML,316)
    }
    case 'session-row':return item(tile(fragment(sessionPicker(s),'.session-cell',k)),316)
    case 'session-link':return k?item(tile(fragment(people(),'.person',k-1)),316):item(`<div class="widget-footer">${fragment(single(),'.widget-footer button')}</div>`,100,1.3)
    case 'status':return k===2?item(tile(fragment(sessionPicker(s),'.session-cell',2)),316):item(`<div class="status-line ${k?'waiting':''}">${k?i('hand',13):busy}${status(Boolean(k))}</div>`,k?140:68,1.35)
    case 'tasks':return k===2?item(tile(fragment(roster({...s,tasks:false}),'.person')),316):k===1?item(fragment(conversation('robin'),'.tracker'),500):item(count(),130,1.4)
    case 'activity':return item(tile(k?`<div class="updates">${fragment(single(),'.updates>div',k-1)}</div>`:fragment(single(),'.updates')),316)
    case 'history':return item(`<div class="entries">${k!==2?fragment(conversation('iris'),'.entry'):''}${k!==1?fragment(conversation('iris'),'.sample-bubble'):''}</div>`,462)
    case 'tracker':return item(k===2?fragment(conversation('maya'),'.conversation-head'):fragment(conversation(k===1?'details':'robin'),'.tracker'),500)
    case 'quick-reply':return item(quick({...s,who:'robin',scene:'quick',showModel:k===0,tasks:k!==2}),316,1,'quick-sample')
    case 'composer':return item(composer({...s,showModel:k!==2},'Robin',k===1),k===1?290:500)
    case 'focus':return item(composer({...s,showModel:false,focus:k!==1,text:k!==1?'Check the title':''},'Robin',k===2),k===2?290:500)
    case 'model':return item(composer({...s,showModel:k!==1},'Robin',k===2),k===2?290:500)
    case 'hand':return k===0?item(tile(fragment(people(),'.person',1)),316):k===1?item(topBar(s,true),100,1.25):item(requestBox({...s,scene:'iris'},'Iris'),500)
    case 'approval':return item(requestBox({...s,scene:['iris','irisfold','failed','approved','denied'][k]},'Iris'),500)
    case 'response':return item(requestBox({...s,scene:['irisfold','queued','approved','denied','failed'][k],sent:k===0?'A sample question':''},'Iris'),500)
    default:throw Error('Missing example '+id)
  }
}
// Short catalog crops keep labels legible. Detail figures always keep the full specimen.
function thumbnail(id,k){
  const part=examplePart(id,['agents','view-all','avatar','session-link'].includes(id)?1:k)
  const widths={dashboard:342,'conversation-header':330,tracker:342,history:340,approval:364,response:324}
  if(widths[id])return {...part,width:widths[id]}
  if(id==='model')return {...part,content:fragment(part.content,'.model'),width:108,zoom:1.35}
  if(id==='composer')return examplePart(id,1)
  if(id==='focus')return examplePart(id,2)
  return part
}
export function figure(id,k=0,mode='card',description=''){
  const {content,width,zoom,kind}=mode==='card'?thumbnail(id,k):examplePart(id,k)
  const a=description?`role="img" aria-label="${esc(description)}"`:'aria-hidden="true"'
  return `<div class="spec-art art-${mode} art-${id} ${kind}" ${a}>
    <div inert aria-hidden="true" class="product static-part" data-zoom="${mode==='card'?zoom:1}" style="width:${width}px">${content}</div>
  </div>`
}
export function mountFigures(root){
  const nodes=[...root.querySelectorAll('.spec-art')].filter(frame=>frame.querySelector('.static-part'))
  const size=frame=>{
    const part=frame.querySelector('.static-part')
    if(!part||!frame.clientWidth)return
    const border=frame.classList.contains('edge-sample')?0:24
    const ratio=Math.min(+part.dataset.zoom,(frame.clientWidth-border)/(part.offsetWidth||1),(frame.clientHeight-border)/(part.offsetHeight||1))
    frame.style.setProperty('--fit',Math.max(0,ratio))
    if(frame.parentElement.hasAttribute('data-parts'))drawParts(frame)
  }
  const observer=new ResizeObserver(entries=>entries.forEach(entry=>size(entry.target.closest('.spec-art'))))
  for(const frame of nodes){
    size(frame)
    observer.observe(frame)
    observer.observe(frame.querySelector('.static-part'))
  }
  return ()=>observer.disconnect()
}
