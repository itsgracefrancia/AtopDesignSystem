import {icon as i,escapeHTML as esc} from './icons.js'
import {specimen,tag,close,glyph,pill,disabled} from './example-kit.js'

const providers=['Zoom','Microsoft Teams']
const calls=[
  ['Design review','10:00 – 10:45 AM','Studio','Cedar Room','Maya Chen, Theo Park','Review the latest layouts and choose a launch date.'],
  ['Research sync','10:00 – 10:20 AM','Team','Bay Room','Robin Park, Iris Lee','Compare notes from the research sessions.']
]
const make=index=>({index,meeting:index===1?1:0,provider:index===1?1:0,
  open:index!==2,failed:index===4,cached:index>=3})
export const source=calendar=>({Team:'team',Studio:'studio',Personal:'personal'})[calendar]||'studio'
function join(s){
  const app=providers[s.provider],logo=s.provider?'teams.svg':'zoom.png'
  const label=s.opening?'Opening '+app+'…':s.failed?'Try again':'Join '+app
  return `<button type="button" class="at-btn join-call" data-do="join" data-provider="${s.provider?'teams':'zoom'}" ${disabled(s.opening)}>
    <span><img alt="" src="./assets/${logo}" width="${s.provider?18:17}" height="${s.provider?18:17}"></span>${label}</button>
    ${s.failed?`<div class="join-error" role="alert">${i('alert',14)}Couldn’t open ${app}</div>`:''}`
}
export function eventCard(s,{item=calls[s.meeting||0],call=true,toggle=true,back=false}={}){
  const [title,range,calendar,room,guests,notes]=item
  const details=[['Calendar',calendar],['Location',room],['Guests',guests],['Notes',notes]].filter(([,v])=>v)
  const head=`<span class="source-line"></span><span><b>${esc(title)}</b><small>${range}</small></span>`
  return `<div class="event-card" data-source="${source(calendar)}">
    ${toggle?tag('details',head+i(s.open?'up':'down',13),'class="event-heading" aria-expanded="'+s.open+'"'):
      `<div class="event-heading">${back?glyph('back','Back to agenda','left',13,'glass'):''}${head}</div>`}
    ${s.open?`${call?join(s):''}
      <dl>${details.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      ${s.cached?'<small class="event-stale">Couldn’t refresh calendar · Last updated 9:00 AM</small>':''}`:''}</div>`
}
export function handoff(s,{draw,act,after},retry=false){
  if(s.opening)return
  s.opening=true;s.failed=false
  draw(null,'Simulating the handoff to '+providers[s.provider]+'.')
  after(1050,()=>{
    s.opening=false
    s.failed=retry
    draw(act('join'),s.failed?'The saved event is still available. Try the call again.':'Sample handoff complete. No call was opened.')
  })
}
const details={
  labels:['Zoom','Teams','Summary','Cached','Retry'],
  make,part:()=>specimen(408,eventCard(make(0))),
  render:s=>specimen(444,eventCard(s),'framed'),
  hint:s=>s.cached?'The saved event can still be opened. A failed handoff gets its own retry.':'Expand the event or use the full-width provider button. The call is simulated.',
  click(s,key,api){
    if(key==='details'){s.open=!s.open;s.opening=false;api.draw(api.act('details'))}
    if(key==='join')handoff(s,api,s.cached&&!s.failed)
  },
  key(s,e,{press}){if(e.key==='Escape'&&s.open)press('details')}
}
const remaining=['32:14','12:14']
const clockIcon=n=>`<img src="./assets/meeting-time${n?'-team':''}.svg" width="17" height="17" alt="">`
const picker=s=>`<div class="surface meeting-clock ${s.choose?'choosing':''}">
  <div class="timer-band" data-source="${s.current?'team':'studio'}">
    ${tag('upcoming',i('calendar',16)+' 02:14','aria-label="02:14 until next meeting"')}
    <span class="camera"></span>
    ${s.choose?close('Close meeting timer'):tag('choose',clockIcon(s.current)+remaining[s.current],'aria-label="Choose active meeting timer, '+calls[s.current][0]+' '+remaining[s.current]+' left"')}
  </div>
  ${s.choose?`<div class="timer-options"><div><b>Meeting timer</b><small>Time left</small></div>
    ${calls.map(([title,,cal],n)=>tag('pick-'+n,`<span class="source-line"></span><span><b>${title}</b><small>${cal}</small></span>
      ${s.current===n?i('check',15):''}<b>${remaining[n]}</b>`,`data-source="${source(cal)}" aria-pressed="${s.current===n}"`)).join('')}</div>`:''}</div>`
const timer={
  labels:['Active timer','Choose','Switched'],make:index=>({index,choose:index===1,current:index===2?1:0}),
  part(){return specimen(365,picker(this.make(1)))},
  render:s=>specimen(385,picker(s),'attached-preview'),
  hint:()=> 'The calendar shows the next start. Select the hourglass to choose which meeting’s remaining time to show.',
  key(s,e,{press}){if(e.key==='Escape'&&s.choose)press('close')},
  click(s,key,{draw,act}){
    if(key==='upcoming'){location.hash='#/components/event-details';return}
    if(key.startsWith('pick-'))s.current=Number(key.slice(-1))
    s.choose=key==='choose';s.index=s.choose?1:s.current?2:0
    draw(act(s.choose?'pick-'+s.current:'choose'),s.choose?null:calls[s.current][0]+' selected.')
  }
}
const banner=()=>`<div class="meeting-banner" role="group" aria-label="Meetings starting">
  ${tag('view',i('calendar',20)+'<span><b>2 meetings starting now</b><small>Design review and Research sync</small></span>')}
  ${pill('view','View')+glyph('dismiss','Dismiss meeting alert','x',11,'glass')}</div>`
const answer=s=>`<div class="card-panel alert-answer"><label for="alert-answer">What should I call the brief?</label>
  <input id="alert-answer" data-field="draft" class="sample-input" autocomplete="off" value="${esc(s.draft)}" maxlength="120"></div>`
function alertContext(s){
  if(s.open)return `<div class="surface alert-details">
    <div>${glyph('back',s.dashboard?'Back to dashboard':'Back to answer','left',12,'glass')}</div>
    <b>Starting now</b>${eventCard(s,{toggle:false})}
    ${tag('other',calls[1-s.meeting][0]+i('down',13),'class="other-meeting"')}</div>`
  const context=s.dashboard?`<div class="alert-pending"><span class="hand-mark">${i('hand',16)}</span><div><b>Iris</b><small>Waiting for approval</small></div></div>`:answer(s)
  return `<div class="alert-content">${s.visible?banner():''}${context}</div>`
}
const alertExample={
  labels:['Answer','Dashboard','Details'],
  make:index=>({index,draft:'Design review',visible:true,dashboard:index===1,open:index===2,meeting:0,provider:0}),
  part:()=>specimen(500,banner()),
  render:s=>s.open?specimen(464,alertContext(s),'attached-preview'):specimen(536,alertContext(s),'framed'),
  hint:s=>s.open?'Back restores the original context and answer.':'Edit the answer, then view or dismiss the alert. The draft and selection stay with the conversation.',
  input(s,key,el){s.draft=el.value},
  bind(s,{get}){
    const field=get('[data-field=draft]')
    if(field)field.onblur=()=>{s.selection=[field.selectionStart,field.selectionEnd]}
  },
  key(s,e,{press}){if(e.key==='Escape')press(s.open?'back':'dismiss')},
  click(s,key,api){
    if(key==='join')return handoff(s,api)
    if(key==='other'){s.meeting=1-s.meeting;s.provider=s.meeting;s.opening=false;api.draw(api.act('other'));return}
    if(key==='dismiss')s.visible=false
    s.open=key==='view';s.opening=false;s.index=s.open?2:s.dashboard?1:0
    api.draw(s.open?api.act('back'):s.dashboard?s.visible?api.act('view'):'[data-option="1"]':'[data-field=draft]')
    if(!s.open&&s.selection)api.get('[data-field=draft]')?.setSelectionRange(...s.selection)
  }
}
export const meetings={'event-details':details,'meeting-timer':timer,'meeting-alert':alertExample}
