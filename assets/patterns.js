import {icon as i,escapeHTML as esc} from './icons.js'

const actions=[
  ['primary','Save','check'],['secondary','Add','plus'],['tertiary','Edit','edit'],
  ['quaternary','More','more'],['destructive','Delete','remove'],['link','Open','external']
]
const states=['Normal','Hover','Pressed','Focused','Disabled','Selected']
const forms=['Label','Leading icon','Trailing icon','Icon only']
const colors={hand:'Approval needed',question:'Question',check:'Complete',failed:'Failed'}
const capitalize=s=>s[0].toUpperCase()+s.slice(1)
function action(tier,text,glyph,form=0,state='Normal',color='') {
  const label=form===3?` aria-label="${text}" title="${text}"`:''
  return `<button type="button" class="at-btn" data-tier="${tier}" data-tone="${color}" data-state="${state}" data-example="${text}"${label} ${state==='Disabled'?'disabled':''} ${state==='Selected'?'aria-pressed="true"':''}>${form===1||form===3?i(glyph,15):''}${form===3?'':text}${form===2?i(glyph,14):''}</button>`
}
function row(state='Normal',size='Regular'){
  return `<div class="button-set" data-size="${size}">
    ${actions.map(([tier,label,glyph])=>`<div class="button-line"><span>${capitalize(tier)}</span><div>${forms.map((form,n)=>action(tier,label,glyph,n,state)).join('')}</div></div>`).join('')}
    <div class="button-line"><span>Agent status</span><div>${Object.entries(colors).map(([key,name])=>action('primary',name,key,3,state,key)).join('')}</div></div>
  </div>`
}
const names={R:'Robin',I:'Iris',M:'Maya',S:'Sol',N:'Noa',K:'Kai'}
const face=(key,size=20)=>`<span class="avatar" aria-hidden="true" style="--diameter:${size}px">${key}</span>`
const working=key=>`<span class="worker" role="img" aria-label="${names[key]}, working">${face(key,22)}<span>${i('busy',12)}</span></span>`
function group(tone,keys,extra=0) {
  const label=keys.map(key=>names[key]).join(', ')+(extra?' and '+extra+' more':'')+', '+colors[tone]
  return `<span class="cluster" role="img" aria-label="${label}" data-tone="${tone}">${keys.map(key=>face(key)).join('')}${extra?`<span class="extra">+${extra}</span>`:''}<span class="status-disc">${i(tone,13)}</span></span>`
}
const stages=[
  [263,'One agent','Robin is working.',face('R'),i('busy',16)],
  [279,'Two agents','Robin and Maya are working.',working('R'),working('M')],
  [387,'Three agents','Iris has a question. Robin and Maya are working.',working('R')+group('question',['I']),working('M')],
  [343,'Four agents','Iris, Robin, Maya and Sol are working.',working('I')+working('R'),working('M')+working('S')],
  [431,'Mixed states','Iris needs approval. Sol failed. Maya finished. Robin is working.',working('R')+group('hand',['I']),group('failed',['S'])+group('check',['M'])],
  [435,'Grouped states','Sol and Iris need approval. Robin and Maya finished. One more agent is active.',group('hand',['S','I']),group('check',['R','M'])+'<span class="extra">+1</span>'],
  [435,'More agents','Two approvals, two failures and ten more agents.',group('hand',['S','I']),group('failed',['N','K'])+'<span class="extra">+10</span>'],
  [427,'More per status','Six approvals and eight failures. Each count belongs to its own group.',group('hand',['S','I'],4),group('failed',['N','K'],6)]
]
function collapsed(index) {
  const [width,,label,left,right]=stages[index]
  return `<div class="desktop activity-screen"><div class="menubar" aria-hidden="true"></div>
    <div class="surface activity-shell" style="--span:${width}px" role="img" aria-label="${label}">
      <div class="activity-strip"><div>${left}</div><span class="camera"></span><div>${right}</div></div>
    </div></div>`
}

const prompt='Which shortcuts should I include?'
const choices=['Only the two missing shortcuts','All eight shortcut changes']
const original='Please check the settings section next.'
function questionCard() {
  return `<div class="question-card">
    <fieldset><legend>${prompt}</legend>
      <p>Choose a response or write your own.</p>
      ${choices.map((text,k)=>`<label class="answer-choice"><input type="radio" name="answer" value="${k}"><span>${text}</span>${i('check',15)}</label>`).join('')}
    </fieldset>
    <div class="answer-line"><div class="message-field answer"><div class="input-row">
      <input class="draft" aria-label="Your answer" placeholder="Write an answer…" autocomplete="off" maxlength="240"></div></div>
      <button type="button" data-submit class="at-btn" data-tier="primary" disabled>Send ${i('send',14)}</button>
    </div>
  </div>`
}
function questionScene(){
  return `<div class="q-session">
    <div class="q-title">${face('I',34)}<b>Iris</b><span>Writing</span><span class="status-disc" data-tone="question" role="img" aria-label="Question">${i('question',14)}</span></div>
    <p>I found eight shortcut changes. Two are missing from the draft.</p>
    <div class="q-slot">${questionCard()}</div>
  </div>`
}

// The same parts render in the dictionary, the anatomy view and the live lab.
export function patternPart(id) {
  if(id==='button')return {width:274,zoom:1,content:`<div class="button-crop">${action(...actions[1],1)}${action(...actions[0])}${action('primary','Approval needed','hand',3,'Normal','hand')}</div>`}
  if(id==='question')return {width:500,zoom:1,content:questionCard()}
  if(id==='collapsed-notch')return {width:461,zoom:1,kind:'edge-sample',content:collapsed(7)}
  return null
}
const select=(label,key,items,value=0)=>`<label>${label} <span class="select-box"><select data-pick="${key}">${items.map((text,n)=>`<option value="${n}" ${n===value?'selected':''}>${text}</option>`).join('')}</select>${i('open',13)}</span></label>`
function setup(root){
  const id=root.dataset.pattern
  const controls=id==='button'?select('Size','size',['Regular','Compact'])+select('State','state',states)
    :id==='collapsed-notch'?select('Show','stage',stages.map(s=>s[1]),4):'Answer a question'
  root.innerHTML=`<div class="lab-head"><div class="lab-options">${controls}</div><button class="plain reset at-btn" data-tier="quaternary" aria-label="Reset example">${i('refresh',16)}</button></div>
    <div class="product pattern-stage"></div>
    <div class="lab-foot"><span role="status" class="lab-note"></span></div>`
  const stage=root.querySelector('.pattern-stage')
  const note=msg=>root.querySelector('.lab-note').textContent=msg
  const pick=key=>root.querySelector('[data-pick="'+key+'"]')
  function draw(){
    if(id==='button'){
      stage.innerHTML=row(states[+pick('state').value],pick('size').value==='1'?'Compact':'Regular')
      note('Each row shows a label, leading icon, trailing icon and icon only. Try a button for its name.')
    }else if(id==='collapsed-notch'){
      const n=+pick('stage').value
      stage.innerHTML=collapsed(n)
      stage.style.setProperty('--fit',Math.min(1,stage.clientWidth/(stages[n][0]+8)))
      note(stages[n][2]+' · '+stages[n][0]+' pt wide')
    }else{
      stage.innerHTML=questionScene()
      note('Select or type an answer, then press Return or Send. Your chat draft is saved.')
    }
  }
  const input=()=>stage.querySelector('.answer input')
  function enable(){
    stage.querySelector('[data-submit]').disabled=!input().value.trim()
  }
  function submit(){
    const field=input()
    if(!field||!field.value.trim())return
    const answer=field.value
    const slot=stage.querySelector('.q-slot')
    slot.innerHTML=`<div class="answer-receipt"><strong>${i('check',15)} Answer sent</strong><span>${prompt}</span><b>${esc(answer)}</b></div>
      <div class="message-field"><div class="input-row"><input class="draft" aria-label="Restored chat draft" value="${esc(original)}"></div></div>`
    stage.querySelector('.status-disc').remove()
    slot.querySelector('input').focus({preventScroll:true})
    note('Answer sent locally. Your chat draft is back. Reset to try another answer.')
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.matches('.reset')){
      root.querySelectorAll('select').forEach(s=>s.selectedIndex=s.dataset.pick==='stage'?4:0)
      draw()
    }else if(b.matches('[data-submit]'))submit()
    else if(b.dataset.example)note(b.dataset.example+' · '+capitalize(b.dataset.tier)+' · '+b.dataset.state)
  })
  root.addEventListener('change',e=>{
    if(e.target.matches('select'))draw()
    if(e.target.matches('input[type=radio]')){
      input().value=choices[+e.target.value]
      enable()
      note('Answer selected. Edit it or press Return or Send to confirm.')
    }
  })
  root.addEventListener('input',e=>{
    if(e.target!==input())return
    for(const radio of stage.querySelectorAll('input[type=radio]'))radio.checked=choices[+radio.value]===e.target.value
    enable()
  })
  root.addEventListener('keydown',e=>{
    if(e.isComposing||!input()||!e.target.matches('.answer input,input[type=radio]'))return
    if(e.key==='Enter'){e.preventDefault();submit()}
    if(e.key==='Escape'){
      e.preventDefault()
      input().value=''
      stage.querySelectorAll('input[type=radio]').forEach(r=>r.checked=false)
      enable()
      note('Answer cleared. The question is still pending and your chat draft is saved.')
    }
  })
  draw()
  if(id!=='collapsed-notch')return ()=>{}
  const observer=new ResizeObserver(()=>stage.style.setProperty('--fit',Math.min(1,stage.clientWidth/(stages[+pick('stage').value][0]+8))))
  observer.observe(stage)
  return ()=>observer.disconnect()
}
export function mountPatterns(main){
  const clean=[...main.querySelectorAll('[data-pattern]')].map(setup)
  return ()=>clean.forEach(dispose=>dispose())
}
