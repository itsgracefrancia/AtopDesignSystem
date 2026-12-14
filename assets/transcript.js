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
    id:'search',title:'Search',state:'busy',text:'Show me the first match.',
    lines:[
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
export function reader(session,unread){
  const {id,lines,startsWithUser,sent}=session
  const long=id==='index'||id==='search'
  const rows=lines.map((line,k)=>bubble(line,!!(k%2)!==!!startsWithUser)).join('')
  return `<div class="reading-area">
    <div class="history at-end ${long?'marked':''}" tabindex="0" role="region" aria-label="${esc(session.title)} transcript">
      <div class="entries">
        ${!rows&&!sent.length?'<div class="empty-thread">'+i('message',26)+'<b>No messages yet</b><small>Send a message to North to get started.</small></div>':''}
        ${rows}${id==='index'?table(true):id==='search'&&!unread?result(session):''}
        ${sent.map(text=>bubble(text,true)).join('')}
      </div>
    </div>
    ${long?'<div class="reader-marks" aria-hidden="true"><span></span></div>':''}
  </div>`
}

// Keep the narrow position marks visible. The draggable scroll thumb is transient.
export function observeReader(region,session,update){
  const marks=region.nextElementSibling
  let timeout,frame
  function measure(scrolling){
    const distance=region.scrollHeight-region.clientHeight
    const progress=distance>1?region.scrollTop/distance:1
    session.position=distance>1&&progress<.99?region.scrollTop:null
    if(marks){
      marks.style.setProperty('--position',Math.round(progress*100)+'%')
      marks.style.setProperty('--thumb',Math.min(1,region.clientHeight/region.scrollHeight)*100+'%')
      if(scrolling&&distance>1){
        marks.classList.add('is-scrolling')
        clearTimeout(timeout)
        timeout=setTimeout(()=>marks.classList.remove('is-scrolling'),750)
      }
    }
    update(distance-region.scrollTop>12)
  }
  function scroll(){measure(true)}
  function restore(){
    region.removeEventListener('scroll',scroll)
    if(region.clientHeight){
      region.scrollTop=session.position??region.scrollHeight
      measure(false)
    }
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(()=>{region.addEventListener('scroll',scroll,{passive:true})})
  }
  function scrub(e){
    if(e.button!==0)return
    const bounds=marks.getBoundingClientRect()
    marks.setPointerCapture(e.pointerId)
    const move=event=>{
      const ratio=(event.clientY-bounds.top)/bounds.height
      region.scrollTop=ratio*region.scrollHeight-region.clientHeight/2
    }
    move(e)
    marks.onpointermove=move
    marks.onlostpointercapture=()=>{marks.onpointermove=null}
  }
  const observer=new ResizeObserver(restore)
  observer.observe(region)
  marks?.addEventListener('pointerdown',scrub)
  restore()
  return ()=>{
    observer.disconnect()
    region.removeEventListener('scroll',scroll)
    marks?.removeEventListener('pointerdown',scrub)
    cancelAnimationFrame(frame)
    clearTimeout(timeout)
  }
}
