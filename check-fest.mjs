
import {createServer} from 'node:http'
import {readFileSync,mkdtempSync} from 'node:fs'
import {tmpdir,homedir} from 'node:os'
import assert from 'node:assert/strict'
const temp=mkdtempSync(tmpdir()+'/igcheck-')
process.env.USERPROFILE=temp
assert.equal(homedir(),temp)
const {festival}=await import('./festival.ts')
let server
festival({middlewares:{use(_,fn){server=createServer(fn)}}})
server.listen(0,'127.0.0.1')
await new Promise(resolve=>server.once('listening',resolve))
const origin='http://127.0.0.1:'+server.address().port
let cookie=''
async function send(action,body={},status=200){
 const r=await fetch(origin,{method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify({action,...body})})
 assert.equal(r.status,status)
 cookie=r.headers.get('set-cookie')?.split(';')[0]||cookie
 return r.json()
}
try{
const data={name:'Test User',college:'Test College',email:'test@example.org',event:2}
const {entry}=await send('register',data)
await send('register',data,409)
await send('status',{},401)
assert.equal((await send('view')).entries,null)
await send('login',{password:readFileSync(temp+'/.ignition27/admin.txt','utf8')})
await send('status',{id:entry.id,status:'Confirmed'})
await send('edit',{event:2,day:8,time:'12:30',venue:'Lab',rules:'rules',description:'robot',open:false})
await send('logout')
assert.equal((await send('lookup',entry)).entry.status,'Confirmed')
assert.equal((await send('view')).info[2].day,8)
await send('register',{...data,email:'other@example.org'},400)
console.log('Passed')
}finally{server.close()}

