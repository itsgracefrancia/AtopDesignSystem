import {icon as i,escapeHTML as esc} from './icons.js'
import {pill,glyph,tag,traffic,specimen,receipt,disabled} from './example-kit.js'
import {bubble,composer} from './chat-parts.js'

const queue=index=>{
  const [label,symbol]=[['Upload interrupted','alert'],['Uploading…','busy'],['Uploaded','check'],['Upload cancelled','x']][index]
  return `<div class="transfer-queue">
    <div class="upload-card"><div class="upload-title"><span class="file-symbol">${i('file',18)}</span>
      <div>report.txt<small class="${index?'':'error'}">${i(symbol,13)}${label}</small></div></div>
      ${index<2?`<div class="upload-actions">${index===0?pill('retry','Retry','primary'):''}${pill('cancel','Cancel upload')}</div>`:''}
    </div>
    ${bubble('Review the summary, too.',true)}<small class="delivery">${index<2?'Waiting for upload':i('check',14)+' Delivered'}</small>
  </div>`
}
const transfer={
  labels:['Interrupted','Retrying','Delivered','Cancelled'],
  make:index=>({index}),
  part(){return specimen(300,queue(0))},
  render:s=>specimen(336,queue(s.index),'framed'),
  hint:s=>['Retry the file or cancel just the upload. The message waits in place.','Waiting for a simulated receipt.','The file arrived first. The message followed.','The upload stopped. The message was released.'][s.index],
  click(s,key,{draw,act}){s.index=key==='retry'?1:3;draw(s.index===1?act('cancel'):'[data-reset]')},
  bind(s,{after,draw}){if(s.index===1)after(1600,()=>{s.index=2;draw('[data-option="2"]')})}
}
const received=()=>`<div class="received-file">
  ${tag('open',`<span class="file-symbol">${i('file',16)}</span><span>Report.pdf<small>2 pages  ·  184 KB</small></span>`,'aria-description="Open preview" title="Open preview"')}
  ${glyph('more','More file actions','more',16)}
</div>`
function report(page){
  const [heading,description,percent,unit,values,how]=page===1?
    ['Launch time','Build 42 opened 0.27 seconds faster on average.','18%','faster launch',['1.50 s','1.23 s'],'We timed 20 cold starts on the same Mac. Each run began when the app opened and ended when the project was ready for input.']:
    ['Peak memory','Build 42 used 48 MB less memory at its peak.','12%','less peak memory',['400 MB','352 MB'],'We opened the same project 20 times on each build. We recorded the highest memory use during each launch and averaged the results.']
  return `<div class="report-page"><header><strong>FIELD　/　PERFORMANCE</strong><span>Build 41　/　Build 42</span></header>
    <b>${heading}</b>${description}<div class="report-data"><b>${percent}</b> ${unit}
    ${values.map((value,k)=>`<div>Build ${41+k}<span>${value}</span></div><div style="width:${k?100-parseInt(percent,10):100}%"></div>`).join('')}</div>
    <strong>How we measured</strong><p>${how}</p>
    <div class="report-footer">Build comparison<span>${page}　/　2</span></div></div>`
}
function documentWindow(s){
  return `<div role="group" aria-label="Independent file preview" class="document-shell">
    <div class="doc-head"><button data-do="close" aria-label="Close preview" title="Close preview">${traffic}</button>
    <b>${esc(s.file||'Report.pdf')}</b>${pill('save','Save As…','tertiary')}</div>
    ${s.file?`<div class="text-report">Weekly report<br><br>Summarize the latest results and flag any changes to the launch plan.</div>`:
      report(s.page)+`<div class="doc-pages">
        ${tag('previous',i('left',12),'class="glass" aria-label="Previous page" '+disabled(s.page===1))}
        <span aria-live="polite">Page ${s.page} of 2</span>
        ${tag('next',i('right',12),'class="glass" aria-label="Next page" '+disabled(s.page===2))}
      </div>`}
  </div>`
}
const preview={
  labels:['Conversation','Preview','Unavailable'],
  make:index=>({index,page:1}),
  part:()=>specimen(500,received()),
  hint:s=>['Open Report.pdf. Its conversation stays open above the preview.','Use the arrow keys to change pages. Escape returns to the file.','The file remains in the conversation. Try opening the preview again.'][s.index],
  render:s=>specimen(556,`<div class="preview-scene"><div class="surface file-source">${received()}
    ${s.menu?`<div class="file-commands">${tag('open','Open Preview')+tag('save','Save As…')}</div>`:''}
    ${s.index===2?`<div class="doc-error">Couldn’t open Report.pdf. ${pill('open','Try again')}</div>`:''}
    </div>${s.index===1?documentWindow(s):''}</div>`,'attached-preview'),
  key(s,e,{press}){
    if(e.key==='Escape'&&(s.menu||s.index===1))press(s.menu?'more':'close')
    if(s.index===1&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();press(e.key==='ArrowRight'?'next':'previous')}
  },
  click(s,key,{draw,act}){
    if(key==='more'){s.menu=!s.menu;draw(act(s.menu?'save':'more'));return}
    s.menu=false
    if(key==='save'){draw(act(s.index===1?'save':'more'),'Save As would open the macOS save panel. No file is written here.');return}
    if(key==='open'){s.index=1;draw(act('close'));return}
    if(key==='close'){s.index=0;draw(act('open'));return}
    s.page=key==='next'?2:1
    draw(act(s.page===2?'previous':'next'))
  }
}
const names=['Findings.txt','Notes.txt','Summary.txt','Review.txt','Locations.txt','Outline.txt','Design.txt']
const chip=(name,n,row)=>`<div class="attachment-chip ${row?'sample-item':''}">
    ${tag('read-'+n,i('file',row?16:13)+`<span>${name}</span>`,'aria-label="Preview '+name+', plain text"')}
    ${glyph('remove-'+n,'Remove '+name,'x',12)}</div>`
function attachmentBox(s){
  const width=s.width,limit=width>=490?3:width>=360?2:1
  const hidden=s.items.length-limit
  const invalid=s.index===3&&s.items.length
  const chips=`${invalid?`<p class="file-warning">${i('alert',14)}This session no longer accepts files. Remove them to send your message.</p>`:''}
    ${s.items.length?`<div class="attachment-strip">${s.items.slice(0,limit).map((name,n)=>chip(name,n,false)).join('')}
      ${hidden>0?pill('expand','+'+hidden+' more','tertiary','aria-expanded="'+s.expanded+'" aria-description="Review all attachments"'):''}
    </div>`:''}`
  const field=composer({text:s.draft,model:'Swift',multiline:true},'Iris')
    .replace('<div class="input-row">',chips+'<div class="input-row">')
    .replace(/data-act="(plus|send)"/g,'data-do="$1"')
    .replace('<textarea ','<textarea data-field="draft" ')
    .replace(/data-do="send" (?:disabled)?/,'data-do="send" '+disabled(invalid||(!s.items.length&&!s.draft.trim())))
  return `<div class="prompt-files">
    ${s.file?documentWindow(s):s.expanded?`<section class="attachment-tray" aria-label="Attachments">
    <div><b>Attachments</b><span>${s.items.length}</span>${glyph('close','Close attachments','x',11,'glass')}</div>
    <div class="chip-list">${s.items.map((name,n)=>chip(name,n,true)).join('')}</div></section>`:''}
    ${field}</div>`
}
const attachments={
  labels:['Seven files','Review','Compact','Unavailable'],
  make:index=>({index,items:names.slice(0,index===3?2:7),width:index===2?334:500,expanded:index===1,draft:'Use these files for the weekly report.'}),
  hint:()=> 'Select a filename to preview it. Remove files individually or use the plus button to add a sample.',
  part(){return specimen(500,attachmentBox(this.make(0)))},
  render:s=>specimen(s.width+36,s.sent?receipt('Message sent',s.sent):attachmentBox(s),'framed'),
  input(s,key,el,{get}){
    s.draft=el.value
    el.style.height='auto';el.style.height=Math.min(66,el.scrollHeight)+'px'
    get('[data-do=send]').disabled=!!(s.index===3&&s.items.length)||!(s.items.length||s.draft.trim())
  },
  key(s,e,{press}){
    if(e.key==='Escape'&&(s.file||s.expanded))press('close')
    if(e.key==='Enter'&&!e.shiftKey&&e.target.dataset.field==='draft'){e.preventDefault();press('send')}
  },
  click(s,key,{draw,say,act}){
    if(key==='save')return say('Save As would open a system panel. No file is saved.')
    if(key==='send'){
      s.sent=[s.draft.trim(),...s.items].filter(Boolean).join(' · ')
      draw('[data-reset]','Sample sent locally. Reset to start over.');return
    }
    if(key==='plus'){
      if(s.index===3)return say('This session no longer accepts files.')
      const extra=[...names,...Array.from({length:5},(_,k)=>'Report '+(k+8)+'.txt')].find(n=>!s.items.includes(n))
      if(s.items.length===12)return say('This sample includes up to 12 files.')
      s.items.push(extra);s.index=0;s.expanded=false;draw(act('plus'),extra+' added.');return
    }
    if(key==='expand'){s.expanded=true;draw('.chip-list button');return}
    if(key==='close'){
      if(s.file){const n=s.items.indexOf(s.file);s.file=null;draw((s.expanded?'.chip-list ':'')+act('read-'+n));return}
      s.expanded=false;draw(s.items.length>(s.width===500?3:1)?act('expand'):'.draft');return
    }
    const n=Number(key.split('-')[1])
    if(key.startsWith('read-')){s.file=s.items[n];draw(act('close'));return}
    if(key.startsWith('remove-')){
      const [removed]=s.items.splice(n,1)
      if(!s.items.length)s.expanded=false
      const last=Math.min(s.items.length-1,s.expanded?Infinity:s.width===500?2:0)
      draw(last<0?'.draft':(s.expanded?'.chip-list ':'')+act('remove-'+Math.min(n,last)),removed+' removed. '+s.items.length+' remaining.')
    }
  }
}
export const files={'file-transfer':transfer,'file-preview':preview,attachments}
