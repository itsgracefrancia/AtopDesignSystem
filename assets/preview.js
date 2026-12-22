// Preserve the desktop proportions. If a control would shrink below a usable
// target, show a single full-preview zoom target and enable interaction at 1×.
export function fitPreview(root,state){
  const viewport=root.querySelector('.viewport')
  const art=viewport?.querySelector('.product')
  if(!art||!viewport.clientWidth)return
  const width=viewport.clientWidth
  const ratio=Math.min(1,width/art.offsetWidth)
  const full=Boolean(state.actual)&&ratio<1
  const zoom=full?1:ratio
  const magnify=zoom<.72
  const scale=root.querySelector('.scale')
  const wasFull=viewport.classList.contains('actual')
  viewport.classList.toggle('actual',full)
  art.style.setProperty('--zoom',zoom)
  viewport.style.height=Math.ceil(art.offsetHeight*zoom)+'px'
  art.inert=magnify
  let enlarge=viewport.querySelector('.enlarge')
  if(magnify&&!enlarge){
    enlarge=document.createElement('button')
    enlarge.className='enlarge'
    enlarge.dataset.scale=''
    enlarge.setAttribute('aria-label','Try the example at actual size')
    viewport.append(enlarge)
  }else if(!magnify)enlarge?.remove()
  if(scale){
    scale.disabled=ratio===1
    scale.textContent=full?'Fit to width':ratio===1?'1×':magnify?'Try at 1×':Math.round(100*ratio)+'% · View 1×'
    scale.title=full?'Fit to width':ratio===1?'Actual size':'Inspect at actual size'
  }
  if(full&&!wasFull)viewport.scrollLeft=art.querySelector('.session-list,.pair')?0:(art.offsetWidth-width)/2
  if(!full)viewport.scrollLeft=0
}
export function togglePreview(root,state,button,event){
  const hit=button.classList.contains('enlarge')
  const vp=root.querySelector('.viewport')
  const art=vp.querySelector('.product')
  const position=hit&&event.detail?(event.clientX-vp.getBoundingClientRect().left)/vp.clientWidth:null
  state.actual=!state.actual
  fitPreview(root,state)
  if(hit){
    if(position!==null)vp.scrollLeft=position*art.offsetWidth-vp.clientWidth/2
    const target=art.querySelector('button:enabled, input, textarea')
    if(!event.detail)target?.focus()
    else vp.focus({preventScroll:true})
  }
}
