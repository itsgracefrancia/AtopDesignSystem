import {symbols,icon as i} from './icons.js'
const sets={
  shell:['busy','tasks'],dashboard:['down','pin','x','edit','gear'],glass:['left','more','window','pin','x','edit','gear','search'],
  agents:['right','message','hand','tasks'],sessions:['left','search','right','hand','moon'],status:['busy','hand','moon'],
  tasks:['tasks','down','up'],'conversation-header':['left','more','window','pin','x'],
  composer:['plus','send'],'quick-reply':['left','right','plus','send'],approval:['hand','right','alert','check'],
  settings:['switcher','gear','open'],sidebar:['switcher','gear','monitor'],dropdown:['open'],menu:['more']
}
export const symbolNames=id=>(sets[id]||[]).map(key=>symbols[key])
export function symbolsFor(id){
  const items=sets[id]
  if(!items)return ''
  return `<section><h2><a class="jump-title" href="#/foundations:symbols">SF Symbols ${i('right',13)}</a></h2><div class="chips">${items.map(name=>`<button class="value-link" data-copy="${symbols[name]}" aria-label="Copy symbol name ${symbols[name]}"><code>${symbols[name]}</code></button>`).join('')}</div></section>`
}
export function symbolGuidance(){
  return `<section class="rule" id="symbols">
    <div class="rule-title"><h2>SF Symbols</h2><h3>Match the SF Pro weight.</h3>
      <p>Use the named system symbols for macOS. Match their scale to adjacent SF Pro text. Center the optical shape inside the button and name the action for VoiceOver.</p>
      <p>Interactive web controls use outline equivalents. Select a symbol name to copy the macOS identifier.</p></div>
    <div class="symbols-reference">
      ${[['dashboard','Dashboard'],['sessions','Session picker'],['approval','Permission'],['composer','Message field']].map(([id,title])=>`<div><h3>${title}</h3>${symbolsFor(id).replace(/<h2>.*?<\/h2>/,'')}</div>`).join('')}
    </div>
  </section>`
}

const scenes={
  preview:['The centered preview with a clear camera region and a reported task count.',206],
  dashboard:['Robin, Iris and Maya in the Essentials dashboard, with role-specific controls.',458],
  sessions:['Iris’s three sessions with an independent Search control and a chevron inside each cell.',458],
  permission:['The permission question sits between Iris’s transcript and the neutral message field.',691],
  reply:['Robin’s compact reply editor inside the dashboard, with a read-only model.',458],
  settings:['The General pane with grouped rows and fifteen destinations in the native sidebar.',623]
}
const inContext={
  shell:'preview',agents:'dashboard',dashboard:'dashboard',glass:'dashboard',status:'dashboard',sessions:'sessions',
  tasks:'preview',approval:'permission',composer:'permission','conversation-header':'permission','quick-reply':'reply',
  settings:'settings',sidebar:'settings','form-row':'settings',dropdown:'settings',slider:'settings',switch:'settings'
}
export function macFigure(id){
  const name=inContext[id]
  if(!name)return ''
  const [alt,height]=scenes[name]
  return `<figure class="mac-ref"><img loading="lazy" decoding="async" width="880" height="${height}" src="./assets/mac/${name}-mac.png" alt="${alt}">
    <figcaption>Atop mockup · SF Pro and SF Symbols · 2×</figcaption></figure>`
}
