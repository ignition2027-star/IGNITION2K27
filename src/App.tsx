import { useEffect, useState } from 'react';
import { CalendarDays, Settings, FileText, Mail, Camera, Landmark, Menu, X, ChevronRight } from 'lucide-react';
import './App.css';

const events=[['Innovation Arena','Technical','innovation-arena'],['Skill Forge','Technical','skill-forge'],['Robo Rush','Robotics','robo-rush'],['Game Grid','Programming','game-grid'],['Idea Pitch','Innovation','idea-pitch'],['Cineverse','Design','cineverse'],['Brain Battle','Fun','brain-battle'],['Instant Thrills','Fun','instant-thrills']] as const;
function Art({asset,className='',label}:{asset:string,className?:string,label:string}){return <img src={`/generated/${asset}.png`} alt={label} className={`art ${className}`} decoding="async"/>}
type Entry={id:string,email:string,name:string,college:string,event:number,status:string}
type Info={day:number,time:string,venue:string,rules:string,description:string,open:boolean}
const descriptions=['Present an engineering prototype and demonstrate the problem it solves.','Test your workshop skills in a practical fabrication challenge.','Design and build a robot to complete a series of tasks.','Compete in a gaming tournament that rewards timing and teamwork.','Pitch an original solution and explain how you would build it.','Tell a story through a short film, from framing to final cut.','Plan your moves and outplay your opponent at the chessboard.','Take on timed challenges that test speed and precision.']
function defaults(i:number):Info{return {day:[0,1,2,4].includes(i)?7:8,time:'',venue:'',rules:'Detailed rules will be announced shortly.',description:descriptions[i],open:true}}
export default function App(){
const [page,setPage]=useState(location.hash.slice(1)||'home'),[category,setCategory]=useState('All Events'),[selected,setSelected]=useState(2),[day,setDay]=useState(7),[menu,setMenu]=useState(false),[loading,setLoading]=useState(!sessionStorage.getItem('ignition-loaded'));const [info,setInfo]=useState<Info[]>([]),[rows,setRows]=useState<Entry[]|null>(null),[ticket,setTicket]=useState<Entry|null>(null)
const [error,setError]=useState(''),[notice,setNotice]=useState(''),[busy,setBusy]=useState(false),[search,setSearch]=useState(''),[edit,setEdit]=useState(0),[filter,setFilter]=useState('All')
const details=(i:number)=>info[i]??defaults(i)
async function request(action:string,fields:object={}){
 setBusy(true);setError('');setNotice('')
 try{
 const response=await fetch('/api/fest',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields})})
 const result=await response.json()
 if(!response.ok){if(response.status===401)setRows(null);setError(result.error);return}
 if(result.info){setInfo(result.info);setRows(result.entries)}
 if(result.entry)setTicket(result.entry)
 if(action==='edit'||action==='status')setNotice('Changes saved.')
 }catch{setError('Festival server unavailable. Please retry.')}finally{setBusy(false)}
}
useEffect(()=>{const timer=setTimeout(()=>void request('view'),0);return()=>clearTimeout(timer)},[page])
const filtered=rows?.filter(r=>(filter==='All'||r.status===filter)&&[r.id,r.email,r.name,r.college,events[r.event][0]].join(' ').toLowerCase().includes(search.toLowerCase()))??[]
function exportList(){
 const csv=[['ID','Name','Email','College','Event','Status'],...filtered.map(r=>[r.id,r.name,r.email,r.college,events[r.event][0],r.status])].map(line=>line.map(v=>'"'+v.replace(/^([\s=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));link.download='ignition-registrations.csv';link.click();URL.revokeObjectURL(link.href)
}
useEffect(()=>{const timer=setTimeout(()=>{setLoading(false);sessionStorage.setItem('ignition-loaded','true')},1300);const change=()=>{setTicket(null);setNotice("");setError("");setPage(location.hash.slice(1)||'home');setMenu(false);window.scrollTo(0,0)};window.addEventListener('hashchange',change);return()=>{clearTimeout(timer);window.removeEventListener('hashchange',change)}},[]);
const register=()=>{setMenu(false);setTicket(null);location.hash='register'};const event=events[selected];
return <><header><a className="brand" href="#home" aria-label="IGNITION home"><img className="nav-emblem" src="/branding/ignition-mechanical-transparent.png" alt="IGNITION"/></a><i className="divider"/><button className="menu" aria-label="Toggle navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button><nav onClick={()=>setMenu(false)} className={menu?'expanded':''}>{['home','events','schedule','about','contact'].map(p=><a className={page===p||(page==='detail'&&p==='events')?'active':''} href={`#${p}`} key={p}>{p}</a>)}<button className="button small" onClick={register}><span>Register</span></button></nav></header><main><div className="gear g1"/><div className="gear g2"/><div className="gear g3"/><div className="gear g4"/>
{loading?<section className="loader"><div className="loader-partners"><Landmark/><strong>ANITS</strong><span/><img className="pragnotsav-logo" src="/branding/pragnotsav-transparent.png" alt="Pragnotsav — Celebrating Knowledge"/></div><img className="art loading-emblem" src="/branding/ignition-crimson-transparent.png" alt="IGNITION 2K27"/><p>INITIALIZING</p><div className="progress"><span/></div></section>:<>
{page==='home'&&<section className="hero"><div className="hero-copy"><p className="eyebrow">ANITS <i/> MECHANICAL ENGINEERING</p><h1 className="hero-brand-title"><img src="/branding/ignition-crimson-transparent.png" alt="IGNITION 2K27"/></h1><div className="date"><CalendarDays/>07–08 JANUARY 2027</div><p className="tagline">A national-level technical fest for the next generation of makers.</p><p className="hero-description">Build bold ideas. Take on new challenges.<br/>Bring your engineering spirit to life.</p><div className="actions"><button className="button" onClick={register}><span>REGISTER NOW</span><ChevronRight size={19} aria-hidden="true"/></button><a className="explore-link" href="#events"><span>EXPLORE EVENTS</span><span aria-hidden="true">⟶</span></a></div></div><div className="mascot-stage"><div className="technical-grid"/><Art asset="lion" className="lion" label="Red and gold mechanical lion mascot"/></div><div className="hero-meta"><div><strong>02</strong><span>DAYS OF INNOVATION</span></div><div><strong>08</strong><span>EVENTS TO EXPLORE</span></div><a href="#about" className="hero-organizer" aria-label="About ANITS and Pragnotsav"><span>UNDER</span><img className="pragnotsav-logo" src="/branding/pragnotsav-transparent.png" alt="Pragnotsav — Celebrating Knowledge"/></a></div></section>}
{page==='events'&&<section><h1 className="title">FIND YOUR CHALLENGE</h1><p className="subtitle">A diverse lineup of technical, creative and competitive events for innovators, makers and problem-solvers.</p><div className="filters">{['All Events','Technical','Design','Programming','Robotics','Innovation','Fun'].map(c=><button key={c} aria-pressed={category===c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div><div className="event-grid">{[0,1,3,2,4,5,6,7].map(i=>{const [name,cat,asset]=events[i];return (category==='All Events'||category===cat)&&<a className="card" key={name} href="#detail" onClick={()=>setSelected(i)}><Art asset={asset} label={name}/><div className="card-info"><h2>{name}{!details(i).open?' · Closed':''}</h2></div></a>})}</div></section>}
{page==='detail'&&<section><a className="breadcrumb" href="#events">Events <ChevronRight size={16}/><b>{event[0]}</b></a><div className="detail-grid"><Art asset={event[2]} className="detail-art" label={event[0]}/><div className="detail-copy"><h1 className="title">{event[0].toUpperCase()}</h1>{[{icon:Settings,title:'EVENT OVERVIEW',text:details(selected).description},{icon:FileText,title:'RULES',text:details(selected).rules},{icon:CalendarDays,title:'SCHEDULE',text:[details(selected).day+' January 2027',details(selected).time||'Time TBA',details(selected).venue||'Venue TBA'].join(' · ')}].map(({icon:Icon,title,text})=><div className="detail-row" key={title}><Icon/><div><h3>{title}</h3><p>{text}</p></div></div>)}<button className="button" onClick={()=>details(selected).open?register():location.hash='events'}><span>{details(selected).open?'REGISTER NOW':'VIEW OTHER EVENTS'}</span></button></div></div></section>}
{page==='schedule'&&<section><h1 className="title">EVENT SCHEDULE</h1><p className="subtitle">Plan your participation and make the most of the two-day tech fest.</p><div className="day-tabs">{[7,8].map(d=><button key={d} aria-pressed={day===d} className={`button ${day===d?'':'outline'}`} onClick={()=>setDay(d)}><span>0{d} JAN</span></button>)}</div><div className="schedule-grid">{[7,8].map(d=><div key={d} className={`schedule-card ${day===d?'chosen':''}`}><h2>0{d} JAN 2027</h2>{events.map((_,i)=>i).filter(i=>details(i).day===d).sort((a,b)=>(details(a).time||"99").localeCompare(details(b).time||"99")).map(i=><a href="#detail" key={i} onClick={()=>setSelected(i)}><strong>{events[i][0]}</strong><span>{details(i).time||'Time TBA'} {details(i).venue}</span></a>)}</div>)}</div></section>}
{(page==='about'||page==='contact')&&<section className="about"><div className="about-copy"><h1 className="title">ENGINEERED<br/>FOR INNOVATION.</h1><p>IGNITION 2K27 is the national-level two-day tech fest of the Department of Mechanical Engineering, ANITS, organized under Pragnotsav. It brings together innovators, engineers and creators from across colleges to compete, collaborate and showcase cutting-edge ideas, technical skills and creativity.</p><div className="partners"><div><Landmark/>ANITS</div><div><Settings/><span>Mechanical<br/>Engineering</span></div><div className="organizer-brand"><img className="pragnotsav-logo" src="/branding/pragnotsav-transparent.png" alt="Under Pragnotsav — Celebrating Knowledge"/></div></div></div><div className="contact"><Art asset="machining" className="campus" label="CNC milling machine machining a metal component"/><h2 className="title">CONTACT</h2><a href="mailto:ignition.mech@anits.edu.in"><Mail/>ignition.mech@anits.edu.in</a><a href="https://www.instagram.com/ignition_2k27/" target="_blank" rel="noreferrer"><Camera/>@ignition_2k27</a><a className="button small" href="mailto:ignition.mech@anits.edu.in"><span>GET IN TOUCH</span></a></div></section>}

{['register','lookup','admin'].includes(page)&&<section className="portal">
<div className="toolbar"><h1 className="title">{page==='admin'?'FESTIVAL ADMIN':page==='lookup'?'MY REGISTRATION':'REGISTER FOR IGNITION'}</h1>
{page==='admin'&&rows&&<button onClick={()=>request('logout')}>Sign out</button>}</div>
{page!=='admin'&&<div className="split">
<div><p className="gold">07–08 JANUARY 2027</p><h2>ANITS · Mechanical Engineering</h2>
<p>Save your registration ID to check your status. Registration requests are reviewed by the organizers.</p>
<a href={page==='lookup'?'#register':'#lookup'}>{page==='lookup'?'Register for an event':'Find my registration'} →</a></div>
{ticket?<article className="panel"><small>{ticket.status}</small><h2>{events[ticket.event][0]}</h2><p>{ticket.name} · {ticket.college}</p><p>{details(ticket.event).day} January · {details(ticket.event).time||'Time TBA'} · {details(ticket.event).venue||'Venue TBA'}</p><label>Registration ID<input readOnly value={ticket.id} onFocus={e=>e.target.select()}/></label><button onClick={()=>window.print()}>Print / Save PDF</button> <button onClick={()=>setTicket(null)}>Done</button></article>:
<form key={page} className="panel" onSubmit={e=>{e.preventDefault();request(page,{...Object.fromEntries(new FormData(e.currentTarget)),event:selected})}}>
{page==='register'?<>
<label>Event<select value={selected} onChange={e=>setSelected(Number(e.target.value))}>{events.map(([name],i)=><option value={i} key={name}>{name}{details(i).open?'':' — Closed'}</option>)}</select></label>
<label>Full name<input required name="name" autoComplete="name" minLength={2} maxLength={100}/></label>
<label>College<input required name="college" minLength={2} maxLength={100}/></label></>:<label>Registration ID<input required name="id"/></label>}
<label>Email address<input required type="email" name="email" autoComplete="email"/></label>
<button className="button" disabled={busy||page==='register'&&!details(selected).open}>{page==='lookup'?'CHECK STATUS':details(selected).open?'SUBMIT REGISTRATION':'REGISTRATION CLOSED'}</button>
</form>}</div>}
{page==='admin'&&(!rows?<form className="panel login" onSubmit={e=>{e.preventDefault();request('login',Object.fromEntries(new FormData(e.currentTarget)))}}>
<label>Organizer access key<input name="password" type="password" required autoComplete="current-password"/></label><button className="button" disabled={busy}>SIGN IN</button></form>:<>
<div className="metrics">{['All','Pending','Confirmed','Checked in','Cancelled'].map(s=><button key={s} aria-pressed={filter===s} onClick={()=>setFilter(s)}>{s}<b>{rows.filter(r=>s==='All'||r.status===s).length}</b></button>)}</div>
<div className="workspace"><div className="panel"><h2>Registrations</h2>
<div className="toolbar"><input type="search" aria-label="Search registrations" placeholder="Name, college, event or ID" value={search} onChange={e=>setSearch(e.target.value)}/><button onClick={()=>request('view')}>Refresh</button><button disabled={!filtered.length} onClick={exportList}>Export CSV</button></div>
{!filtered.length&&<p>{rows.length?'No matching registrations.':'New registrations will appear here.'}</p>}
{filtered.map(r=><div className="record" key={r.id}><div><strong>{r.name}</strong> · {events[r.event][0]}<p>{r.email} · {r.college}</p><small>{r.id}</small></div><select aria-label={'Status for '+r.name} disabled={busy} value={r.status} onChange={e=>request('status',{id:r.id,status:e.target.value})}>{['Pending','Confirmed','Checked in','Cancelled'].map(s=><option key={s}>{s}</option>)}</select></div>)}</div>
<form className="panel" key={edit} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);request('edit',{...Object.fromEntries(f),event:edit,day:Number(f.get('day')),open:f.has('open')})}}>
<h2>Event settings</h2><label>Event<select value={edit} onChange={e=>{setEdit(Number(e.target.value));setNotice('')}}>{events.map(([name],i)=><option key={name} value={i}>{name}</option>)}</select></label>
<label>Day<select name="day" defaultValue={details(edit).day}><option value="7">07 January</option><option value="8">08 January</option></select></label>
<label>Start time (IST)<input type="time" name="time" defaultValue={details(edit).time}/></label>
<label>Venue<input name="venue" maxLength={80} defaultValue={details(edit).venue}/></label>
<label>Overview<textarea required name="description" defaultValue={details(edit).description} maxLength={1500}/></label>
<label>Rules<textarea required name="rules" defaultValue={details(edit).rules} maxLength={1500}/></label>
<label><input type="checkbox" name="open" defaultChecked={details(edit).open}/> Accept registrations</label>
<button className="button" disabled={busy}>SAVE CHANGES</button></form></div></>)}
{(error||notice)&&<p className="feedback" role="status">{error||notice}</p>}
</section>}
{!['home','events','detail','schedule','about','contact','admin','lookup','register'].includes(page)&&<section><a href="#home">Return home</a></section>}
</>}</main><footer><a href="#home">IGNITION 2K27</a><a href="#lookup">My registration</a><a href="#contact">Contact</a><a href="#admin">Admin</a></footer></>}

