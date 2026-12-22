// Each marker follows a real element in the chosen example, including at narrow widths.
// A point uses the top or bottom edge of the element and a fraction of its width.
const top=(selector,x=.5,shift=0)=>({selector,x,shift,above:true})
const bottom=(selector,x=.5,shift=0)=>({selector,x,shift,above:false})
const right=selector=>({selector,side:true})
export const anatomy={
  'setup-window':[top('.app-choices input'),top('.app-choices label',.2,18),bottom('.app-choices label:last-child input')],
  'file-transfer':[top('.upload-title small'),bottom('[data-do=retry]'),bottom('.transfer-queue .sample-bubble',.78)],
  'file-preview':[top('.file-symbol'),bottom('.received-file small'),top('[data-do=more]')],
  attachments:[top('[data-do=read-0]'),top('[data-do=remove-1]'),bottom('[data-do=expand]')],
  questionnaire:[top('.multi-form .sample-input',.18),right('.multi-form fieldset'),bottom('.send-row button')],
  'permission-review':[top('.review-heading b',.3),right('.permission-review li'),bottom('[data-do=approve]')],
  'message-history':[top('.history-actions summary',.14),right('.history-actions details div'),bottom('.history-actions>div',.14)],
  'widget-editing':[top('.mini-calendar .widget-minus'),bottom('.mini-calendar',.55),top('.mini-clock',.75)],
  'compact-utilities':[top('.compact-pair'),bottom('.camera'),top('.approval-badge')],
  'event-details':[top('.event-heading',.23),right('.join-call'),bottom('.event-card dl',.58)],
  'meeting-timer':[top('[data-do=upcoming]'),right('[data-do=pick-0]'),bottom('[data-do=pick-1]')],
  'meeting-alert':[top('.meeting-banner button:first-child svg'),bottom('.meeting-banner b'),top('[data-do=dismiss]')],
  'dashboard-setup':[top('.preset-options input'),right('.preset-options label:nth-child(2)'),bottom('.preset-options label:last-child',.25)],
  'app-configuration':[top('.app-outcome>div:first-child',.2),top('.app-outcome span'),bottom('[data-do=review]')],
  'display-placement':[top('[data-field=show]'),right('[data-field=built]'),bottom('[data-field=external]')],
  'calendar-access':[top('.access-tile b',.12),bottom('.access-recovery span'),bottom('[data-do=restore]')],
  clock:[top('.time-head b'),bottom('.timer-action'),bottom('[data-do=manage]')],
  'music-media':[top('.media-art'),top('.wave-bars'),bottom('.transport')],
  calendar:[top('.agenda-title b'),top('.all-day'),right('.agenda-row .now')],
  'session-sidebar':[top('.session-count',.3),right('.session-list button:first-of-type'),bottom('.session-list button:last-of-type')],
  'live-transcript':[top('.activity-list .activity:first-of-type',.16),right('.activity.issue'),bottom('.activity:last-of-type',.36)],
  'detached-window':[top('[data-act="toggle-sidebar"]'),bottom('[data-act=pin]'),top('[data-act=return]')],
  'window-tabs':[top('[role=tab]',.38),bottom('[role=tab][aria-selected=true]',.55),top('[data-act=close-tab]')],
  dropdown:[top('.n-title'),bottom('.n-popup .picked'),top('.n-arrows')],
  switch:[top('.n-title'),bottom('.n-toggle',.2),top('.n-toggle',.75)],
  slider:[top('.n-title'),bottom('.n-range'),top('output')],
  checkbox:[top('legend'),bottom('label:last-child input'),bottom('label:last-child span')],
  radio:[top('legend',.15),bottom('label:first-of-type'),bottom('label:last-child')],
  button:[top('.button-crop .at-btn:first-child'),bottom('.button-crop .at-btn:nth-child(2)'),top('.button-crop .at-btn:last-child')],
  question:[top('legend'),bottom('.answer-choice',.25),bottom('[data-submit]')],
  'collapsed-notch':[top('.cluster'),bottom('.camera'),top('.cluster[data-tone=failed] .extra')],
  'text-field':[top('.n-title'),bottom('input',.16),bottom('input',.95)],
  'text-area':[top('.n-title'),bottom('textarea',.16),bottom('textarea',.95)],
  menu:[top('.n-menu-label'),right('.n-popover button:nth-child(2)'),bottom('.n-popover button:last-child')],
  'form-row':[top('.n-title'),top('.n-toggle'),bottom('output')],
  shell:[top('.camera'),bottom('.peek'),top('.surface',.99)],
  dashboard:[bottom('.profile'),top('.cap-actions .glass'),bottom('[data-act=edit]')],
  'conversation-header':[top('[data-act=back]'),bottom('.identity small',.075),top('[data-act=more]')],
  glass:[top('.glass-row button:first-child svg'),bottom('.glass-row button:nth-child(3)'),top('.glass-row button:last-child')],
  pin:[top('[data-act=pin] svg',.35,-22),top('[data-act=pin]',.83,20),bottom('[data-act=pin]')],
  'view-all':[top('.view-all',.4,-15),top('.view-all svg',.55,12),bottom('.view-all')],
  avatar:[top('.sample-people .avatar',.5,-10),bottom('.sample-people .avatar',.3),top('.sample-people b',.5,10)],
  agents:[top('.widget-title strong'),bottom('.person:last-child .detail',.32),bottom('.person:last-child .row-act:last-child')],
  'agent-card':[top('.featured-identity b'),right('.widget>span:nth-child(2)'),bottom('.count',.82)],
  sessions:[top('.picker-title b'),top('[data-act=find]'),bottom('.session-cell.moon')],
  'session-row':[top('.session-cell>svg:first-child'),bottom('.session-cell>span:first-of-type'),top('.session-cell>svg:last-child')],
  'session-link':[bottom('.detail'),top('.person .row-act:last-child svg'),top('.identity b')],
  status:[top('.person .orange'),top('.identity .attention'),top('.identity b')],
  tasks:[top('.count svg'),bottom('.count',.17),top('.count',.37)],
  activity:[top('.updates>div:first-child time'),bottom('.updates>div:last-child .done'),top('.updates b')],
  history:[top('.entry',.15,-15),top('.entry',.75,10),bottom('.sample-bubble')],
  tracker:[top('.tracker button',.2),bottom('.tracker button span:not(.busy)'),top('.tracker button svg')],
  'quick-reply':[top('[data-act=back]'),top('.quick .entry',.75),bottom('.draft',.5)],
  composer:[top('[data-act=plus]'),bottom('.draft'),top('[data-act=send]')],
  focus:[bottom('.draft',.1),top('.message-field',.55),bottom('.input-row',.76)],
  model:[bottom('.draft',.5),top('.model'),bottom('.send')],
  hand:[top('.orange svg',.5,-10),bottom('.orange',.58),top('.identity b')],
  approval:[top('.request-title strong'),right('.request-title small'),bottom('.decisions',.72)],
  response:[top('.request-title strong'),right('.request-title small'),bottom('.decisions',.74)]
}
export const partExamples={
  agents:['agents',1], pin:['pin',1],status:['session-link',2],'session-link':['session-link',2],response:['response',4]
}

export function drawParts(frame){
  const diagram=frame.closest('[data-parts]')
  if(!diagram)return
  const svg=diagram.querySelector('.leaders')
  const {left,top:originY,width,height}=diagram.getBoundingClientRect()
  if(!width||!height)return
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
  const markers=anatomy[diagram.dataset.parts].map(({selector,x,shift,above,side},n)=>{
    const target=frame.querySelector(selector)
    if(!target)throw Error('Missing annotation target in '+diagram.dataset.parts+' '+selector)
    const box=target.getBoundingClientRect()
    if(side)return {n:n+1,x:box.right-left+4,y:box.top-originY+box.height/2,badgeX:width-18,side:true}
    const markerX=box.left-left+box.width*x
    const markerY=(above?box.top-3:box.bottom+3)-originY
    return {n:n+1,x:markerX,y:markerY,above,badgeX:clamp(markerX+shift,16,width-16)}
  })
  for(const above of [true,false]){
    const positions=markers.filter(m=>m.above===above).sort((a,b)=>a.x-b.x)
    for(let k=1;k<positions.length;k++)positions[k].badgeX=Math.max(positions[k].badgeX,positions[k-1].badgeX+34)
    let end=width-16
    for(const m of positions.reverse()){m.badgeX=Math.min(m.badgeX,end);end=m.badgeX-34}
  }
  svg.setAttribute('viewBox','0 0 '+width+' '+height)
  svg.innerHTML=markers.map(({n,x,y,above,badgeX,side})=>{
    const cy=side?y:above?24:height-24
    const joint=above?45:height-45
    const path=side?`M${badgeX} ${cy} H${x}`:`M${badgeX} ${cy} L${x} ${joint} V${y}`
    return `<g>
      <path class="line-shadow" d="${path}"/>
      <path class="line" d="${path}"/>
      <circle cx="${x}" cy="${y}" r="3.2"/>
      <rect x="${badgeX-10}" y="${cy-10}" width="20" height="20" rx="4"/>
      <text x="${badgeX}" y="${cy+4}" text-anchor="middle">${n}</text>
    </g>`
  }).join('')
}
