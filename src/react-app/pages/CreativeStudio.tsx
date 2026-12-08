import { useState, type CSSProperties } from "react";
import { ArrowUpRight, Music, Mic, Film, Image, Box, Workflow, Youtube } from 'lucide-react';

// Add your verified YouTube channel URLs and optional video IDs here.
const channels: { name: string; url: string; videoId?: string }[] = [];
const services = [
  { title: 'Music & vocals', description: 'Custom songs, instrumentals and vocal styles.', icon: Music, color: '#7650b5' },
  { title: 'Voiceovers', description: 'Narration, character voices and commercial scripts.', icon: Mic, color: '#167c91' },
  { title: 'Video production', description: 'Music videos, lyric videos and promotional films.', icon: Film, color: '#b44c79' },
  { title: 'Images & artwork', description: 'Cover art, thumbnails and product visuals.', icon: Image, color: '#4169a8' },
  { title: '3D production', description: 'Custom textures and finished material assets.', icon: Box, color: '#9a6538' },
  { title: 'Full media production', description: 'Coordinated visuals, voice and music.', icon: Workflow, color: '#5265a3' },
];
export default function CreativeStudio() {
  const [service, setService] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const selected = [...services, { title: "ComfyUI workflows", color: "#5265a3" }].find(s => s.title === service);
  const openOrder = (title: string) => { setService(title); setStatus("idle"); requestAnimationFrame(() => document.getElementById("order")?.scrollIntoView({ behavior: "smooth", block: "start" })); };
  const [brief, setBrief] = useState({title:"", content:"", reference:"", instructions:""});
  return <main className="min-h-screen bg-[#edf5fc] text-slate-900">
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
      <section className="overflow-hidden rounded-2xl bg-[#30205b] px-5 py-5 text-white sm:px-7 sm:py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-200">SonicResume Group · Creative Studio</p>
        <h1 className="mt-2 max-w-3xl text-2xl font-semibold tracking-tight sm:text-3xl">Bring your content to life.</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-violet-100">Custom music, voices, visuals and video for your brand, business or next creative project.</p>
        <div className="mt-3 flex flex-wrap gap-2"><a href="#services" className="rounded-lg bg-white px-4 py-2 font-semibold text-[#30205b]">Order media services</a>{channels.length > 0 && <a href="#portfolio" className="rounded-xl bg-white/10 px-6 py-3 font-semibold text-white">Explore our work</a>}</div>
      </section>
      <section id="services" className="scroll-mt-24 py-5"><h2 className="text-xl font-semibold tracking-tight">Order media services</h2><div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{services.map(({title,description,icon: Icon,color}) => <button type="button" key={title} onClick={() => openOrder(title)} aria-expanded={service === title} aria-controls="order" className={`flex items-start gap-3 p-3 rounded-xl bg-white text-left shadow-sm transition hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-700 ${service === title ? "ring-2 ring-offset-2" : ""}`} style={{ "--tw-ring-color": color } as CSSProperties}><div className="flex h-11 w-11 shrink-0 rounded-lg items-center justify-center" style={{backgroundColor:color}}><Icon size={22} strokeWidth={1.7} className="text-white" aria-hidden="true"/></div><div className="min-w-0"><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-xs leading-relaxed text-slate-600">{description}</p><span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold" style={{color}}>Order your own <ArrowUpRight size={16}/></span></div></button>)}</div></section>
      {selected && <section id="order" className="scroll-mt-24 mb-4 overflow-hidden rounded-2xl bg-white shadow-sm">
        <div className="px-4 py-3 text-white" style={{backgroundColor:selected.color}}><div className="flex items-center justify-between gap-4"><h2 className="text-lg font-semibold">Order {selected.title}</h2><button type="button" onClick={() => setService("")} className="rounded-lg bg-white/20 px-3 py-2 text-sm">Close</button></div><p className="mt-2 text-violet-100">Tell us what you want to create.</p></div>
        <form className="grid gap-3 p-4 md:grid-cols-2" onSubmit={async e => {
          e.preventDefault();
          if (status === "sending") return;
          setStatus("sending");
          try {
            const response = await fetch("https://formsubmit.co/ajax/lubeliafrag@gmail.com", {
              method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({ _subject: `Media order request: ${service}`, name, email, service, ...brief })
            });
            const result = await response.json();
            if (!response.ok || (result.success !== true && result.success !== "true")) throw new Error("Submission failed");
            setStatus("sent");
          } catch { setStatus("error"); }
        }}>
          <label className="grid gap-1 text-sm font-semibold">Your name<input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)} className="rounded-lg border border-slate-300 bg-slate-50 p-2 font-normal" /></label>
          <label className="grid gap-1 text-sm font-semibold">Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="rounded-lg border border-slate-300 bg-slate-50 p-2 font-normal" /></label>
          <label className="grid gap-1 text-sm font-semibold">Service<select className="rounded-lg border border-slate-300 bg-slate-50 p-2" value={service} onChange={e=>{setService(e.target.value);setStatus("idle");}}>{[...services, {title: "ComfyUI workflows"}].map(s=><option key={s.title}>{s.title}</option>)}</select></label>
          {([{key:'title',label:'Project title',placeholder:'Name your project'},{key:'reference',label:'YouTube or reference link',placeholder:'Paste a video or channel URL'},{key:'content',label:'Lyrics, script or written content',placeholder:'Paste your content here'},{key:'instructions',label:'Production instructions',placeholder:'Genre, voice, video style, duration, budget and deadline'}] as const).map(f=><label key={f.key} className={`grid gap-1 text-sm font-semibold ${f.key==='content'||f.key==='instructions'?'md:col-span-2':''}`}>{f.label}{f.key==='content'||f.key==='instructions'?<textarea rows={3} required={f.key==='instructions'} className="rounded-lg border border-slate-300 bg-slate-50 p-2 font-normal" placeholder={f.placeholder} value={brief[f.key]} onChange={e=>{setBrief(b=>({...b,[f.key]:e.target.value}));setStatus("idle");}}/>:<input required={f.key==='title'} className="rounded-lg border border-slate-300 bg-slate-50 p-2 font-normal" placeholder={f.placeholder} value={brief[f.key]} onChange={e=>{setBrief(b=>({...b,[f.key]:e.target.value}));setStatus("idle");}}/>}</label>)}
          <div className="md:col-span-2 rounded-xl bg-slate-100 p-4"><p className="text-sm text-slate-700">Submit your project details to request a quotation.</p><button type="submit" disabled={status === "sending" || status === "sent"} className="mt-4 rounded-lg px-5 py-3 font-semibold text-white disabled:opacity-60" style={{backgroundColor:selected.color}}>{status === "sending" ? "Submitting…" : status === "sent" ? "Request submitted" : "Submit order request"}</button>{status === "error" && <p role="alert" className="mt-3 text-sm text-red-700">Unable to submit your request. Please try again.</p>}{status === "sent" && <p role="status" className="mt-3 text-sm text-green-700">Your request has been accepted for processing.</p>}</div>
        </form>
      </section>}
      {channels.length > 0 && <section id="portfolio" className="scroll-mt-24 rounded-3xl bg-[#dfe9f8] p-7 sm:p-10"><div className="flex items-center gap-3"><Youtube className="text-red-600" size={32}/><h2 className="text-3xl font-semibold">Our productions</h2></div><p className="mt-3 text-slate-600">Explore our creative work and commission a production of your own.</p>{channels.length > 0 ? <div className="mt-6 grid gap-5 md:grid-cols-2">{channels.map(channel => <article key={channel.url} className="overflow-hidden rounded-xl bg-white">{channel.videoId && <iframe className="aspect-video w-full" src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(channel.videoId)}`} title={channel.name} loading="lazy" allowFullScreen/>}<div className="p-5"><h3 className="font-semibold">{channel.name}</h3><div className="mt-4 flex flex-wrap gap-5"><a className="font-semibold text-violet-800" href={channel.url} target="_blank" rel="noopener noreferrer">Watch on YouTube</a><button type="button" className="font-semibold text-violet-800" onClick={() => {setBrief(b=>({...b,reference:channel.url}));openOrder("Full media production");}}>Order your own</button></div></div></article>)}</div> : null}</section>}
      <section className="mt-3 flex flex-col justify-between gap-3 rounded-xl bg-white p-4 sm:flex-row sm:items-center"><div><h2 className="text-base font-semibold">ComfyUI production workflows</h2><p className="mt-2 text-sm text-slate-600">Explore digital media workflows and production services.</p></div><button type="button" onClick={() => openOrder("ComfyUI workflows")} className="inline-flex items-center gap-2 rounded-xl bg-violet-800 px-5 py-3 font-semibold text-white">Request a workflow <ArrowUpRight size={16}/></button></section>
    </div>
  </main>;
}