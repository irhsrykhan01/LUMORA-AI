"use client";
import {useEffect,useMemo,useRef,useState,type FormEvent,type KeyboardEvent} from "react";
import {ArrowUp,BookOpen,Check,ChevronDown,Code2,Copy,FileText,History,Menu,MessageCircle,Moon,PanelLeftClose,Plus,Search,Settings2,Sparkles,Sun,WandSparkles,X,Zap} from "lucide-react";
type Message={id:string;role:"user"|"assistant";content:string};
type Chat={id:string;title:string;messages:Message[];updatedAt:number};
const starters=[
{icon:BookOpen,title:"Belajar sesuatu",desc:"Pahami topik dengan sederhana",prompt:"Bantu aku memahami suatu topik dengan penjelasan sederhana dan contoh."},
{icon:Code2,title:"Buat kode",desc:"Bangun atau perbaiki program",prompt:"Bantu aku merancang aplikasi dan jelaskan implementasinya."},
{icon:WandSparkles,title:"Cari ide kreatif",desc:"Kembangkan ide baru",prompt:"Berikan beberapa ide kreatif yang unik untuk aku kembangkan."},
{icon:FileText,title:"Tulis sesuatu",desc:"Rapikan tulisan dan gagasan",prompt:"Bantu aku menyusun tulisan yang jelas, menarik, dan terstruktur."}
];
const uid=()=>Math.random().toString(36).slice(2,10);
export default function Home(){
const [chats,setChats]=useState<Chat[]>([]),[activeId,setActiveId]=useState<string|null>(null),[input,setInput]=useState(""),[dark,setDark]=useState(false),[sidebar,setSidebar]=useState(true),[mobile,setMobile]=useState(false),[mode,setMode]=useState<"standard"|"advanced">("standard"),[modelMenu,setModelMenu]=useState(false),[search,setSearch]=useState(""),[busy,setBusy]=useState(false),[toast,setToast]=useState("");
const inputRef=useRef<HTMLTextAreaElement>(null),bottomRef=useRef<HTMLDivElement>(null);
useEffect(()=>{try{const s=localStorage.getItem("lumora-chats");if(s)setChats(JSON.parse(s));setDark(localStorage.getItem("lumora-theme")==="dark");}catch{}},[]);
useEffect(()=>{localStorage.setItem("lumora-chats",JSON.stringify(chats));},[chats]);
useEffect(()=>{document.documentElement.dataset.theme=dark?"dark":"light";localStorage.setItem("lumora-theme",dark?"dark":"light");},[dark]);
const active=chats.find(c=>c.id===activeId)||null;
const visible=useMemo(()=>chats.filter(c=>c.title.toLowerCase().includes(search.toLowerCase())).sort((a,b)=>b.updatedAt-a.updatedAt),[chats,search]);
useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth"});},[active?.messages,busy]);
function notify(s:string){setToast(s);window.setTimeout(()=>setToast(""),2200);}
function update(id:string,messages:Message[]){setChats(p=>p.map(c=>c.id===id?{...c,messages,updatedAt:Date.now()}:c));}
function fresh(){setActiveId(null);setInput("");setMobile(false);inputRef.current?.focus();}
async function send(text=input){
const content=text.trim();if(!content||busy)return;setInput("");
const user:Message={id:uid(),role:"user",content},id=active?.id||uid(),previous=active?.messages||[],next=[...previous,user];
if(active)update(id,next);else{setChats(p=>[{id,title:content.length>42?content.slice(0,42)+"…":content,messages:next,updatedAt:Date.now()},...p]);setActiveId(id);}
setBusy(true);
try{const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode,messages:next.map(m=>({role:m.role,content:m.content}))})});const data=await res.json();if(!res.ok)throw new Error(data.error||"Permintaan gagal.");update(id,[...next,{id:uid(),role:"assistant",content:data.answer}]);}
catch(e){update(id,[...next,{id:uid(),role:"assistant",content:"⚠️ "+(e instanceof Error?e.message:"Terjadi kesalahan.")}]);}
finally{setBusy(false);inputRef.current?.focus();}
}
function submit(e:FormEvent){e.preventDefault();void send();}
function keydown(e:KeyboardEvent<HTMLTextAreaElement>){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();void send();}}
async function copy(text:string){try{await navigator.clipboard.writeText(text);notify("Teks disalin");}catch{notify("Gagal menyalin");}}
function remove(id:string){setChats(p=>p.filter(c=>c.id!==id));if(activeId===id)setActiveId(null);notify("Percakapan dihapus");}
const empty=!active||active.messages.length===0;
return <main className="app-shell">
{mobile&&<button className="scrim" onClick={()=>setMobile(false)} aria-label="Tutup menu"/>}
<aside className={"sidebar "+(sidebar?"":"collapsed")+(mobile?" mobile-open":"")}>
<div className="side-head"><a className="brand" href="/"><span className="brand-icon"><Sparkles size={18}/></span><span>LUMORA <b>AI</b></span></a><button className="icon-btn collapse-btn" onClick={()=>setSidebar(!sidebar)} aria-label="Toggle sidebar"><PanelLeftClose size={18}/></button><button className="icon-btn mobile-close" onClick={()=>setMobile(false)} aria-label="Close"><X size={18}/></button></div>
<button className="new-chat" onClick={fresh}><Plus size={17}/>{sidebar&&<><span>New chat</span><kbd>⌘ K</kbd></>}</button>
{sidebar&&<><div className="nav-group"><div className="label">WORKSPACE</div><button className="nav-link active"><MessageCircle size={16}/>AI Assistant</button><button className="nav-link" onClick={()=>notify("Explore tools akan hadir di pembaruan berikutnya.")}><WandSparkles size={16}/>Explore tools<span className="soon">Soon</span></button><button className="nav-link" onClick={()=>notify("Workspace akan hadir di pembaruan berikutnya.")}><FileText size={16}/>My workspace<span className="soon">Soon</span></button></div>
<div className="history"><div className="history-title"><span className="label">RECENT CHATS</span><History size={14}/></div><div className="search-box"><Search size={14}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search conversations"/></div><div className="history-list">{visible.length===0?<p className="history-empty">Your conversations will appear here.</p>:visible.map(c=><div className={"history-item "+(activeId===c.id?"selected":"")} key={c.id}><button onClick={()=>{setActiveId(c.id);setMobile(false);}}><MessageCircle size={14}/><span>{c.title}</span></button><button className="delete-chat" onClick={()=>remove(c.id)} aria-label="Delete"><X size={13}/></button></div>)}</div></div></>}
<div className="side-bottom"><div className="profile"><div className="avatar">L</div>{sidebar&&<div className="profile-info"><b>Guest User</b><small>Personal workspace</small></div>}<button className="icon-btn theme-btn" onClick={()=>setDark(!dark)} aria-label="Theme">{dark?<Sun size={16}/>:<Moon size={16}/>}</button></div>{sidebar&&<p className="tagline">Your AI. Your Possibilities.</p>}</div>
</aside>
<section className="main">
<header className="topbar"><div className="crumb"><button className="icon-btn mobile-menu" onClick={()=>setMobile(true)}><Menu size={19}/></button><span>Workspace</span><i>/</i><b>{empty?"New conversation":"AI Assistant"}</b></div><div className="top-actions"><span className="ready"><i/>Gemini ready</span><button className="icon-btn desktop-theme" onClick={()=>setDark(!dark)} aria-label="Theme">{dark?<Sun size={18}/>:<Moon size={18}/>}</button><button className="icon-btn" onClick={()=>notify("Pengaturan akan segera tersedia.")} aria-label="Settings"><Settings2 size={18}/></button></div></header>
<div className={"scroll-area "+(empty?"welcome-area":"")}>
{empty?<div className="welcome"><div className="hero-mark"><span><Sparkles size={26}/></span><i/><i/></div><div className="eyebrow"><span/> YOUR PERSONAL AI SPACE</div><h1>Ideas start here.<br/><em>Let's make them happen.</em></h1><p className="intro">A little curiosity can take you anywhere. Ask, create, learn, or explore — Lumora is ready when you are.</p><div className="starter-grid">{starters.map(({icon:Icon,title,desc,prompt})=><button className="starter" key={title} onClick={()=>{setInput(prompt);inputRef.current?.focus();}}><span className="starter-icon"><Icon size={18}/></span><span className="starter-copy"><b>{title}</b><small>{desc}</small></span><ArrowUp size={14} className="starter-arrow"/></button>)}</div></div>
:<div className="conversation"><div className="conversation-head"><span><Sparkles size={13}/> LUMORA AI</span><h2>{active.title}</h2></div>{active.messages.map(m=><article className={"message "+m.role} key={m.id}><div className="message-avatar">{m.role==="assistant"?<Sparkles size={15}/>:"Y"}</div><div className="message-main"><b>{m.role==="assistant"?"Lumora":"You"}</b><p>{m.content}</p>{m.role==="assistant"&&<button className="copy-btn" onClick={()=>void copy(m.content)}><Copy size={13}/> Copy</button>}</div></article>)}{busy&&<div className="thinking"><span className="thinking-icon"><Sparkles size={14}/></span><div className="dots"><i/><i/><i/></div><small>Lumora is thinking</small></div>}<div ref={bottomRef}/></div>}
</div>
<div className="composer-wrap"><form className="composer" onSubmit={submit}><textarea ref={inputRef} rows={1} value={input} onChange={e=>setInput(e.target.value)} onKeyDown={keydown} maxLength={8000} placeholder="Message Lumora..."/><div className="composer-bottom"><div className="composer-left"><button type="button" className={"model-btn "+(mode==="advanced"?"advanced":"")} onClick={()=>setModelMenu(!modelMenu)}><Zap size={13}/>{mode==="advanced"?"Advanced":"Flash-Lite"}<ChevronDown size={13}/></button>{modelMenu&&<div className="model-pop"><button type="button" onClick={()=>{setMode("standard");setModelMenu(false);}}><b><Zap size={14}/> Flash-Lite</b><small>Default · lower usage</small>{mode==="standard"&&<Check size={14}/>}</button><button type="button" onClick={()=>{setMode("advanced");setModelMenu(false);}}><b><Sparkles size={14}/> Advanced Flash</b><small>For complex tasks</small>{mode==="advanced"&&<Check size={14}/>}</button></div>}<small className="hint">Shift + Enter for new line</small></div><button className="send" type="submit" disabled={!input.trim()||busy} aria-label="Send"><ArrowUp size={18}/></button></div></form><p className="disclaimer">Lumora can make mistakes. Check important information. · Powered by Gemini</p></div>
</section>{toast&&<div className="toast"><Check size={14}/>{toast}</div>}
</main>;
}