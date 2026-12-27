import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import AuthPanel from './components/AuthPanel.jsx';
import Dashboard from './components/Dashboard.jsx';
import SiteFooter from './components/SiteFooter.jsx';
import ToolAccessModal from './components/ToolAccessModal.jsx';
import { fetchCurrentUser, signOut } from './features/auth/authSlice.js';
import { ArrowDown, ArrowRight, AudioLines, Check, ChevronRight, Clapperboard, CloudUpload, Command, FileAudio, FileVideo, Menu, Mic2, Scissors, ShieldCheck, Sparkles, WandSparkles, Zap } from 'lucide-react';
import { api } from './services/api.js';

const tools = [
  { key: 'video-compressor', icon: FileVideo, name: 'Video compressor', detail: 'Shrink large files without sacrificing the moments that matter.', tag: 'VIDEO', available: true },
  { key: 'video-resizer', icon: Scissors, name: 'Video resizer', detail: 'Resize for Reels, Shorts, TikTok and every platform in between.', tag: 'VIDEO', available: true },
  { key: 'video-to-mp3', icon: FileAudio, name: 'Video to MP3', detail: 'Extract clean audio from your video files in a few clicks.', tag: 'VIDEO', available: true },
  { key: 'audio-enhancer', icon: AudioLines, name: 'Audio enhancer', detail: 'Clean up noisy recordings and bring voices forward.', tag: 'AUDIO', available: true },
  { key: 'audio-to-text', icon: Mic2, name: 'Audio to text', detail: 'Turn recordings and conversations into editable transcripts.', tag: 'AUDIO', available: false },
  { key: 'ai-subtitles', icon: WandSparkles, name: 'AI subtitles', detail: 'Automatic AI subtitles are planned for a future release.', tag: 'PLANNED', available: false },
  { key: 'creator-seo', icon: Sparkles, name: 'Creator SEO', detail: 'Find better titles, descriptions, tags and publishing angles.', tag: 'CREATOR', available: true },
  { key: 'thumbnail-maker', icon: Clapperboard, name: 'Thumbnail maker', detail: 'Build scroll-stopping thumbnail concepts for your next upload.', tag: 'CREATOR', available: true },
];

function App() {
  const [health, setHealth] = useState('checking');
  const [menuOpen, setMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState(null);
  const [guestMode, setGuestMode] = useState(false);
  const [selectedTool, setSelectedTool] = useState(null);
  const [accessTool, setAccessTool] = useState(null);
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  useEffect(() => { api.get('/health').then(() => setHealth('online')).catch(() => setHealth('offline')); }, []);
  useEffect(() => { dispatch(fetchCurrentUser()); }, [dispatch]);

  if (user) return <Dashboard initialTool={selectedTool} />;
  if (guestMode) return <Dashboard guestMode initialTool={selectedTool} onExitGuest={() => { setGuestMode(false); setSelectedTool(null); setAuthMode('login'); }} />;

  return <div className="min-h-screen overflow-hidden bg-ink text-white">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
      <a href="#home" className="flex items-center gap-2.5"><img src="/favicon.svg" alt="" className="h-9 w-9 rounded-xl"/><span className="font-display text-xl font-bold tracking-tight">creator<span className="text-accent">hub</span></span></a>
      <nav className="hidden items-center gap-8 text-sm text-zinc-400 md:flex"><a className="transition hover:text-white" href="#tools">Explore tools</a><a className="transition hover:text-white" href="#workflow">How it works</a><a className="transition hover:text-white" href="#pricing">Pricing</a></nav>
      <div className="hidden items-center gap-3 md:flex">{user ? <><span className="text-sm text-zinc-300">Hi, {user.name}</span><button onClick={() => dispatch(signOut())} className="rounded-full border border-white/15 px-4 py-2.5 text-sm text-zinc-300 hover:text-white">Sign out</button></> : <><button onClick={() => setAuthMode('login')} className="rounded-full px-4 py-2.5 text-sm text-zinc-300 transition hover:text-white">Sign in</button><button onClick={() => setAuthMode('register')} className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-lime-300">Get started <ArrowRight className="ml-1 inline" size={15}/></button></>}</div>
      <button aria-label="Toggle menu" className="rounded-lg border border-white/10 p-2 md:hidden" onClick={() => setMenuOpen(!menuOpen)}><Menu size={20}/></button>
      {menuOpen && <div className="absolute left-5 right-5 top-20 rounded-2xl border border-white/10 bg-panel p-5 shadow-2xl md:hidden"><div className="flex flex-col gap-4 text-sm text-zinc-300"><a href="#tools" onClick={() => setMenuOpen(false)}>Explore tools</a><a href="#workflow" onClick={() => setMenuOpen(false)}>How it works</a><a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing</a></div></div>}
    </header>

    <main id="home" className="relative z-[1]">
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-16 sm:px-8 md:grid-cols-[1.05fr_.95fr] md:pb-32 md:pt-24">
        <div><div className="mb-7 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/[0.07] px-3.5 py-2 text-xs font-semibold tracking-wide text-accent"><span className="h-1.5 w-1.5 rounded-full bg-accent"/> YOUR CREATOR WORKSPACE, REIMAGINED</div>
          <h1 className="max-w-3xl font-display text-5xl font-semibold leading-[1.04] tracking-[-.055em] sm:text-6xl lg:text-[76px]">Make content.<br/><span className="text-accent">Not busywork.</span></h1>
          <p className="mt-7 max-w-xl text-base leading-8 text-zinc-400 sm:text-lg">Everything you need to create, optimize and publish better content — in one calm, powerful workspace.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3"><a href="#tools" className="rounded-full bg-accent px-6 py-3.5 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:bg-lime-300">Explore all tools <ArrowRight className="ml-2 inline" size={16}/></a><a href="#workflow" className="rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/40">See how it works</a></div>
          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-zinc-500"><span className="flex items-center gap-2"><Check size={14} className="text-accent"/> Simple workflows</span><span className="flex items-center gap-2"><Check size={14} className="text-accent"/> Creator-first tools</span><span className="flex items-center gap-2"><Check size={14} className="text-accent"/> One workspace</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[550px]"><div className="absolute -inset-8 rounded-full bg-accent/[0.07] blur-3xl"/><div className="relative rounded-[28px] border border-white/10 bg-[#101014]/95 p-4 shadow-glow sm:p-5">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4"><div><div className="text-xs text-zinc-500">WORKSPACE / OVERVIEW</div><div className="mt-1 font-display text-lg font-semibold">Your creative space</div></div><div className="flex gap-1.5"><i className="h-2 w-2 rounded-full bg-red-400/70"/><i className="h-2 w-2 rounded-full bg-yellow-300/70"/><i className="h-2 w-2 rounded-full bg-accent/80"/></div></div>
          <div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"><div className="flex items-center justify-between text-zinc-500"><FileVideo size={17}/><span className="text-[10px]">VIDEO</span></div><div className="mt-5 text-sm font-semibold">Compress video</div><div className="mt-1 text-xs text-zinc-500">Smaller files. Same story.</div><div className="mt-4 h-1 rounded-full bg-white/10"><div className="h-1 w-2/3 rounded-full bg-accent"/></div></div><div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"><div className="flex items-center justify-between text-zinc-500"><AudioLines size={17}/><span className="text-[10px]">AUDIO</span></div><div className="mt-5 text-sm font-semibold">Enhance audio</div><div className="mt-1 text-xs text-zinc-500">Make every word clear.</div><div className="mt-4 flex h-3 items-center gap-1">{Array.from({length:22},(_,i)=><i key={i} className="w-1 rounded-full bg-accent/70" style={{height:`${20+Math.abs(Math.sin(i*1.7))*80}%`}}/>)}</div></div></div>
          <div className="mt-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4"><div className="flex items-center justify-between"><div className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={16} className="text-accent"/> AI creator studio</div><span className="rounded-full bg-accent/10 px-2.5 py-1 text-[10px] font-semibold text-accent">YOUR IDEAS, AMPLIFIED</span></div><div className="mt-4 grid grid-cols-3 gap-2"><div className="rounded-xl bg-[#1b1b20] p-3"><WandSparkles size={16} className="text-accent"/><div className="mt-3 text-[11px] font-medium">Subtitles</div></div><div className="rounded-xl bg-[#1b1b20] p-3"><Sparkles size={16} className="text-accent"/><div className="mt-3 text-[11px] font-medium">SEO & tags</div></div><div className="rounded-xl bg-[#1b1b20] p-3"><Clapperboard size={16} className="text-accent"/><div className="mt-3 text-[11px] font-medium">Thumbnails</div></div></div></div>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-accent/[0.07] px-4 py-3"><div className="flex items-center gap-2 text-xs text-zinc-300"><ShieldCheck size={15} className="text-accent"/> Your tools, all in one place</div><ArrowRight size={15} className="text-accent"/></div>
        </div></div>
      </section>

      <section id="tools" className="border-y border-white/[0.07] bg-[#0d0d10] py-24"><div className="mx-auto max-w-7xl px-5 sm:px-8"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><div className="text-xs font-bold tracking-[.2em] text-accent">THE TOOLKIT</div><h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-5xl">Less switching.<br className="sm:hidden"/> More creating.</h2></div><p className="max-w-md text-sm leading-7 text-zinc-400">A growing set of practical tools for the entire content workflow — from raw footage to ready-to-publish.</p></div>
        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{tools.map(({key,icon:Icon,name,detail,tag,available})=><article key={name} className="group rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:bg-violet-500/[0.035]"><div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-violet-300"><Icon size={19}/></span><span className={`rounded-full border px-2.5 py-1 text-[9px] font-bold tracking-wide ${available?'border-emerald-400/20 text-emerald-300':'border-white/10 text-zinc-500'}`}>{available?'Available':'Coming Soon'}</span></div><h3 className="mt-7 font-display text-lg font-semibold">{name}</h3><p className="mt-2 min-h-[60px] text-sm leading-6 text-zinc-500">{detail}</p><div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4 text-xs font-semibold text-zinc-400"><span>{tag}</span>{available?<button onClick={()=>setAccessTool({key,name})} className="inline-flex items-center gap-1 text-violet-300 hover:text-cyan-200">Use Tool <ChevronRight size={15}/></button>:<span className="text-zinc-600">Planned</span>}</div></article>)}</div>
      </div></section>

      <section id="workflow" className="mx-auto max-w-7xl px-5 py-24 sm:px-8"><div className="grid gap-12 md:grid-cols-2 md:items-center"><div><div className="text-xs font-bold tracking-[.2em] text-accent">A BETTER WORKFLOW</div><h2 className="mt-4 max-w-lg font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">From first draft to final upload.</h2><p className="mt-6 max-w-md text-sm leading-7 text-zinc-400">Stop jumping between disconnected apps. Bring the repetitive parts of content creation into one focused flow, so you can spend more time making things worth watching.</p><a href="#tools" className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-accent">Explore the toolkit <ArrowRight size={16}/></a></div><div className="space-y-3">{[{n:'01',title:'Bring your media',body:'Upload your video or audio and choose the task you want to complete.',icon:CloudUpload},{n:'02',title:'Make it better',body:'Process, refine and optimize with tools designed around creator workflows.',icon:Zap},{n:'03',title:'Export and publish',body:'Download your finished assets and keep your work organized.',icon:ArrowDown}].map(({n,title,body,icon:Icon})=><div key={n} className="flex gap-5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5"><span className="pt-1 font-display text-sm text-accent">{n}</span><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/[0.08] text-accent"><Icon size={18}/></span><div><h3 className="font-display text-base font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-zinc-500">{body}</p></div></div>)}</div></div></section>

      <section id="pricing" className="border-y border-white/[0.07] bg-[#0d0d10] py-20"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 sm:px-8 md:flex-row md:items-center"><div><div className="text-xs font-bold tracking-[.2em] text-accent">SIMPLE BY DESIGN</div><h2 className="mt-3 font-display text-3xl font-semibold">Start free. Grow when you're ready.</h2><p className="mt-3 max-w-xl text-sm leading-7 text-zinc-400">A free starting point for creators, with room to scale into more processing power and advanced workflows.</p></div><div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4"><span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-ink"><Zap size={18}/></span><div><div className="text-sm font-semibold">Free plan</div><div className="mt-0.5 text-xs text-zinc-500">Pro features planned</div></div><span className="ml-5 rounded-full border border-accent/20 px-3 py-1 text-[10px] font-bold text-accent">EARLY ACCESS</span></div></div></section>
    </main>
    <SiteFooter health={health} />
    {authMode && <AuthPanel mode={authMode} onClose={() => setAuthMode(null)} onModeChange={setAuthMode}/>}
    {accessTool && <ToolAccessModal toolName={accessTool.name} onClose={() => setAccessTool(null)} onSignIn={() => { setSelectedTool(accessTool.key); setAccessTool(null); setAuthMode('login'); }} onGuest={() => { setSelectedTool(accessTool.key); setAccessTool(null); setGuestMode(true); }}/>} 
  </div>;
}

export default App;
