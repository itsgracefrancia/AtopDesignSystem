import { icon as i, escapeHTML as esc } from './icons.js'

// Native controls are a reference. They edit only the isolated sample in this document.
const labels={
  dropdown:'Choose when the notch opens. Escape keeps the current choice.',
  switch:'Toggle the sample with Space. Login items stay untouched.',
  slider:'Use the left and right arrows to adjust the sample delay.',
  checkbox:'Choose any combination of answers.',
  radio:'Move between choices with the arrow keys.',
  button:'Select either action to see its local result.',
  'text-field':'Enter a sample project title and press Return to check it.',
  'text-area':'Return inserts a new line. Tab moves out of the field.',
  menu:'Move with the arrow keys. Escape closes the menu.',
  'form-row':'These choices apply only to the example.'
}
const choices=['Progressive','Click','Hover']
const commands=['Open Conversation','Open in New Window','Open in Source','Pin to Dashboard','Disconnect']
const arrow=`<span class="n-arrows">${i('up',10)}${i('down',10)}</span>`
function items(list,isMenu=false){
  return list.map((label,n)=>`<button type="button" role="${isMenu?'menuitem':'option'}" ${isMenu?'':'aria-selected="'+(n===0)+'"'} data-item="${n}" tabindex="-1">${isMenu?'':i('check',12)}${label}</button>`).join('')
}
function popup(open,disabled) {
  return `<div class="n-row"><span class="n-title">Open the notch</span>
    <div class="n-choice"><button type="button" class="n-popup" aria-haspopup="listbox" aria-label="Open the notch, Progressive" aria-expanded="${open}" ${disabled?'disabled':''}><span class="picked">Progressive</span>${arrow}</button>
      <div class="n-popover" role="listbox" aria-label="Open the notch" ${open?'':'hidden'}>${items(choices)}</div>
    </div></div>`
}
function toggle(on,disabled) {
  return `<label class="n-row"><span class="n-title">Open Atop at login</span>
    <input class="n-toggle" type="checkbox" role="switch" ${on?'checked':''} ${disabled?'disabled':''}></label>`
}
function slider(disabled) {
  return `<label class="n-row n-delay"><span class="n-title">Close delay</span>
    <input class="n-range" type="range" min="0" max="1000" step="50" value="400" aria-label="Close delay" aria-valuetext="400 milliseconds" ${disabled?'disabled':''}>
    <output aria-hidden="true">400 ms</output></label>`
}
function control(id,k=0) {
  switch(id){
    case 'dropdown':return popup(k===1,k===2)
    case 'switch':return toggle(k!==1,k===2)
    case 'slider':return slider(k===1)
    case 'form-row':return toggle(true,k===1)+popup(false,k===1)+slider(k===1)
    case 'button':return `<div class="n-actions"><button type="button" data-choice="discard">Discard Answer</button><button type="button" class="n-primary" data-choice="submit" ${k===1?'disabled':''}>Submit Answer</button></div>`
    case 'checkbox':return `<fieldset><legend>Include in the report</legend>${['Summary','Sources','Follow-up tasks'].map((name,n)=>`<label><input type="checkbox" ${k===2||k===0&&n<2?'checked':''}><span>${name}</span></label>`).join('')}</fieldset>`
    case 'radio':return `<fieldset class="n-radios"><legend>Appearance</legend>${['Seamless Black','Liquid Glass'].map((name,n)=>`<label><input type="radio" name="appearance" ${n===k?'checked':''}><span>${name}</span></label>`).join('')}</fieldset>`
    case 'text-field':return `<label class="n-field"><span class="n-title">Project title</span><input type="text" value="${k?'':'Release notes'}" placeholder="Enter a title" maxlength="120" aria-invalid="${k===2}" autocomplete="off" required></label>
      <div class="n-issue" role="alert" ${k===2?'':'hidden'}>${i('alert',14)} Enter a project title.</div>`
    case 'text-area':return `<label class="n-field"><span class="n-title">Additional instructions</span><textarea rows="3" placeholder="Add a note" maxlength="1200" autocomplete="off">${k?'':'Keep the summary short.\nInclude the keyboard shortcuts.'}</textarea></label>`
    case 'menu':return `<div class="n-menu"><div class="n-menu-label">Iris · Writing<button type="button" aria-label="More actions for Iris, Writing" aria-haspopup="menu" aria-expanded="${k===0}">${i('more',16)}</button></div>
      <div class="n-popover" role="menu" aria-label="Session commands" ${k===0?'':'hidden'}>${items(commands,true)}</div></div>`
    default:throw Error('Unknown native control '+id)
  }
}
export function controlSample(id,k=0) {
  if(!Object.hasOwn(labels,id))return null
  const width=id==='menu'?230:id==='form-row'?358:316
  return {content:`<form class="native n-${id} ${k===1&&id==='dropdown'?'n-shown':''}" novalidate>${control(id,k)}</form>`,width,zoom:1,kind:'control-figure'}
}
export function nativeExample(c) {
  return `<div class="lab control-lab" data-control="${c.id}">
    <div class="lab-head"><div class="segments" role="group" aria-label="Example state">${c.variants.map((name,k)=>`<button data-choice-state="${k}" aria-pressed="${!k}">${esc(name)}</button>`).join('')}</div>
      <button class="plain reset" data-reset aria-label="Reset example" title="Reset example">${i('refresh',16)}</button>
    </div>
    <div class="n-stage"></div>
    <div class="lab-foot"><span class="lab-note" role="status">${labels[c.id]}</span></div>
  </div>`
}
function setup(root) {
  const id=root.dataset.control, area=root.querySelector('.n-stage')
  const note=text=>root.querySelector('.lab-note').textContent=text
  const mark=k=>root.querySelectorAll('[data-choice-state]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.choiceState===k))
  function draw(k=0){
    const sample=controlSample(id,k)
    area.innerHTML=sample.content
    area.firstElementChild.style.maxWidth=sample.width+'px'
    if(id==='dropdown')area.firstElementChild.classList.remove('n-shown')
    mark(k)
    note(labels[id])
  }
  draw()
  const trigger=()=>area.querySelector('[aria-haspopup]')
  const panel=()=>area.querySelector('.n-popover')
  const anchor=()=>trigger()?.closest('.n-choice,.n-menu')
  const options=()=>[...area.querySelectorAll('[data-item]')]
  function setOpen(open,focus=true,last=false) {
    if(!panel()||trigger().disabled)return
    panel().hidden=!open
    trigger().setAttribute('aria-expanded',open)
    if(id==='dropdown'||id==='menu')mark(id==='dropdown'?+open:+!open)
    if(open&&focus){
      const entry=last?options().at(-1):panel().querySelector('[aria-selected=true]')||options()[0]
      entry.focus({preventScroll:true})
    }else if(focus)trigger().focus({preventScroll:true})
  }
  function dismiss(event){
    if(panel()&&!panel().hidden&&!anchor()?.contains(event.target))setOpen(false,false)
  }
  document.addEventListener('pointerdown',dismiss)
  root.addEventListener('focusout',event=>{
    if(panel()&&!panel().hidden&&event.relatedTarget&&!anchor()?.contains(event.relatedTarget))setOpen(false,false)
  })
  root.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b||b.disabled)return
    if(b.hasAttribute('data-reset'))return draw()
    if(b.hasAttribute('data-choice-state')){
      draw(+b.dataset.choiceState)
      if(panel()&&!panel().hidden)setOpen(true)
      return
    }
    if(b===trigger())return setOpen(panel().hidden)
    if(b.hasAttribute('data-item')){
      if(id==='menu')note(b.textContent+' selected in this example. No command was sent.')
      else{
        const value=choices[+b.dataset.item]
        for(const option of options())option.setAttribute('aria-selected',option===b)
        trigger().querySelector('.picked').textContent=value
        trigger().setAttribute('aria-label','Open the notch, '+value)
        note('Open the notch · '+value)
      }
      setOpen(false)
    }else if(b.dataset.choice){
      note(b.dataset.choice==='submit'?'Sample answer submitted locally.':'Sample answer discarded.')
      root.querySelector('.n-primary').disabled=true
      mark(1)
    }
  })
  root.addEventListener('keydown',e=>{
    const b=e.target.closest('button')
    if(!b||!trigger())return
    const key=e.key
    if(key==='Escape'&&!panel().hidden){
      e.preventDefault();setOpen(false);return
    }
    if(b===trigger()&&['ArrowDown','ArrowUp'].includes(key)){
      e.preventDefault();setOpen(true,true,key==='ArrowUp');return
    }
    if(!b.hasAttribute('data-item'))return
    if(key==='Tab'){setOpen(false);return}
    const list=options(), pos=list.indexOf(b)
    const next={ArrowDown:(pos+1)%list.length,ArrowUp:(pos+list.length-1)%list.length,Home:0,End:list.length-1}
    if(Object.hasOwn(next,key)){e.preventDefault();list[next[key]].focus({preventScroll:true})}
    else if(key.length===1&&key!==' '&&!e.metaKey&&!e.ctrlKey){
      list.find(x=>x.textContent.toLowerCase().startsWith(key.toLowerCase()))?.focus({preventScroll:true})
    }
  })
  function validate(field) {
    const invalid=!field.value.trim()
    field.setAttribute('aria-invalid',invalid)
    area.querySelector('.n-issue').hidden=!invalid
    mark(invalid?2:0)
    return !invalid
  }
  root.addEventListener('submit',e=>{
    e.preventDefault()
    if(id==='text-field'&&validate(area.querySelector('input')))note('The sample title is filled in.')
  })
  root.addEventListener('input',e=>{
    const field=e.target
    if(field.matches('input[type=range]')){
      area.querySelector('output').textContent=field.value+' ms'
      field.style.setProperty('--p',field.value/10+'%')
      field.setAttribute('aria-valuetext',field.value+' milliseconds')
    }else if(id==='switch')mark(field.checked?0:1)
    else if(id==='radio')mark([...area.querySelectorAll('input')].indexOf(field))
    else if(id==='checkbox'){
      const n=area.querySelectorAll('input:checked').length
      mark(n===3?2:n===0?1:0)
    }else if(id==='text-field'||id==='text-area'){
      note(labels[id])
      mark(field.value?0:1)
      if(id==='text-field'&&field.value.trim())validate(field)
    }
  })
  return ()=>document.removeEventListener('pointerdown',dismiss)
}
export function mountControls(main){
  const clean=[...main.querySelectorAll('[data-control]')].map(setup)
  return ()=>clean.forEach(fn=>fn())
}
