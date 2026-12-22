import {symbols,icon as i} from './icons.js'
// Preserve the same weight and silhouette as the compact product assets.
export const localMarks={
  minus:['minus-bold','minus.svg'],
  timer:['timer-bold','timer.svg'],
  focusTimer:['target-bold','focus-timer.svg'],
  hourglass:['hourglass-medium-bold','meeting-time.svg']
}
const symbolName=role=>localMarks[role]?.[0]||symbols[role]
const mark=role=>localMarks[role]?
  `<span class="local-mark" aria-hidden="true" style="mask-image:url(./assets/${localMarks[role][1]})"></span>`:i(role,16)
const sets={
  'setup-window':['right','gear','edit','pin','close'],
  'file-transfer':['file','alert','busy','check'], 'file-preview':['file','more','left','right'],attachments:['file','x','plus','send'],
  questionnaire:['check','hand','alert'],'permission-review':['hand','file','alert','check'],'message-history':['arrowup','arrowdown','complete','right','file'],
  'widget-editing':['edit','plus','minus','pin','pinned','check'],'compact-utilities':['timer','focusTimer','pause','hand','check'],
  'event-details':['up','down','alert'],'meeting-timer':['calendar','hourglass','check','close'],'meeting-alert':['calendar','left','x'],
  'dashboard-setup':['calendar','grid','plus','search','check'],'app-configuration':['code','complete','alert','copy'],
  'display-placement':['open','pin','x'],'calendar-access':['calendar','shield','busy'],
  clock:['clock','play','pause','check','plus','minus'],'music-media':['music','play','pause','backward','forward'],
  calendar:['calendar','left','right','down'],
  'session-sidebar':['switcher','check','right','busy','moon'],
  'live-transcript':['arrowdown','code','copy','complete','alert','busy','right'],
  'detached-window':['switcher','pin','pinned','more','return','file','x'],
  'window-tabs':['pin','pinned','more','return','x'],
  button:['plus','right','send','x','hand','question','check'],question:['question','check','send'],
  'collapsed-notch':['busy','hand','question','check','failed'],
  shell:['busy','tasks'],dashboard:['down','pin','x','edit','gear'],glass:['left','more','window','pin','x','edit','gear','search'],
  agents:['right','message','hand','tasks'],sessions:['left','search','right','hand','moon'],status:['busy','hand','question','check','failed','moon'],
  tasks:['tasks','down','up'],'conversation-header':['left','switcher','more','window','pin','pinned','x'],
  composer:['plus','send'],'quick-reply':['left','expand','plus','send'],approval:['hand','right','alert','check'],
  settings:['switcher','gear','open'],sidebar:['switcher','gear','monitor'],dropdown:['open'],menu:['more']
}
export const symbolNames=id=>(sets[id]||[]).map(symbolName)
export function symbolsFor(id){
  const items=sets[id]
  if(!items)return ''
  return `<section><h2><a class="jump-title" href="#/foundations:symbols">Phosphor icons ${i('right',13)}</a></h2><div class="chips">${items.map(name=>`<button class="value-link" data-copy="${symbolName(name)}" aria-label="Copy Phosphor asset name ${symbolName(name)}">${mark(name)} <code>${symbolName(name)}</code></button>`).join('')}</div></section>`
}
export function symbolGuidance(){
  return `<section class="rule" id="symbols">
    <div class="rule-title"><h2>Phosphor icons</h2><h3>Choose the weight by role.</h3>
      <p>Use Regular for everyday controls, Bold for compact navigation and status marks, and Fill for solid states such as a pinned session or the approval hand.</p>
      <p>Keep the hit area intact when sizing a glyph. Name icon-only actions for VoiceOver. Select an icon to copy its Phosphor asset name.</p></div>
    <div class="symbols-reference">
      ${[['dashboard','Dashboard'],['sessions','Session picker'],['collapsed-notch','Agent states'],['approval','Permission'],['composer','Message field'],['quick-reply','Quick Reply'],['live-transcript','Live transcript'],['detached-window','Detached windows'],['attachments','Attachments'],['widget-editing','Widget editing'],['compact-utilities','Compact utilities'],['meeting-timer','Meeting timer'],['event-details','Events'],['music-media','Music & Media'],['calendar-access','Calendar access']].map(([id,title])=>`<div><h3>${title}</h3>${symbolsFor(id).replace(/<h2>.*?<\/h2>/,'')}</div>`).join('')}
    </div>
  </section>`
}
