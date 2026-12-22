import {icon as i,escapeHTML as esc} from './icons.js'
import {fitPreview,togglePreview} from './preview.js'
import {files} from './files.js'
import {requests} from './requests.js'
import {utilities} from './utilities.js'
import {meetings} from './meetings.js'
import {setup} from './setup.js'
import {editor} from './editor.js'

// Each entry supplies one renderer for its live example, card and anatomy figure.
// All sample state, including drafts, stays inside the mounted example.
export const examples={...files,...requests,...utilities,...meetings,...setup,...editor}
export function examplePart(id,small=false){
  if(!Object.hasOwn(examples,id))return null
  const ex=examples[id]
  return ex.part(small)
}
function mount(root){
  const example=examples[root.dataset.example]
  let state=example.make(0),layout,timer,stop,alive=true
  const scale={actual:false},get=sel=>root.querySelector(sel)
  const main=root.closest('main')
  const fit=()=>fitPreview(root,scale)
  const say=message=>{if(alive)get('.lab-note').textContent=message}
  const focus=selector=>{if(selector)get(selector)?.focus({preventScroll:true})}
  const act=key=>`[data-do="${key}"]`
  const api={get,root,act,draw,say,focus,fit,
    after:(delay,callback)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)callback()},delay)},
    press:key=>get(act(key))?.click()}
  root.innerHTML=`<div class="lab-head">
      <div class="segments" role="group" aria-label="Preview state">
        ${example.labels.map((name,k)=>`<button type="button" data-option="${k}">${esc(name)}</button>`).join('')}
      </div>
      <button type="button" class="plain reset at-btn" data-tier="quaternary" data-reset aria-label="Reset example" title="Reset example">${i('refresh',16)}</button>
    </div><div class="viewport" tabindex="-1"><div class="product working-example"></div></div>
    <div class="lab-foot"><span class="lab-note" role="status"></span><button type="button" class="scale" data-scale></button></div>`
  const art=get('.product')
  function draw(target,note){
    stop?.()
    clearTimeout(timer)
    layout=example.layout?.(state,root.clientWidth)
    const {width,content,kind}=example.render(state,root.clientWidth)
    for(const button of root.querySelectorAll('[data-option]'))
      button.setAttribute('aria-pressed',Number(button.dataset.option)===state.index)
    art.style.setProperty('--sample-width',width+'px')
    art.className='product '+kind
    art.innerHTML=`<div class="sample-stage">${content}</div>`
    say(note||example.hint(state))
    fit()
    stop=example.bind?.(state,api)
    if(!art.inert)focus(target)
    else if(target)get('.enlarge')?.focus({preventScroll:true})
  }
  function keydown(e){
    if(!e.defaultPrevented&&!e.isComposing)example.key?.(state,e,api)
  }
  function click(e){
    const btn=e.target.closest('button')
    if(!btn||btn.disabled)return
    if(btn.hasAttribute('data-scale'))return togglePreview(root,scale,btn,e)
    if(btn.hasAttribute('data-reset')||btn.hasAttribute('data-option')){
      const choice=Number(btn.dataset.option||0)
      state=btn.dataset.option&&example.select?example.select(state,choice):example.make(choice)
      draw()
      return
    }
    if(btn.dataset.do)example.click?.(state,btn.dataset.do,api,btn,e)
  }
  const field=e=>{if(e.target.dataset.field)example.input?.(state,e.target.dataset.field,e.target,api,e)}
  const menu=e=>example.menu?.(state,e,api)
  const observer=new ResizeObserver(()=>{
    if(layout===example.layout?.(state,root.clientWidth))return fit()
    const el=art.contains(document.activeElement)?document.activeElement:null
    draw(el?.dataset.do?act(el.dataset.do):el?.dataset.field?'[data-field="'+el.dataset.field+'"]':null)
  })
  root.addEventListener('click',click)
  root.addEventListener('contextmenu',menu)
  root.addEventListener('keydown',keydown)
  root.addEventListener('input',field)
  main.addEventListener('example-resize',fit)
  observer.observe(root)
  observer.observe(art)
  draw()
  return ()=>{
    alive=false
    clearTimeout(timer)
    stop?.()
    observer.disconnect()
    main.removeEventListener('example-resize',fit)
    root.removeEventListener('click',click)
    root.removeEventListener('contextmenu',menu)
    root.removeEventListener('keydown',keydown)
    root.removeEventListener('input',field)
  }
}
export function mountExamples(main){
  const teardown=Array.from(main.querySelectorAll('.lab.examples[data-example]'),mount)
  return ()=>teardown.forEach(clean=>clean())
}
