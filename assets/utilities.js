import {icon as i} from './icons.js'
import {tag,pill,glyph,specimen} from './example-kit.js'
import {music,musicTile} from './media.js'
import {clock,compact,clockTile} from './clock.js'
import {eventCard,handoff,source} from './meetings.js'

const dayEvents={
  14:[['Weekly sync','9:30 – 10:00 AM','Team'],['Focus time','10:30 – 11:30 AM','Studio'],['Lunch with Sam','12:30 – 1:30 PM','Personal'],['Roadmap review','3:00 – 3:30 PM','Studio']],
  15:[['Design review','10:00 – 10:45 AM','Studio','Cedar Room','Maya Chen, Theo Park','Review the latest layouts and choose a launch date.'],['Planning','11:00 – 11:30 AM','Team'],['Coffee with Jo','1:00 – 1:30 PM','Personal'],['Prototype testing','2:30 – 3:30 PM','Studio'],['Team check-in','4:00 – 4:30 PM','Team']]
}
const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const months=['January','February','March','April','May','June','July','August','September','October','November','December']
const today=new Date(2026,11,14)
const date=offset=>new Date(2026,11,14+offset)
function eventsFor(d){
  if(d.getFullYear()!==2026||d.getMonth()!==11)return []
  const k=d.getDate()
  if(dayEvents[k])return dayEvents[k]
  const marks={2:[1],3:[0],4:[1,2],5:[1],7:[0,1],8:[0],9:[1,2],10:[1],11:[0,1],12:[2],17:[1],18:[2],19:[0,1],20:[2],21:[2],22:[1],23:[0],25:[2]}
  return (marks[k]||[]).map(n=>dayEvents[14][n])
}
const monthName=d=>months[d.getMonth()]+' '+d.getFullYear()
const dateName=d=>(+d===+today?'Today':days[d.getDay()])+', '+months[d.getMonth()].slice(0,3)+' '+d.getDate()
const offsetOf=d=>Math.round((d-today)/86400000)
const month=s=>{
  const d=date(s.offset),m=d.getMonth(),year=d.getFullYear(),first=new Date(year,m,1).getDay()
  const cells=Array.from({length:42},(_,n)=>{
    const day=new Date(year,m,1+n-first),selected=+day===+d
    const events=eventsFor(day)
    const dots=[...new Set(events.map(ev=>ev[2]))].map(name=>`<span data-source="${source(name)}"></span>`).join('')
    const pos=offsetOf(day),label=day.getDate()+', '+dateName(day)+', '+day.getFullYear()+', '+events.length+' events'
    return tag('day-'+pos,`<b>${day.getDate()}</b><span>${dots}</span>`,
      `aria-label="${label}" aria-pressed="${selected}" data-today="${!pos}" data-adjacent="${day.getMonth()!==m}" tabindex="${selected?0:-1}"`)
  })
  return `<div class="month-grid">
   <div class="month-title"><b>${monthName(d)}</b>${glyph('previous','Previous month','left',11,'glass')+glyph('next','Next month','right',11,'glass')}</div>
   <div class="date-cells" role="group" aria-label="Choose a day with the arrow keys">
    ${days.map(day=>`<span>${day.slice(0,3)}</span>`).join('')}${cells.join('')}</div></div>`
}
const allDay=s=>tag('all',i(s.all?'down':'right',10)+' All day <span>1</span>',`class="all-day" aria-expanded="${!!s.all}"`)
const smallNext=()=>`<div class="at-tile small-calendar"><small>${i('calendar',15)} Up next</small>
  <b>10:30 AM</b><span>Focus time</span><small data-source="studio">Studio · 1 hr</small></div>`
function eventRow(item,n,short,now){
  const [name,range,calendar]=item
  const start=range.includes(' – ')?range.split(' – ')[0]+' '+range.slice(-2):range
  const content=`<span class="source-line"></span><span><b>${name}</b>${short?'':`<small>${range}</small>`}</span>
    ${short?`<small>${start}</small>`:''}${now?'<span class="now">Now</span>':''}${short?'':i('right',12)}`
  return tag('event-'+n,content,`class="agenda-row" data-source="${source(calendar)}" aria-description="${calendar}${short?', '+range:''}"`)
}
function agenda(s,short){
  const day=date(s.offset),events=eventsFor(day),current=!s.offset
  if(s.event!=null){
    const item=s.event<0?['Studio day','All day','Studio']:events[s.event]
    return `<div class="agenda-pane detail-day"><div class="agenda-title">${glyph('back','Back to agenda','left',12,'glass')}${dateName(day)}</div>
      ${eventCard({...s,open:true},{item,toggle:false,call:item[0]==='Design review'})}</div>`
  }
  return `<div class="agenda-pane"><div class="agenda-title"><b>${dateName(day)}</b>${short&&current?allDay(s):''}</div>
    ${!short&&current?allDay(s):''}
    ${events.length?`<div class="agenda-scroll">
      ${s.all&&current?eventRow(['Studio day','All day','Studio'],-1,short,false):''}
      ${events.map((t,k)=>eventRow(t,k,short,current&&k===0)).join('')}</div>`:
      `<div class="calendar-free">${i('calendar',26)}No events</div>`}</div>`
}
export function calendarTile(s){
  if(s.index===0)return smallNext()
  if(s.index===1&&s.event==null)return `<div class="at-tile wide calendar-medium">${agenda(s,true)}</div>`
  return `<div class="at-tile calendar-large">${month(s)}<span class="month-rule"></span>${agenda(s,false)}</div>`
}
const calendar={
  labels:['Small','Medium','Large','Details','Empty'],
  make:index=>({index,offset:index===3?1:index===4?2:0,event:index===3?0:null,provider:0}),
  hint:s=>s.index===0?'Small shows the next timed event.':s.index===1?'Expand All day or select an event.':'Select a date or use the arrow keys. Back returns to the selected event.',
  part(){return specimen(316,calendarTile(this.make(1)),'bare')},
  render:s=>specimen([188,352,680,680,680][s.index],calendarTile(s),'tile-stage'),
  key(s,e,api){
    if(e.key==='Escape'&&s.event!=null){e.preventDefault();api.press('back');return}
    const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key]
    if(!dir||!e.target.closest('.date-cells'))return
    e.preventDefault();this.click(s,'day-'+(s.offset+dir),api)
  },
  click(s,key,api){
    const {act,focus,draw,get}=api
    if(key==='join')return handoff(s,api)
    const y=get('.agenda-scroll')?.scrollTop||0
    s.opening=false
    if(key==='all'){s.all=!s.all;draw(act('all'));get('.agenda-scroll').scrollTop=y;return}
    if(key.startsWith('event-')){
      s.restore=y;s.from=s.index;s.event=Number(key.slice(6));s.index=3
      draw(act('back'));return
    }
    if(key==='back'){
      const previous=s.event
      s.index=s.from??2;s.event=null;draw()
      get('.agenda-scroll').scrollTop=s.restore||0;focus(act('event-'+previous));return
    }
    if(key.startsWith('day-'))s.offset=Number(key.slice(4))
    else if(key==='previous'||key==='next'){
      const d=date(s.offset)
      s.offset=offsetOf(new Date(d.getFullYear(),d.getMonth()+(key==='next'?1:-1),1))
    }
    s.event=null;s.index=eventsFor(date(s.offset)).length?2:4
    draw(act(key.startsWith('day-')?'day-'+s.offset:key),dateName(date(s.offset)))
  }
}
export const utilities={'music-media':music,clock,calendar,'compact-utilities':compact}
export function widgetSample(id,state=0){
  if(id==='clock')return clockTile(clock.make([0,1,2,3,4][state]))
  if(id==='music-media')return musicTile(music.make([0,3,4][state]))
  return calendarTile({...calendar.make(1),all:state===1})
}
