import {icon as i,escapeHTML as esc} from './icons.js'
import {bubble} from './chat-parts.js'

// Every example starts with fresh local data. The session owns its draft and its scroll position.
export function sampleSessions(id){
  const accounts={id:'accounts',title:'Accounts',state:'moon',lines:[
    'I sorted the sample accounts by display name.',
    'Keep the groups together.',
    'Done. Each group is in alphabetical order.'
  ]}
  const data=id==='live-transcript'?[{
    id:'search',title:'Search',state:'busy',text:'Show me the first match.',position:0,
    lines:[
      'I can start with the local records.',
      'Can you check the index first?',
      'I can check the search index without changing any files.',
      'Start with Inbox and Archive.',
      'Both are available. Do you want the file counts or the pending items?',
      'Both, please. Keep completed items out of the results.',
      'I’ll count every file, then filter the queue to find pending work.',
      'Does the same filter work for shared folders?',
      'Yes. I can check Inbox, Archive, Projects and Shared with the same filter.',
      'Go ahead and check all four.',
      'I’ll start with the two local indexes.',
      'How many files are indexed? Show me the filter too.'
    ]
  },accounts]:id==='session-sidebar'?[{
    id:'dashboard',title:'Dashboard redesign',state:'busy',model:'Swift',task:'Check search behavior',
    text:'Try the compact layout too.',lines:[
      'Search now checks widget names and descriptions.',
      'What happens when there are no matches?',
      'You can clear the search and see all your widgets again.',
      'Check keyboard navigation too.',
      'Tab reaches Clear Search. I’m checking where focus returns.'
    ]
  },accounts]:[{
    id:'index',title:'Index refresh',state:'busy',model:'Swift',task:'Check redirects',file:'sample.txt',
    text:'Check the changes before publishing.',startsWithUser:true,
    lines:[
      'Rebuild the docs index.',
      'The new index is ready. It covers Guides and Reference.',
      'Did the page titles change?',
      'The titles stayed the same. Two guides moved to Reference.',
      'How will older links work?',
      'The old addresses now point to the new pages.',
      'Anything left to check?',
      'I’ll check for links that lead to missing pages.',
      'Include external links too.',
      'I found 63 links across both sections.',
      'How do they look?',
      'All 63 links open the right page.'
    ]
  },{id:'frontend',title:'Frontend',state:'moon',lines:[]}]
  return data.map(row=>({text:'',sent:[],open:new Set(),...row}))
}

function table(index){
  const [head,last,status,rows]=index?
    ['Section','Links','Verified',[['Guides',38],['Reference',25]]]:
    ['Source','Files','Ready',[['Inbox',42],['Archive',18]]]
  return `<table class="output-table" aria-label="${index?'Link verification':'Index checks'}">
    <thead><tr><th scope="col">${head}</th><th scope="col">Status</th><th scope="col">${last}</th></tr></thead>
    <tbody>${rows.map(([name,total])=>`<tr><th scope="row">${name}</th><td>${i('complete',14)}${status}</td><td>${total}</td></tr>`).join('')}</tbody>
  </table>`
}

const activity=(id,title,glyph,content,open)=>`<details class="activity ${id}" data-detail="${id}" ${open.has(id)?'open':''}>
  <summary><span>${i(glyph,14)}${title}</span>${i('right',11)}</summary>
  <div class="activity-detail">${content}</div>
</details>`
export function activityList(open=new Set()){
  const steps=['Inbox','Archive','Projects','Shared'].map((name,n)=>
    activity('source-'+n,'Search '+name,'search',n?'Searching '+name+' for pending entries.':'Searching Inbox for pending entries.<br>Output · 12 entries · 1 match',open)
  ).join('')
  return `<div class="activity-list">
    ${activity('read','Read 2 files','complete','Read Inbox.json and Archive.json.',open)}
    ${activity('issue','Index preview unavailable','alert','The source closed before the preview finished.',open)}
    ${activity('running','Searching 4 sources','busy',steps,open)}
  </div>`
}
export const swiftExample=()=>`<div class="swift-example">
      <div>${i('code',16)} Swift <button data-act="copy-code" aria-label="Copy code" title="Copy code">${i('copy',14)}</button></div>
      <code><span>let</span> pending = queue.filter { !$0.done }</code>
    </div>`
const result=session=>`<div class="index-result">
  <div class="result-title"><b>Index checks</b><span>60 files</span></div>${table(false)}
  </div>
  <div class="filter-result">
    ${bubble('This filter keeps only unfinished items in the queue.',false)}
    ${swiftExample()}
    ${activityList(session.open)}
  </div>`
export function reader(session){
  const {id,lines,startsWithUser,sent}=session
  const rows=lines.map((line,k)=>bubble(line,!!(k%2)!==!!startsWithUser)).join('')
  return `<div class="reading-area">
    <div class="history at-end" tabindex="0" role="region" aria-label="${esc(session.title)} transcript">
      <div class="entries">
        ${!rows&&!sent.length?'<div class="empty-thread">'+i('message',26)+'<b>No messages yet</b><small>Send a message to North to get started.</small></div>':''}
        ${rows}${id==='index'?table(true):id==='search'?result(session):''}
        ${sent.map(text=>bubble(text,true)).join('')}
      </div>
    </div>
    ${readerMarks()}
  </div>`
}

// A single keyboard control owns both the persistent ticks and transient thumb.
export function readerMarks(){
  return `<div class="reader-marks" hidden>
    <div class="reader-ticks" aria-hidden="true"></div><span class="reader-thumb" aria-hidden="true"></span>
    <input aria-label="Conversation position" type="range" min="0" max="100" step="1" value="100" aria-orientation="vertical">
  </div>`
}

export function observeReader(region,session,update=()=>{}){
  const marks=region.nextElementSibling
  const slider=marks.querySelector('input'),ticks=marks.querySelector('.reader-ticks')
  const entries=region.querySelector('.entries')
  let timeout,frame,selected
  const distance=()=>Math.max(0,region.scrollHeight-region.clientHeight)
  function measure(scrolling){
    const extent=distance(),visible=extent>1
    const progress=visible?Math.min(1,Math.max(0,region.scrollTop/extent)):1
    session.position=visible&&progress<.99?region.scrollTop:null
    marks.hidden=!visible
    if(visible){
      const count=region.clientHeight<300?8:33
      if(ticks.childElementCount!==count)ticks.innerHTML='<i></i>'.repeat(count)
      const next=ticks.children[Math.round(progress*(count-1))]
      if(selected!==next){
        selected?.classList.remove('current')
        selected=next
        next.classList.add('current')
      }
      const percent=Math.round(progress*100)
      slider.value=percent
      slider.setAttribute('aria-valuetext',percent===100?'Latest messages':percent===0?'Earliest messages':percent+'% through conversation')
      marks.style.setProperty('--position',progress*100+'%')
      marks.style.setProperty('--thumb',region.clientHeight/region.scrollHeight*100+'%')
      if(scrolling){
        marks.classList.add('is-scrolling')
        clearTimeout(timeout)
        timeout=setTimeout(()=>marks.classList.remove('is-scrolling'),750)
      }
    }
    update(extent-region.scrollTop>12)
  }
  function scroll(){measure(true)}
  function restore(){
    region.removeEventListener('scroll',scroll)
    if(region.clientHeight){
      // Measure with the full width first. A short conversation needs no gutter.
      region.classList.remove('marked')
      region.classList.toggle('marked',distance()>1)
      region.scrollTop=session.position??region.scrollHeight
      measure(false)
    }
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(()=>region.addEventListener('scroll',scroll,{passive:true}))
  }
  function seek(){region.scrollTop=Number(slider.value)/100*distance()}
  function scrub(e){
    if(e.button!==0)return
    e.preventDefault()
    slider.focus({preventScroll:true})
    marks.setPointerCapture(e.pointerId)
    const rail=marks.getBoundingClientRect(),column=ticks.getBoundingClientRect()
    const bounds=e.clientX<column.right+2?column:rail
    const thumb=marks.querySelector('.reader-thumb').getBoundingClientRect()
    const drag=bounds===rail&&e.clientY>=thumb.top&&e.clientY<=thumb.bottom
    const start=drag?e.clientY-thumb.top:bounds===rail?thumb.height/2:0
    const travel=bounds.height-(bounds===rail?thumb.height:0)
    const move=event=>{
      const ratio=(event.clientY-bounds.top-start)/Math.max(1,travel)
      region.scrollTop=Math.min(1,Math.max(0,ratio))*distance()
    }
    move(e)
    marks.onpointermove=move
    marks.onlostpointercapture=()=>{marks.onpointermove=null}
  }
  function wheel(e){
    if(!e.deltaY||e.ctrlKey)return
    e.preventDefault()
    region.scrollTop+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?region.clientHeight:1)
  }
  const observer=new ResizeObserver(restore)
  observer.observe(region)
  if(entries)observer.observe(entries)
  slider.addEventListener('input',seek)
  marks.addEventListener('pointerdown',scrub)
  marks.addEventListener('wheel',wheel,{passive:false})
  restore()
  return ()=>{
    observer.disconnect()
    region.removeEventListener('scroll',scroll)
    slider.removeEventListener('input',seek)
    marks.removeEventListener('pointerdown',scrub)
    marks.removeEventListener('wheel',wheel)
    cancelAnimationFrame(frame)
    clearTimeout(timeout)
  }
}
