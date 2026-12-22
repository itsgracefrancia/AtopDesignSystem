import {icon as i,escapeHTML as esc} from './icons.js'
import {tag,glyph,pill,time,specimen,disabled,close} from './example-kit.js'
import {cover,signal} from './media.js'

const digits=value=>String(value).padStart(2,'0')
const countdown=value=>time(value).padStart(5,'0')
const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const tools=['Timer','Alarm','Stopwatch','Pomodoro']
const make=index=>({index,remaining:[null,297,297,282,0,null][index],period:300,paused:index===2,
  alarm:index===3?'8:30 AM':'',repeat:new Set(index===3?['Mon','Wed']:[]),tool:index===5?0:null,
  min:5,sec:0,hour:8,minute:30,ampm:'AM',work:25,rest:5,watch:0,laps:[],label:''})
const finished=()=>`<span class="finish">${i('check',12)}</span>`
const toggle=s=>glyph('toggle',s.paused?'Resume timer':'Pause timer',s.paused?'play':'pause',14,'timer-action')
export function clockTile(s){
  const active=s.remaining!=null,done=s.remaining===0
  const title=done?finished()+' Finished':active?s.focus?'Focus · '+s.phase:'Timer':s.alarm?'Alarm':'Clock'
  const value=active?countdown(s.remaining):s.alarm||'9:41 AM'
  return `<div class="at-tile clock-tile">
    <div class="time-head"><b>${title}</b>${done?'':glyph('new','Add a timer or alarm','plus',14)}</div>
    <div class="time-value ${active?'running':''}">${value}</div>
    <div class="time-controls">${done?pill('start','Restart '+durationName(s.period),'tertiary'):
      active?toggle(s)+pill('manage',s.alarm?'2 items':'1 timer','tertiary'):
      s.alarm?pill('manage','1 alarm','tertiary'):pill('start','Start 5 min','tertiary')}</div>
  </div>`
}
function durationName(n){
  return n%60?countdown(n):Math.floor(n/60)+' min'
}
function duration(s,key,unit){
  return `<div class="duration-step">${tag('less-'+key,'<img src="./assets/minus.svg" alt="" width="10" height="10">',`aria-label="Decrease ${key}" ${disabled(!s[key])}`)}
  <span><b>${s[key]}</b> ${unit}</span>${glyph('more-'+key,'Increase '+key,'plus',13)}</div>`
}
const label=s=>`<input class="timer-label sample-input" data-field="label" aria-label="Label" placeholder="Label (optional)" maxlength="28" value="${esc(s.label)}">`
const alarmEditor=s=>`<div class="alarm-when">Time
  <input type="number" min="1" max="12" data-field="hour" aria-label="Hour" value="${s.hour}"> :
  <input type="number" min="0" max="59" data-field="minute" aria-label="Minute" value="${digits(s.minute)}">
  <div class="time-select">${['AM','PM'].map(x=>tag(x,x,'aria-pressed="'+(x===s.ampm)+'"')).join('')}</div>
  </div><div class="repeat-heading">Repeat <span>${s.repeat.size?days.filter(d=>s.repeat.has(d)).join(', '):'Once'}</span></div>
  <div class="repeat-days">${days.map(d=>tag(d,d,'aria-pressed="'+s.repeat.has(d)+'"')).join('')}</div>`
const watchTime=n=>countdown(Math.floor(n/10))+'.'+n%10
function clockTools(s){
  const clock=`<div class="time-edit">${duration(s,'min','min')}${duration(s,'sec','sec')}</div>
    <div class="presets">${[5,10,15,30,60].map(n=>pill('preset-'+n,n+' min',s.min===n&&!s.sec?'primary':'tertiary')).join('')}</div>`
  const pomodoro=`<div class="time-edit"><span>Work</span>${duration(s,'work','min')}</div>
    <div class="time-edit"><span>Break</span>${duration(s,'rest','min')}</div>`
  const stopwatch=`<div class="stopwatch">${watchTime(s.watch)}</div><div class="watch-buttons">
    ${pill('reset-watch','Reset','secondary',disabled(s.watching||!s.watch))}
    ${pill('watch',s.watching?'Pause':'Start','primary')}
    ${pill('lap','Lap','secondary',disabled(!s.watching))}
    </div>${s.laps.map((v,k)=>`<div class="repeat-heading">Lap ${k+1}<span>${watchTime(v)}</span></div>`).join('')}`
  return `<section class="clock-tools">
    <div class="time-select">${tools.map((t,k)=>tag('tool-'+k,t,'aria-pressed="'+(k===s.tool)+'"')).join('')}</div>
    ${[clock,alarmEditor(s),stopwatch,pomodoro][s.tool]}
    ${s.tool===2?'':label(s)+`<div class="clock-foot">${pill('close','Cancel')}${pill('save',s.tool===1?'Set Alarm':'Start '+tools[s.tool],'primary')}</div>`}</section>`
}
function activeList(s){
  const row=(value,caption,key,on)=>`<div class="time-row"><div><b class="${on?'time-value':''}">${value}</b><small>${esc(caption)}</small></div>
    ${on?toggle(s):''}${glyph('remove-'+key,'Remove '+key,'x',14)}</div>`
  return `<section class="clock-tools"><div class="time-head"><b>Clock</b>${glyph('new','Add a timer or alarm','plus',16,'glass')}</div>
      ${s.remaining!=null?row(countdown(s.remaining),s.timerLabel||'Timer','timer',true):''}
      ${s.alarm?row(s.alarm,(s.alarmLabel||'Alarm')+' · '+(days.filter(d=>s.repeat.has(d)).join(', ')||'Once'),'alarm',false):''}</section>`
}
export const clock={
  make,labels:['Clock','Running','Paused','Two items','Finished','Tools'],
  hint:s=>s.tool!=null?'Choose a Clock tool. These controls never schedule a real alarm.':'Start a timer, pause it, or add an alarm. The oldest active timer stays visible.',
  part:()=>specimen(152,clockTile(make(1)),'bare'),
  render:s=>s.tool!=null||s.manage?specimen(464,`<div class="surface clock-panel"><div>${close('Return to Clock widget')}</div>
    ${s.manage?activeList(s):clockTools(s)}</div>`,'attached-preview'):specimen(188,clockTile(s),'tile-stage'),
  input(s,key,input){s[key]=key==='label'?input.value:input.valueAsNumber},
  key(s,e,{press}){if(e.key==='Escape')press('close')},
  click(s,key,{draw,act,say}){
    let target=act(key)
    if(key==='start'){s.remaining=s.period;s.paused=false;s.index=s.alarm?3:1;target=act('toggle')}
    else if(key==='new'){s.manage=false;s.tool=s.remaining!=null?1:0;s.index=5;target=act('tool-'+s.tool)}
    else if(key==='toggle'){s.paused=!s.paused;s.index=s.paused?2:s.alarm?3:1}
    else if(key==='manage'){s.manage=true;target=act('close')}
    else if(key.startsWith('tool-')){s.tool=Number(key.slice(5));s.watching=false}
    else if(key.startsWith('preset-')){s.min=Number(key.slice(7));s.sec=0}
    else if(key.startsWith('less-')||key.startsWith('more-')){
      const field=key.slice(5);s[field]=Math.min(field==='sec'?59:99,Math.max(0,s[field]+(key.startsWith('less')?-1:1)))
      if(!s[field])target=act('more-'+field)
    }else if(days.includes(key)){if(s.repeat.has(key))s.repeat.delete(key);else s.repeat.add(key)}
    else if(key==='AM'||key==='PM')s.ampm=key
    else if(key==='watch')s.watching=!s.watching
    else if(key==='reset-watch'){s.watch=0;s.laps=[];target=act('watch')}
    else if(key==='lap')s.laps.push(s.watch)
    else if(key.startsWith('remove-')){
      if(key==='remove-timer')s.remaining=null
      else s.alarm=''
      if(!s.alarm&&s.remaining==null){s.manage=false;s.index=0;target=act('start')}
      else target=act('close')
    }else if(key==='save'||key==='close'){
      if(key==='save'&&s.tool===1){
        if(!Number.isInteger(s.hour)||s.hour<1||s.hour>12||!Number.isInteger(s.minute)||s.minute<0||s.minute>59)return say('Use hours 1 to 12 and minutes 0 to 59.')
        s.alarm=s.hour+':'+digits(s.minute)+' '+s.ampm;s.alarmLabel=s.label
      }else if(key==='save'){
        s.focus=s.tool===3
        if(s.focus&&!(s.work&&s.rest)||!s.focus&&!(s.min||s.sec))return say('Set a duration above zero.')
        s.phase='Work';s.period=s.focus?s.work*60:s.min*60+s.sec;s.remaining=s.period;s.paused=false;s.timerLabel=s.label
      }
      s.tool=null;s.manage=false;s.watching=false;s.label=''
      s.index=s.remaining==null?0:s.remaining===0?4:s.paused?2:s.alarm?3:1
      target=act(s.remaining||s.alarm?'manage':'start')
    }
    draw(target)
  },
  bind(s,{get,draw}){
    const watch=s.watching&&s.tool===2
    if(!watch&&(!s.remaining||s.paused||s.tool!=null))return
    const base=watch?s.watch:s.remaining,start=Date.now()
    const interval=setInterval(()=>{
      const elapsed=Date.now()-start
      if(watch){s.watch=base+Math.floor(elapsed/100);get('.stopwatch').textContent=watchTime(s.watch);return}
      s.remaining=Math.max(0,base-Math.floor(elapsed/1000))
      if(!s.remaining){
        if(s.focus&&s.phase==='Work'){s.phase='Break';s.remaining=s.rest*60;draw();return}
        s.manage=false;s.index=4;draw(null,'Timer finished. Restart when ready.');return
      }
      const node=get('.time-value')
      if(node)node.textContent=countdown(s.remaining)
    },watch?100:250)
    return ()=>clearInterval(interval)
  }
}

function strip(s){
  const {index}=s,done=index===6,pair=index===4,alert=index===5
  const mark=done?finished():index===1?i('pause',18):index===3?'<img src="./assets/focus-timer.svg" alt="">':'<img src="./assets/timer.svg" alt="">'
  const value=['04:57','04:57','04:42','24:55','04:57','04:57','00:00'][index]
  const label=['Running timer','Paused timer','2 timers','Focus timer','Running timer','Running timer','Finished timer'][index]+', '+value
  const music=tag('music',cover({track:1},'compact')+signal({track:1},'compact'),'aria-label="Open Still Water"')
  const timer=`<span class="time-inline">${mark}</span> ${value}`
  const hand=tag('permission',`<span>S</span> <span>I</span> +1 <span>${i('hand',12)}</span><b class="sr-only"> · Three agents need approval</b>`,'class="approval-badge"')
  const opening=alert?`<div class="compact-pair">${music}${tag('clock',timer,'aria-label="'+label+'"')}</div>`:pair?music:
    tag('clock',mark+(index===2?' 2':''),'class="time-inline" aria-label="'+label+'"')
  return `<div class="surface compact-surface clock-cap" style="width:${(alert?461:pair?351:307)-14}px">
    ${opening}<span class="camera"></span>${alert?hand:tag('clock',pair?timer:value,'aria-label="Show Clock, '+value+'"')}</div>`
}
export const compact={
  labels:['Running','Paused','Two','Focus','Music','Approval','Finished'],
  make:index=>({index}),part:()=>specimen(447,strip({index:5}),'bare'),
  render:s=>specimen([4,5].includes(s.index)?(s.index===4?351:461):307,strip(s),'attached-preview'),
  hint:()=> 'Choose a status to compare the space on each side of the camera. Select an item to open its entry.',
  click(s,key){location.hash='#/'+({clock:'widgets/clock',music:'widgets/music-media',permission:'components/approval'})[key]}
}
