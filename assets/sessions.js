// Fictional, per-example sessions shared by the roster, picker and conversation.
export const agents=[
  {id:'robin',name:'Robin',sessions:[
    {id:'design',title:'Design',action:'Review typography',state:'busy',model:'Swift',progress:[5,8],
      messages:['I’m reviewing the typography in the release notes.','Start with the section titles.','The headings use three sizes. I’m checking them against the text styles.']},
    {id:'iconography',title:'Iconography',action:'Check toolbar icons',state:'busy',model:'Swift',progress:[2,6],
      messages:['I’ve compared the symbols across the toolbar.','Does each action have a label?','Pin and Close have labels. I’ll check the rest.']},
    {id:'palette',title:'Color review',action:'Compare focus outlines',state:'moon',
      messages:['The field stays neutral when editing.','Check the compact field too.','Both sizes use the same inset stroke.']}
  ]},
  {id:'iris',name:'Iris',sessions:[
    {id:'writing',title:'Writing',action:'Read the release notes',state:'hand',
      messages:['The shortcuts and settings updates are ready for review.','Check the release notes for missing changes.','I can compare the draft with our list of changes. Where should I start?','Start with keyboard shortcuts.','I found the draft in Notes.']},
    {id:'accounts',title:'Accounts',action:'Update the account list',state:'busy',model:'Swift',progress:[3,7],
      messages:['I’m checking the sample accounts.','Keep the list in alphabetical order.','I’ll use the display names and keep the groupings.']},
    {id:'redesign',title:'Dashboard redesign',action:'Check search behavior',state:'moon',
      messages:['The search returns sessions by title and activity.','What happens with no matches?','The query stays visible so it can be edited.']}
  ]},
  {id:'maya',name:'Maya',sessions:[
    {id:'engineering',title:'Engineering',action:'Check the latest build',state:'busy',
      messages:['I’m checking the latest build.','Can you include the keyboard pass?','Yes. I’ll start with focus order and the return path.']},
    {id:'release',title:'Release checks',action:'Validate window sizes',state:'busy',progress:[4,9],
      messages:['I’ve checked the large display.','Try the smallest window size next.','I’m checking the sidebar and the form rows together.']},
    {id:'shortcuts',title:'Shortcuts',action:'Test keyboard navigation',state:'moon',model:'Swift',
      messages:['Each session row is a single focus stop.','Where does Back land?','It returns to the selected row.']}
  ]}
]
export const byAgent=id=>agents.find(a=>a.id===id)||agents[0]
export const bySession=(agent,id)=>agent.sessions.find(p=>p.id===id)||agent.sessions[0]
export function activePair(s){
  const agent=byAgent(s.who)
  return [agent,bySession(agent,s.session)]
}
export const totalSessions=agents.reduce((n,a)=>n+a.sessions.length,0)
