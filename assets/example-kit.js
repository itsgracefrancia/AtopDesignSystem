import {escapeHTML as esc,icon as i} from './icons.js'

export const pill=(key,label,tier='secondary',attrs='')=>
  `<button type="button" class="at-btn" data-do="${key}" data-tier="${tier}" ${attrs}>${label}</button>`
export const glyph=(key,label,role,size=16,cls='')=>
  `<button type="button" class="${cls}" data-do="${key}" title="${esc(label)}" aria-label="${esc(label)}">${i(role,size)}</button>`
export const tag=(key,text,attrs='')=>`<button type="button" data-do="${key}" ${attrs}>${text}</button>`
export const specimen=(width,content,kind='')=>({width,content,kind:'working-example '+kind,zoom:1})
export const count=(n,label)=>n+' '+label+(n===1?'':'s')
export const time=total=>Math.floor(total/60)+':'+String(total%60).padStart(2,'0')
export const receipt=(title,detail)=>`<div class="request-receipt" role="status">
    <span>${i('check',15)}</span><div><b>${esc(title)}</b><small>${esc(detail)}</small></div></div>`
export const traffic=`<span class="traffic" aria-hidden="true"><span></span><span></span><span></span></span>`
export const close=label=>glyph('close',label,'close',11,'glass')
export const disabled=flag=>flag?'disabled':''
export const pick=(label,key,value,items,off=false)=>`<label class="sample-picker"><span>${label}</span>
  <span class="sample-option"><select data-field="${key}" ${disabled(off)}>
    ${items.map(item=>`<option ${item===value?'selected':''}>${esc(item)}</option>`).join('')}
  </select>${i('open',13)}</span></label>`
