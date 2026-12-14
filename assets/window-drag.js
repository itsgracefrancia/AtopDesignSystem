import {icon as i} from './icons.js'

// The sample uses the conversation title bar and tabs as the only drag handles.
// The state picker outside the example offers the same comparison without a drag.
export function installDrag(root,arrange,say,hint){
  let drag=null,suppressUntil=0
  const point=(event,rect)=>event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom
  function start(event){
    const handle=event.target.closest('[data-drag]')
    if(!handle||!event.isPrimary||event.button!==0||drag)return
    const fromTab=handle.dataset.drag==='tab'
    if(!fromTab&&event.target.closest('button,.conversation-menu'))return
    const source=handle.closest('.window-frame')
    const other=root.querySelector('.window-frame:not([data-session="'+source.dataset.session+'"])')
    drag={handle,source,other,fromTab,key:fromTab?handle.dataset.act.slice(4):source.dataset.session,
      pointer:event.pointerId,x:event.clientX,y:event.clientY}
    handle.setPointerCapture(event.pointerId)
  }
  function move(event){
    if(!drag||drag.pointer!==event.pointerId)return
    const {handle,source,other,fromTab,key,x,y}=drag
    if(!drag.started&&Math.hypot(event.clientX-x,event.clientY-y)<6)return
    event.preventDefault()
    if(!drag.started){
      drag.started=true
      const ghost=document.createElement('div')
      ghost.className='drag-chip'
      ghost.setAttribute('aria-hidden','true')
      ghost.textContent=fromTab?handle.textContent:source.querySelector('.identity small').textContent
      if(other){
        const slot=document.createElement('div')
        slot.className='drop-row'
        slot.setAttribute('aria-hidden','true')
        const current=document.createElement('span')
        current.textContent=other.querySelector('.identity small').textContent
        const incoming=document.createElement('span')
        incoming.innerHTML=i('plus',13)
        incoming.append(ghost.textContent)
        slot.append(current,incoming)
        other.firstElementChild.after(slot)
        drag.slot=slot
      }
      root.appendChild(ghost)
      drag.ghost=ghost
      source.classList.add('dragging')
    }
    const frame=root.getBoundingClientRect()
    drag.ghost.style.left=Math.max(0,Math.min(event.clientX-frame.left+8,frame.width-136))+'px'
    drag.ghost.style.top=Math.max(0,Math.min(event.clientY-frame.top+8,frame.height-38))+'px'
    if(fromTab){
      const box=handle.closest('.tab-bar').getBoundingClientRect()
      drag.ready=Math.abs(event.clientY-y)>Math.max(22,box.height)||event.clientX<box.left-20||event.clientX>box.right+20
      source.classList.toggle('split-ready',drag.ready)
    }else{
      const box=other.getBoundingClientRect()
      drag.ready=point(event,box)
      const first=event.clientX<box.left+box.width/2
      drag.order=first?[key,other.dataset.session]:[other.dataset.session,key]
      if(drag.ready)other.dataset.drop=first?'left':'right'
      else delete other.dataset.drop
    }
    drag.ghost.hidden=drag.ready&&!fromTab
    const prompt=drag.ready?(fromTab?'Release to separate this tab.':'Release to merge into one window.'):'Drag to position. Press Escape to cancel.'
    if(drag.prompt!==prompt){say(prompt);drag.prompt=prompt}
  }
  function finish(commit){
    if(!drag)return
    const {handle,pointer,source,other,ghost,started,ready,fromTab,key,order}=drag
    drag=null
    if(handle.hasPointerCapture(pointer))handle.releasePointerCapture(pointer)
    if(!started)return
    suppressUntil=performance.now()+150
    ghost?.remove()
    other?.querySelector('.drop-row')?.remove()
    source.classList.remove('dragging','split-ready')
    if(other)delete other.dataset.drop
    if(commit&&ready)arrange(!fromTab,key,order)
    else say(hint())
  }
  const escape=e=>{
    if(drag&&e.key==='Escape'){
      e.preventDefault()
      finish(false)
    }
  }
  root.addEventListener('pointerdown',start)
  root.addEventListener('pointermove',move)
  root.addEventListener('pointerup',e=>{if(e.pointerId===drag?.pointer)finish(true)})
  root.addEventListener('pointercancel',()=>finish(false))
  root.addEventListener('lostpointercapture',()=>finish(false))
  document.addEventListener('keydown',escape,true)
  return {
    suppress:e=>e.detail>0&&performance.now()<suppressUntil,
    dispose:()=>{finish(false);document.removeEventListener('keydown',escape,true)}
  }
}
