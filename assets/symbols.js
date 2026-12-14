import {symbols,icon as i} from './icons.js'
const sets={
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
export const symbolNames=id=>(sets[id]||[]).map(key=>symbols[key])
export function symbolsFor(id){
  const items=sets[id]
  if(!items)return ''
  return `<section><h2><a class="jump-title" href="#/foundations:symbols">Phosphor icons ${i('right',13)}</a></h2><div class="chips">${items.map(name=>`<button class="value-link" data-copy="${symbols[name]}" aria-label="Copy Phosphor asset name ${symbols[name]}">${i(name,16)} <code>${symbols[name]}</code></button>`).join('')}</div></section>`
}
export function symbolGuidance(){
  return `<section class="rule" id="symbols">
    <div class="rule-title"><h2>Phosphor icons</h2><h3>Choose the weight by role.</h3>
      <p>Use Regular for everyday controls, Bold for compact navigation and status marks, and Fill for solid states such as a pinned session or the approval hand.</p>
      <p>Keep the hit area intact when sizing a glyph. Name icon-only actions for VoiceOver. Select an icon to copy its Phosphor asset name.</p></div>
    <div class="symbols-reference">
      ${[['dashboard','Dashboard'],['sessions','Session picker'],['collapsed-notch','Agent states'],['approval','Permission'],['composer','Message field'],['quick-reply','Quick Reply'],['live-transcript','Live transcript'],['detached-window','Detached windows']].map(([id,title])=>`<div><h3>${title}</h3>${symbolsFor(id).replace(/<h2>.*?<\/h2>/,'')}</div>`).join('')}
    </div>
  </section>`
}
