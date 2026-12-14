import {icon as i,escapeHTML as esc} from './icons.js'

const avatar = (name, size = 34) => `<span class="avatar" aria-hidden="true" style="--diameter:${size===34?'var(--at-portrait)':size+'px'}">${name[0]}</span>`
const busy = `<span class="busy" aria-hidden="true">${i('busy',14)}</span>`
const action = (name, label, key, extra='', size=15) =>
  `<button class="glass ${extra}" aria-label="${label}" title="${label}" data-act="${key}"${key==='pin'?` aria-pressed="${name==='pinned'}"`:''}>${i(name,name==='x'?12:size)}</button>`
const hand = (label='Review permission', key='hand') => action('hand', label, key, 'orange')
function topBar(s, permission=false) {
  return `<div class="cap-actions">${permission ? hand(s.scene==='irisfold'?'Reopen permission':'Fold permission','fold'):''}${action(s.pinned?'pinned':'pin',s.pinned?'Unpin':'Pin','pin','',13)}${action('x','Close','close','',16)}</div>`
}
function bubble(line,mine) {
  return `<div class="${mine?'sample-bubble':'entry'}"><span class="sr-only">${mine?'You':'Agent'} · </span>${esc(line)}</div>`
}
function composer(s, name='Robin', compact=false) {
  const model=s.showModel===false?'':s.model||((s.showModel??(name==='Robin'))?'Swift':'')
  return `<div class="message-field ${compact?'compact':''} ${s.focus?'sim-focus':''}">
    ${s.file?`<div class="file-chip">${i('file',13)}<span>${esc(s.file)}</span><button aria-label="Remove ${esc(s.file)}" data-act="remove-file">${i('x',12)}</button></div>`:''}
    <div class="input-row">
      <button data-act="plus" aria-label="Attachments" title="Attachments">${i('plus',14)}</button>
      ${s.multiline?`<textarea class="draft" maxlength="240" aria-label="Message ${name}" rows="1" placeholder="Message ${name}…">${esc(s.text)}</textarea>`:
        `<input class="draft" type="text" maxlength="120" aria-label="Message ${name}" autocomplete="off" placeholder="Message ${name}…" value="${esc(s.text)}">`}
      ${model?`<span class="model" role="note" aria-label="Model ${esc(model)}">${esc(model)}</span>`:''}
      <button aria-label="Send sample message" class="send" data-act="send" ${!s.text.trim()&&!s.file?'disabled':''}>${i('send',15)}</button>
    </div>

  </div>`
}

function sidebarButton(visible){
  const label=visible?'Hide sidebar':'Show sidebar'
  return `<button class="glass" data-act="toggle-sidebar" aria-label="${label}" title="${label}" aria-expanded="${visible}">${i('switcher',16)}</button>`
}
function sessionSidebar(items,current){
  return `<div class="session-list" role="group" aria-label="Sessions">
    <div class="session-count">Sessions <span>${items.length}</span></div>
    ${items.map(({id,title,state,draft})=>{
      const selected=current===id
      const [glyph,label]=({busy:['busy','Working'],moon:['moon','Idle'],hand:['hand','Approval'],denied:['message','Waiting']})[state]
      return `<button data-act="switch-${id}" aria-pressed="${selected}">
        <span>${esc(title)}</span>${i(selected?'check':'right',11)}
        <small><span class="${state}">${i(glyph,12)}${label}</span>${draft?'<span class="draft-indicator">·&nbsp; Draft</span>':''}</small>
      </button>`
    }).join('')}
  </div>`
}
export {avatar,busy,action,hand,topBar,bubble,composer,sidebarButton,sessionSidebar}

const stageName={hand:'Waiting for approval',busy:'Working',moon:'Idle',denied:'Waiting for your message'}
export {stageName}
export function pickerContent(s,agent,backLabel='Back to agents') {
  return `<div class="widget picker">
    <div class="picker-title">${action('left',backLabel,'back','',13)}<b>${agent.name}</b><span>${agent.sessions.length} sessions</span>${action('search','Find a session','find','',14)}</div>
    ${s.find?`<input class="session-search" type="search" autocomplete="off" aria-label="Find a session" placeholder="Find a session" value="${esc(s.query)}">`:''}
    <div class="session-rows">${agent.sessions.map(item=>{
      const state=item.state
      return `<button data-act="session-${item.id}" class="session-cell ${state==='busy'?'working':state}" title="${esc(item.title)} · ${stageName[state]}">
      ${state==='busy'?busy:i(state==='denied'?'message':state,14)}<span>${esc(item.title)}<small>${esc(item.action)}</small><span class="sr-only"> ${stageName[state]}</span></span>${i('right',12)}</button>`
    }).join('')}
      <span class="no-session" role="status" hidden>No matching sessions</span>
    </div></div>`
}
export function filterRows(root,query){
  const cells=[...root.querySelectorAll('.session-cell')]
  if(!cells.length)return
  for(const cell of cells)cell.hidden=!cell.textContent.toLowerCase().includes(query.trim().toLowerCase())
  root.querySelector('.no-session').hidden=cells.some(cell=>!cell.hidden)
}
