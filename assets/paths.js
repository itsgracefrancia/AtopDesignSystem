export const entryPath=entry=>entry.group==='Widgets'?'widgets/'+(entry.id==='agents'?'ai-agents':entry.id):'components/'+entry.id
export const widgetPath=w=>w.entry?'widgets/'+w.id:'widgets:widget-'+w.id
