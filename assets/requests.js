import {escapeHTML as esc,icon as i} from './icons.js'
import {bubble} from './chat-parts.js'
import {pill,specimen,receipt,disabled} from './example-kit.js'
import {readerMarks,observeReader} from './transcript.js'

const formatChoices=['Markdown','Plain text']
const answerReady=s=>!!s.title.trim()&&!!s.format
const question=(s,prefix="")=>`<div class="multi-form card-panel">
  <label for="${prefix}brief-title">What should I call the brief?<small>1 more request</small></label>
  <input class="sample-input" id="${prefix}brief-title" data-field="title" maxlength="64" value="${esc(s.title)}" autocomplete="off">
  <fieldset><legend>Which format should I use?</legend><div>
    ${formatChoices.map(format=>`<label><input type="radio" data-field="format" name="${prefix}format" value="${format}" ${s.format===format?'checked':''}>${format}</label>`).join('')}
  </div></fieldset>
  <div class="send-row"><small role="status" class="${s.failed?'error':''}">${questionNote(s)}</small>
    ${pill('submit',s.failed?'Retry':'Send answers','primary',disabled(!answerReady(s)))}</div>
</div>`
const questionNote=s=>s.failed?'Couldn’t send. Your answers are saved.':!s.title.trim()?'Enter a title to continue.':!s.format?'Choose a format to continue.':''
const draft=s=>`<label class="sample-draft"><span class="sr-only">Chat draft</span>
  <input data-field="draft" aria-label="Chat draft" value="${esc(s.draft)}" placeholder="Message Iris…" maxlength="160">
  <span>Swift</span></label>`
function permissionCard(s){
  const both=s.mode==='both',changed=s.mode==='changed',edit=s.mode==='edit'
  const file=edit?'Feedback.md':s.file||'Outline.md'
  const title=changed?'The permissions have changed':both?'Allow Iris to read both files?':`Allow Iris to ${edit?'edit':'read'} ${file}?`
  const subtitle='Project notes'+(both||changed?'':edit?' · Edit':' · Read only')
  return `<div class="permission-review card-panel">
   <div class="review-heading"><span class="hand-mark">${i('hand',17)}</span>
    <div><b>${title}</b><small>${subtitle}</small></div>
    ${s.joint&&!changed&&!edit?pill('review',both?'Review separately':'Review 2 together','tertiary'):''}
   </div>
   ${changed?`<div class="review-warning" role="alert">${i('alert',16)} Feedback.md now needs edit access. Neither request was approved.</div>`:''}
   ${both?`<ul>${['Outline.md','Feedback.md'].map(f=>`<li>${i('file',14)} ${f}<small>Read only</small></li>`).join('')}</ul>`:''}
   <div class="review-decisions">${changed?pill('separate','Review separately','primary'):
     pill('approve',both?'Approve both':'Approve','primary')+pill('deny',both?'Deny both':'Deny')}</div></div>`
}
const questionnaire={
  labels:['Questions','Next request','Sent','Retry'],
  make(index){return {index,title:'Design review brief',format:index?'Markdown':'',failed:index===3,draft:'Please check the headings next.',file:'Brief.md'}},
  hint:s=>s.index===2?'The original conversation draft is back.':'Choose a format, then send both answers. The next request waits its turn.',
  part(){return specimen(500,question(this.make(0),"sample-"))},
  render(s){return specimen(536,`<div class="stack-requests">
    ${s.index===0||s.failed?question(s):receipt('Answers sent',s.title.trim()+' · '+s.format)+
      (s.index===1?permissionCard(s):receipt('Read access '+(s.denied?'denied':'approved'),'Brief.md · Read only'))}
    ${draft(s)}</div>`,'framed')},
  input(s,key,input,{get}){
    s[key]=input.value
    if(key==='draft')return
    s.failed=false
    const msg=get('.send-row small')
    msg.textContent=questionNote(s)
    msg.classList.remove('error')
    get('[data-do="submit"]').disabled=!answerReady(s)
    get('[data-do="submit"]').textContent='Send answers'
  },
  key(s,e,api){
    if(e.key!=='Enter'||e.target.dataset.field!=='title')return
    e.preventDefault()
    if(!s.format)api.focus('[data-field=format]')
    else if(answerReady(s))api.press('submit')
  },
  click(s,key,{draw,act}){
    if(key==='submit'&&answerReady(s)){
      s.index=1;s.failed=false
      draw(act('approve'),'Answers sent. Iris has a separate read request.')
    }else if(['approve','deny'].includes(key)){
      s.denied=key==='deny';s.index=2;draw('[data-field=draft]')
    }
  }
}
const review={
  labels:['One file','Together','Changed scope'],
  make:index=>({index,mode:['single','both','changed'][index],joint:true,results:[]}),
  hint:s=>s.done?'All requests in this example have been answered.':'Only matching reads can be grouped. An edit always needs its own decision.',
  part(){return specimen(500,permissionCard(this.make(1)))},
  render(s){return specimen(536,`<div class="stack-requests">${s.results.map(r=>receipt(...r)).join('')}${s.done?'':permissionCard(s)}</div>`,'framed')},
  key(s,e,{press}){if(e.key==='Escape'&&s.mode==='both'){e.preventDefault();press('review')}},
  click(s,key,{draw,act}){
    if(key==='review'){
      s.mode=s.mode==='both'?'single':'both';s.index=s.mode==='both'?1:0
      draw(act('review'),'Review changed. No decision has been sent.')
    }else if(key==='separate'){
      Object.assign(s,{index:0,mode:'single',joint:false,changed:true})
      draw(act('approve'),'Read Outline.md first. Review the edit separately.')
    }else if(['approve','deny'].includes(key)){
      const edit=s.mode==='edit',both=s.mode==='both'
      s.results.push([(edit?'Edit access ':'Read access ')+(key==='approve'?'approved':'denied'),both?'Outline.md · Feedback.md':s.file||'Outline.md'])
      if(edit)s.done=true
      else if(!both&&!s.file&&!s.changed){s.file='Feedback.md';s.joint=false}
      else{s.mode='edit';s.file='Feedback.md';s.joint=false}
      draw(s.done?'[data-reset]':act('deny'),s.done?'All requests have been answered.':'Decision saved. Review the next request separately.')
    }
  }
}
const historyStatus=['Earlier messages','Loading earlier messages…','Couldn’t load earlier messages.','Offline · Showing saved messages']
const pageControls=index=>`<div class="page-control" role="status">
  ${index===0?i('arrowup',14):index===1?i('busy',14):index===3?i('alert',14):''}
  ${historyStatus[index]}${index===2?pill('retry','Retry','tertiary'):''}</div>`
const earlier=open=>`<div class="history-actions">
  <details class="activity" ${open?'open':''}>
    <summary><span>${i('complete',14)}Read 2 files</span>${i('right',12)}</summary>
    <div>${i('file',13)}Inbox.json<small>42 entries</small></div>
    <div>${i('file',13)}Archive.json<small>18 entries</small></div>
  </details>
  <div>${i('tasks',14)}Verified 60 entries</div></div>`
const messageHistory={
  labels:['Earlier','Loading','Retry','Offline'],
  make:index=>({index,position:0,open:false}),
  part(){return specimen(486,earlier(true))},
  hint:()=> 'Expand Read 2 files to inspect the result. Jump to latest keeps the conversation in place.',
  render(s){
    const messages=['Both lists include completed items.','Can you show just the pending ones?','Yes. I’ll filter out anything marked complete.','Keep Inbox and Archive separate.','I’ll check the most recent snapshot.','How many are left in each?','Inbox has 17 pending items and Archive has 3.','Show me the first match.','The first item is the design review brief.']
    return specimen(536,`<div class="history-sample workspace">
      <div class="reading-area"><div class="history" role="region" tabindex="0" aria-label="Iris conversation">
        <div class="entries">${pageControls(s.index)}
        ${s.index===0?bubble('Check yesterday’s Inbox and Archive indexes.',true)+bubble('I’ll compare the two local snapshots.',false)+earlier(s.open)+bubble('I found 42 in Inbox and 18 in Archive.',false)+bubble('Does that include completed items?',true):''}
        ${messages.map((t,k)=>bubble(t,k%2)).join('')}</div>
      </div>${readerMarks()}</div>
      ${pill('latest','Jump to latest '+i('arrowdown',14),'tertiary')}</div>`,'framed')
  },
  bind(s,{get,after,draw}){
    const scroll=get('.history'),detail=get('details'),jump=get('[data-do=latest]')
    if(detail)detail.ontoggle=()=>{s.open=detail.open}
    if(s.index===1)after(1200,()=>{
      const anchor=get('.entries>.entry'),offset=anchor.offsetTop-scroll.scrollTop
      s.index=0
      draw('.history','Earlier messages loaded above the current message.')
      const reader=get('.history'),items=reader.querySelectorAll('.entries>.entry')
      reader.scrollTop=items[2].offsetTop-offset;s.position=reader.scrollTop
    })
    return observeReader(scroll,s,above=>{jump.style.visibility=above?'visible':'hidden'})
  },
  click(s,key,{get,draw,focus}){
    if(key==='retry'){s.index=1;draw('.history')}
    if(key==='latest'){get('.history').scrollTop=get('.history').scrollHeight;focus('.history')}
  }
}
export const requests={questionnaire,'permission-review':review,'message-history':messageHistory}
