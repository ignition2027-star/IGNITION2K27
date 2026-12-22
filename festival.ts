import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { homedir } from 'node:os'
import type { Connect } from 'vite'

const folder = homedir() + '/.ignition27'
const db = folder + '/festival.json'
const password = folder + '/admin.txt'
type Entry = { id:string, name:string, college:string, email:string, event:number, status:string }
type Info = {day:number,time:string,venue:string,rules:string,description:string,open:boolean}
type Data = {entries:Entry[], info:Info[]}
export function festival(server:{middlewares:Connect.Server}){
 mkdirSync(folder,{recursive:true,mode:0o700})
 if(!existsSync(password)) writeFileSync(password,randomUUID(),{mode:0o600})
 const sessions = new Map<string,number>()
 server.middlewares.use('/api/fest',async(req,res)=>{
  res.setHeader('Content-Type','application/json')
  res.setHeader('Cache-Control','no-store')
  function send(value:unknown,status=200){res.statusCode=status;res.end(JSON.stringify(value))}
  if(req.method!=='POST'||req.headers['content-type']!=='application/json'||!['http://127.0.0.1:'+req.headers.host?.split(':')[1],'http://localhost:'+req.headers.host?.split(':')[1]].includes(req.headers.origin||'')||req.headers.origin!=='http://'+req.headers.host)return send({error:'Use the local website.'},403)
  try{
   let body=''
   for await(const chunk of req){body+=chunk;if(body.length>12000)return send({error:'Request too large'},413)}
   const b=JSON.parse(body)
   const data:Data=existsSync(db)?JSON.parse(readFileSync(db,'utf8')):{entries:[],info:[]}
   const token=req.headers.cookie?.match(/(?:^|; )igsession=([^;]+)/)?.[1]||''
   const admin=(sessions.get(token)||0)>Date.now()
   const view=()=>({info:data.info,entries:admin?data.entries:null})
   if(b.action==='view')return send(view())
   if(b.action==='login'){
    if(b.password!==readFileSync(password,'utf8').trim())return send({error:'Incorrect admin key.'},401)
    const id=randomUUID()
    sessions.set(id,Date.now()+28800000)
    res.setHeader('Set-Cookie','igsession='+id+'; HttpOnly; SameSite=Strict; Path=/api/fest; Max-Age=28800')
    return send({...view(),entries:data.entries})
   }
   if(b.action==='logout'){sessions.delete(token);return send({info:data.info,entries:null})}
   const email=String(b.email||'').trim().toLowerCase()
   if(b.action==='lookup'){
    const entry=data.entries.find(e=>e.email===email&&e.id===b.id)
    return entry?send({entry}):send({error:'Check your email and registration ID.'},404)
   }
   const valid=Number.isInteger(b.event)&&b.event>=0&&b.event<8
   let entry:Entry|undefined
   if(b.action==='register'){
    if(!valid||data.info[b.event]?.open===false||!/^\S+@\S+\.\S+$/.test(email)||email.length>254||![b.name,b.college].every(v=>typeof v==='string'&&v.trim().length>=2&&v.length<=100))return send({error:'Check your details and event availability.'},400)
    if(data.entries.some(e=>e.email===email&&e.event===b.event&&e.status!=='Cancelled'))return send({error:'Already registered for this event. Use My registration to check your status.'},409)
    entry={id:randomUUID(),email,name:b.name.trim(),college:b.college.trim(),event:b.event,status:'Pending'}
    data.entries.unshift(entry)
   }else if(!admin)return send({error:'Sign in again to continue.'},401)
   else if(b.action==='edit'&&valid&&[7,8].includes(b.day)&&typeof b.open==='boolean'&&[b.time,b.venue,b.rules,b.description].every(v=>typeof v==='string'&&v.length<=1500)){
    data.info[b.event]={day:b.day,time:b.time,venue:b.venue,rules:b.rules,description:b.description,open:b.open}
   }else if(b.action==='status'&&['Pending','Confirmed','Checked in','Cancelled'].includes(b.status)){
    const row=data.entries.find(e=>e.id===b.id)
    if(!row)return send({error:'Registration missing'},404)
    if(b.status!=='Cancelled'&&data.entries.some(e=>e.id!==row.id&&e.email===row.email&&e.event===row.event&&e.status!=='Cancelled'))return send({error:'Another registration is active.'},409)
    row.status=b.status
   }else return send({error:'Invalid request'},400)
   writeFileSync(db+'.tmp',JSON.stringify(data),{mode:0o600})
   renameSync(db+'.tmp',db)
   send({...view(),entry})
  }catch{send({error:'Could not process request. Please retry.'},500)}
 })
}
