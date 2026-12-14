// Run after the Pages deployment completes. A 200 with a blank body is a failure.
import {readFileSync, readdirSync} from 'node:fs'
const root=new URL('../',import.meta.url)
const base=new URL('https://itsgracefrancia.github.io/AtopDesignSystem/')
function list(dir) {
  return readdirSync(new URL(dir,root),{withFileTypes:true}).flatMap(entry=>{
    if(entry.name.startsWith('.'))return []
    const name=dir+entry.name
    return entry.isDirectory()?list(name+'/'):[name]
  })
}
const publicFiles=['','index.html',...list('assets/'),...list('content/'),...list('licenses/')]
const checks=publicFiles.flatMap(path=>['gzip, deflate, br','identity'].map(encoding=>({path,encoding})))
let count=0
async function check({path,encoding}) {
  const source=readFileSync(new URL(path||'index.html',root))
  try{
    const response=await fetch(new URL(path,base),{
      headers:{'Accept-Encoding':encoding},redirect:'error',signal:AbortSignal.timeout(15000)
    })
    const data=Buffer.from(await response.arrayBuffer())
    if(!response.ok||!data.length||!data.equals(source)) {
      throw Error(`HTTP ${response.status}, ${data.length} bytes received, ${source.length} expected. Body must match this revision.`)
    }
    count++
  }catch(error){
    console.error(path||'/',encoding,error.message)
    process.exitCode=1
  }
}
for(let n=0;n<checks.length;n+=5)await Promise.all(checks.slice(n,n+5).map(check))
console.log(`${count} of ${checks.length} published responses matched, including the directory and direct homepage.`)
