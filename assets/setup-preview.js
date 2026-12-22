import {icon as i} from './icons.js'
import {pill,tag,traffic,pick,glyph,close,disabled} from './example-kit.js'
import {musicTile} from './media.js'
import {calendarTile,widgetSample} from './utilities.js'

const identity='<img src="./assets/atop.png" width="20" height="20" alt="">Atop'
const presets=[
  ['Essentials','AI Agents, Calendar and Music',['agents','calendar','music']],
  ['Productivity','AI Agents, Calendar, Clock and System Monitor',['agents','calendar','clock','system']],
  ['Everything','All five built-in widgets',['agents','calendar','clock','system','music']],
  ['Minimal','AI Agents only',['agents']],
  ['Build Your Own','Start with an empty page',[]]
]
export const titles={clock:'Clock',calendar:'Calendar',agents:'AI Agents',music:'Music & Media',system:'System Monitor'}
const descriptions={clock:'Time and timers',calendar:'Today’s agenda',agents:'Sessions and requests',music:'Playback controls',system:'CPU, memory and GPU'}
const blankAgents=()=>`<div class="at-tile empty-agents"><b>AI Agents</b>
  <div><img src="./assets/twig.png" alt="" width="64" height="55"><b>No connected agents</b>
  <small>Reopen the apps you configured to connect them to Atop.</small>${pill('connect','Connections')}</div></div>`
export const readings=()=>`<div class="at-tile system-readings"><b>System</b>${['CPU','RAM','GPU'].map((name,k)=>{
  const value=[24,73,57][k]
  return `<div>${name}<span><span style="width:${value}%"></span></span>${value}%</div>`
}).join('')}</div>`
export const accessTile=access=>access==='allowed'?calendarTile({index:1,offset:0}):
  `<div class="at-tile wide access-tile"><b>${i('calendar',16)}Calendar</b>
    <div>${i(access==='off'?'shield':'busy',20)}<small>${access==='off'?'Access is off':'Waiting for Calendar access…'}</small></div></div>`
export const miniContent=(id,access='allowed')=>({
  agents:blankAgents,calendar:()=>accessTile(access),music:()=>musicTile({track:1,at:3})
})[id]?.()|| (id==='clock'?widgetSample('clock'):readings())
const showList=s=>s.preset===4?s.custom:presets[s.preset][2]
function previewTiles(s){
  const keys=showList(s)
  return keys.length?`<div class="mini-grid">${keys.map(id=>`<div class="mini-${id} ${s.edit&&id===keys.at(-1)?'added':''}">
     ${miniContent(id,s.access)}${s.edit?'<span class="mini-remove"><img src="./assets/minus.svg" width="10" height="10" alt=""></span>':''}</div>`).join('')}</div>`:
    `<div class="at-tile mini-empty">${i('grid',24)}<span>Your dashboard is ready for widgets.</span>${pill('add','Add Widgets')}</div>`
}
function miniDashboard(s){
  const isIsland=s.external==='Floating Island'&&s.show==='Independent'
  const visible=s.show==='Independent'?s.external!=='Off':s.built!=='Off'
  if(!visible)return ''
  const width=s.preset===4&&s.custom.length?Math.min(644,Math.max(316,s.custom.reduce((w,k)=>w+(k==='clock'||k==='system'?164:328),0)-12)):s.preset===3?316:644
  return `<div class="setup-mini ${s.glass?'translucent':''} ${isIsland?'island':''} ${s.collapsed?'minimized':''}" aria-hidden="true" inert style="--mini-width:${width}px">
    <div class="mini-cap"><span>${i('pin',13)}</span><span>${i('x',12)}</span></div>
    <div class="mini-title">${s.preset===4?'Custom':presets[s.preset][0]} ${i('down',15)}
      ${s.edit?'':`<span>${i('edit',18)}</span><span>${i('gear',18)}</span>`}</div>
    ${previewTiles(s)}</div>`
}
export function recovery(){return `<div class="access-recovery"><span>Calendar access is off</span>
  ${pill('restore','Open System Settings')}</div>`}
export function setupPreview(s){
  const isDisplay=s.display
  const hasCalendar=showList(s).includes('calendar')
  const name=s.apps?'Sample dashboard':isDisplay?s.show==='Independent'?'External Display preview':'Built-in Display preview':'Dashboard preview'
  const off=isDisplay&&(s.show==='Independent'?s.external:s.built)==='Off'
  const state=off?'Off':s.edit?`${showList(s).length} widget${showList(s).length===1?'':'s'}`:null
  const action=s.preset===4?pill('edit',s.custom.length?'Edit Layout':'Add Widgets','tertiary'):
    pill('toggle',s.collapsed?'Expand':'Collapse','tertiary')
  const blocked=hasCalendar&&s.access==='off'
  return `<div class="setup-preview-area ${s.compact?'narrow':''}">
    <div class="setup-preview" role="img" aria-label="${name}. ${off?'Off':s.collapsed?'Collapsed':showList(s).map(k=>titles[k]).join(', ')||'Empty custom layout'}.">
      ${miniDashboard(s)}</div>
    <div class="preview-actions ${blocked?'has-recovery':''}">
      ${blocked?recovery():`<span>${hasCalendar&&s.access==='checking'?'Checking Calendar access…':name}</span>`}
      ${state||action}
    </div></div>`
}
const intro=(name,help)=>`<div class="step-intro"><b>${name}</b><p>${help}</p></div>`
function preset(s,n){
  const [title,copy]=presets[n],custom=n===4&&s.custom.length
  return `<label class="sample-item"><input type="radio" name="layout" data-field="preset" value="${n}" ${n===s.preset?'checked':''}>
    <span><b>${title}</b>${n===0?' <small>Recommended</small>':''}<small>${custom?s.custom.map(id=>titles[id]).join(' and '):copy}</small></span></label>`
}
export function layoutChooser(s){
  return `<form class="preset-options">${presets.map((_,n)=>preset(s,n)).join('')}</form>`
}
function layout(s){
  return intro('Your dashboard','Pick a starting layout. You can add, move or remove widgets at any time.')+layoutChooser(s)+
    `<div class="step-help">${s.preset===4?i(s.custom.length?'check':'grid',15)+(s.custom.length?'Your custom layout is ready.':'You can add widgets now or start with an empty dashboard.'):
      showList(s).includes('calendar')?i('calendar',14)+(s.access==='allowed'?'Calendar access enabled.':'You can continue without Calendar access.'):''}</div>`
}
function preferences(s){
  return intro('Preferences','Choose how Atop starts and stays up to date.')+`<div class="setup-group">
    <label class="sample-picker">Launch at login<input class="n-toggle" type="checkbox" role="switch" data-field="login" ${s.login?'checked':''}></label>
    ${pick('Updates','updates',s.updates,['Fully Automatic','Notify Me'])}
    <p>${s.updates==='Fully Automatic'?'Atop downloads verified updates in the background and installs them next time it opens.':'Atop lets you know when an update is available.'}</p>
    </div><div class="setup-group">
    <label class="sample-picker">Sync with iCloud<input type="checkbox" role="switch" class="n-toggle" disabled></label>
    <p>${s.compact?'Sync is unavailable. Settings stay on this Mac.':'iCloud sync is unavailable in this build. Your settings stay on this Mac.'}</p></div>`
}
const material=(label,glass,selected)=>`<label>
   <span class="setup-preview"><span class="material-notch ${glass?'translucent':''}"><img src="./assets/twig.png" alt="" width="32" height="27">
     <span>Iris<small>Working</small></span></span></span>
   <span><input type="radio" name="material" data-field="glass" value="${glass}" ${selected?'checked':''}>${label}</span></label>`
export function displayOptions(s){
  const independent=s.show==='Independent'
  return `<div class="setup-group display-options">
    ${pick('Show on','show',s.show,['Main display','Follow pointer','Mirror','Independent'])}
    ${pick('Built-in Display','built',s.built,['Built-in Notch','Off'])}
    ${pick('External Display','external',s.external,['Notch','Floating Island','Off'],!independent)}</div>`
}
function appearance(s){
  return intro('Appearance','Choose how Atop looks and where it appears on your Mac.')+
    `<div class="materials">${material('Seamless Black',false,!s.glass)+material('Liquid Glass',true,s.glass)}</div>`+
    displayOptions(s)+'<p>You can change these choices in Appearance settings.</p>'
}
function gallery(s){
  return `<div class="setup-gallery"><b>Add widgets</b>
    <label>${i('search',15)}<input type="search" data-field="query" aria-label="Search widgets" placeholder="Search widgets"></label>
    ${Object.keys(titles).map(k=>`<div class="gallery-option" data-match="${(titles[k]+' '+descriptions[k]).toLowerCase()}">
      <div class="widget-mini" aria-hidden="true" inert><span>${miniContent(k)}</span></div>
      ${tag('select-'+k,`<span><b>${titles[k]}</b><small>${descriptions[k]}</small></span>${i(s.custom.includes(k)?'check':'plus',14)}`,
        `aria-pressed="${s.custom.includes(k)}"`)}</div>`).join('')}
    <small class="no-widget" hidden>No matching widgets</small></div>`
}

const appNames=['Codex','Claude Code','Hermes']
export function hostChoices(s){
  return `<div class="app-choices">${appNames.map((name,n)=>`<label class="sample-item">
    <input type="checkbox" data-field="app-${n}" ${s.hosts[n]?'checked':''}>${name}</label>`).join('')}</div>`
}
function agentApps(s){
  return intro('Agent apps','Choose which apps can send activity to Atop. You’ll review access when each app connects.')+hostChoices(s)+
    `<div class="file-consent"><details ${s.files?'open':''}><summary>${i('right',12)}Configuration files</summary>
      <p>${s.hosts.some(Boolean)?'Selected apps use separate configuration files. Existing entries are checked before anything changes.':'Choose an app to include its configuration file.'}</p></details>
    <p>Atop updates only the files for selected apps. Reopen those apps to connect.</p>
    <div>${pill('check','Check Again','tertiary')+pill('manual','Manual Setup…','quaternary')}</div></div>`
}
export const titleBar=step=>`<div class="setup-top">${traffic}<b>${identity}</b><small>${step} of 5
    <span>${Array.from({length:5},(_,k)=>`<span class="${step===k+1?'active':''}"></span>`).join('')}</span></small></div>`
function welcome(){
  return `<div class="setup-welcome">
    <img src="./assets/twig.png" width="176" height="151" alt="">
    <b>Welcome to Atop</b>
    <p>Follow your agents, answer requests and keep your widgets close, right at the top of your Mac.</p>
    ${pill('continue','Get Started','primary')}</div>`
}
export function setupWindow(s){
  const step=s.welcome?1:s.display?2:s.apps?3:s.pref?5:4
  const body=s.display?appearance(s):s.apps?agentApps(s):s.pref?preferences(s):s.edit?gallery(s):layout(s)
  const title=s.edit?'Done':s.pref?'Open Dashboard':s.apps?'Configure Selected':'Continue'
  const buttons=(s.apps?pill('later','Set Up Later'):'')+pill('continue',title,'primary',disabled(s.apps&&!s.hosts.some(Boolean)))
  return `<div class="setup-screen native ${s.compact?'compact-setup':''}">
    ${titleBar(step)}
    ${step===1?welcome():`<div class="setup-body"><div class="setup-column">${body}</div>${setupPreview(s)}</div>
    <div class="setup-foot">${pill('back',s.edit?'Cancel':'Back')}<div>${buttons}</div></div>`}
    </div>`
}
export function revealDashboard(s){
  const island=s.show==='Independent'&&s.external==='Floating Island'
  const title=s.preset===4?'Custom':presets[s.preset][0]
  const single=s.preset===3||s.preset===4&&s.custom.length===1&&s.custom[0]!=='system'
  return `<div class="surface first-reveal ${island?'floating-reveal':''} ${single?'single-reveal':''} ${s.glass?'glass-reveal':''}">
    <div class="cap-actions">${glyph('pin',s.pinned?'Unpin':'Pin',s.pinned?'pinned':'pin',13,'glass')+close('Return to Preferences')}</div>
    <div class="dash-title"><span class="profile">${title} ${i('down',14)}</span>
      ${glyph('editor','Edit dashboard','edit',17,'glass')+glyph('settings','Settings','gear',17,'glass')}</div>
    ${previewTiles(s)}</div>`
}
export const setupState=()=>({preset:0,custom:[],hosts:[false,false,false],access:'allowed',login:true,updates:'Fully Automatic',show:'Main display',built:'Built-in Notch',external:'Notch'})
