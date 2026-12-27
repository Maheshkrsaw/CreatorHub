import { ArrowUpRight, AudioLines, CheckCircle2, CircleUserRound, Clapperboard, Clock3, FileAudio, FileVideo, LayoutDashboard, LogOut, Mic2, Scissors, Settings2, ShieldCheck, Sparkles, WandSparkles, Zap, Search, Bell, Crown, Grid2X2, History, UserRound, Menu } from 'lucide-react';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { signOut } from '../features/auth/authSlice.js';
import VideoCompressor from './VideoCompressor.jsx';
import VideoResizer from './VideoResizer.jsx';
import VideoToMp3 from './VideoToMp3.jsx';
import AudioEnhancer from './AudioEnhancer.jsx';
import ThumbnailMaker from './ThumbnailMaker.jsx';
import CreatorSeo from './CreatorSeo.jsx';
import SiteFooter from './SiteFooter.jsx';
import MediaHistory from './MediaHistory.jsx';

const toolGroups = [
  { title: 'Video tools', items: [
    { name: 'Video compressor', description: 'Reduce file size while keeping quality.', icon: FileVideo, status: 'Available', available: true },
    { name: 'Video resizer', description: 'Prepare videos for Reels, Shorts and more.', icon: Scissors, status: 'Available', available: true },
    { name: 'Video to MP3', description: 'Extract audio from your video files.', icon: FileAudio, status: 'Available', available: true },
  ]},
  { title: 'Audio tools', items: [
    { name: 'Audio enhancer', description: 'Improve voice clarity and reduce noise.', icon: AudioLines, status: 'Available', available: true },
    { name: 'Audio to text', description: 'Turn recordings into editable transcripts.', icon: Mic2, status: 'Coming Soon', available: false },
  ]},
  { title: 'AI creator studio', items: [
    { name: 'AI subtitles', description: 'Create subtitles for your videos.', icon: WandSparkles, status: 'Coming Soon', available: false },
    { name: 'Creator SEO', description: 'Generate titles, descriptions, hashtags and tags.', icon: Sparkles, status: 'Available', available: true },
    { name: 'Thumbnail maker', description: 'Design and export in 9:16, 16:9 and 1:1 formats.', icon: Clapperboard, status: 'Available', available: true },
  ]},
];

function Metric({ label, value, hint, icon: Icon }) {
  return <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
    <div className="flex items-center justify-between"><span className="text-sm text-zinc-400">{label}</span><span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/[0.09] text-accent"><Icon size={17}/></span></div>
    <div className="mt-5 font-display text-3xl font-semibold text-white">{value}</div>
    <p className="mt-1 text-xs text-zinc-500">{hint}</p>
  </div>;
}

export default function Dashboard({ guestMode = false, onExitGuest, initialTool = null }) {
  const [activeTool, setActiveTool] = useState(initialTool);
  const [mobileSection, setMobileSection] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const usage = user?.usage || {};
  const plan = user?.plan || 'free';
  const firstName = guestMode ? 'Creator' : user?.name?.trim().split(/\s+/)[0] || 'Creator';

  return <div className="min-h-screen bg-ink text-white">
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#0d0d10] p-5 lg:flex">
        <a href="/" className="flex items-center gap-2.5 px-2 py-2"><img src="/favicon.svg" alt="" className="h-9 w-9 rounded-xl"/><span className="font-display text-xl font-bold">creator<span className="text-accent">hub</span></span></a>
        <div className="mt-12 text-[10px] font-bold tracking-[.2em] text-zinc-600">WORKSPACE</div>
        <button onClick={() => { setMobileSection("dashboard"); setActiveTool(null); }} className="mt-3 flex w-full items-center gap-3 rounded-xl bg-accent/[0.09] px-3 py-3 text-left text-sm font-semibold text-accent"><LayoutDashboard size={17}/> Dashboard</button><button onClick={() => { setMobileSection("tools"); document.getElementById("toolkit")?.scrollIntoView({ behavior: "smooth" }); }} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"><Grid2X2 size={17}/> My Tools</button><button onClick={() => { setMobileSection("history"); document.getElementById("activity-history")?.scrollIntoView({ behavior: "smooth" }); }} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"><History size={17}/> History</button>
        <div className="mt-8 text-[10px] font-bold tracking-[.2em] text-zinc-600">ACCOUNT</div>
        <button onClick={() => document.getElementById("account-details")?.scrollIntoView({ behavior: "smooth" })} className="mt-3 flex w-full items-center gap-3 px-3 py-3 text-left text-sm text-zinc-400 hover:text-white"><CircleUserRound size={17}/> Profile</button>
        <div className="mt-auto rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={16} className="text-accent"/> Your workspace</div>
          <p className="mt-2 text-xs leading-5 text-zinc-500">Your account and creator tools in one place.</p>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#080d27]/95 px-4 py-3 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-2 lg:hidden"><img src="/favicon.svg" alt="" className="h-8 w-8 rounded-lg"/><span className="font-display font-bold">creator<span className="text-accent">hub</span></span></div>
          <div className="hidden min-w-0 flex-1 lg:block"><label className="flex max-w-md items-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2.5 text-zinc-500"><Search size={15}/><input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search tools, projects, history..." className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-600"/></label></div>
          <div className="flex items-center gap-2 sm:gap-3"><button className="hidden rounded-xl border border-white/10 p-2 text-zinc-400 sm:inline-flex" aria-label="Notifications"><Bell size={17}/></button><button className="hidden items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-500 px-3 py-2 text-xs font-bold text-white shadow-lg sm:inline-flex"><Crown size={14}/> Upgrade to Pro</button><div className="hidden text-right sm:block"><div className="text-sm font-semibold">{guestMode ? "Guest session" : user?.name}</div><div className="text-xs text-zinc-500">{guestMode ? "History is not saved" : user?.email}</div></div><div className="grid h-9 w-9 place-items-center rounded-full border border-accent/20 bg-accent/10 text-sm font-bold text-accent">{firstName[0]?.toUpperCase()}</div><button onClick={() => guestMode ? onExitGuest?.() : dispatch(signOut())} title={guestMode ? "Sign in" : "Sign out"} className="inline-flex items-center gap-2 rounded-xl border border-white/10 p-2.5 text-zinc-400 transition hover:border-red-400/30 hover:text-red-300"><LogOut size={17}/>{guestMode && <span className="hidden text-xs sm:inline">Sign in</span>}</button></div>
        </header>

        <div className="mx-auto max-w-7xl px-4 pb-24 pt-5 sm:px-8 sm:py-10 sm:pb-12">
          <section className="relative mb-8 overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#25116d] via-[#17245e] to-[#073a59] p-5 shadow-[0_18px_60px_rgba(54,44,180,.18)] sm:p-8"><div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl"/><div className="relative max-w-2xl"><span className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-wider text-violet-100">✦ WELCOME TO CREATORHUB</span><h1 className="mt-4 font-display text-2xl font-bold leading-tight sm:text-4xl">{guestMode ? "Welcome to" : "Welcome back,"} <span className="bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text text-transparent">{guestMode ? "CreatorHub!" : `${firstName}!`}</span></h1><p className="mt-2 text-sm text-blue-100/80">Your creator workspace is ready. Compress, convert, enhance and create faster.</p><button onClick={() => document.getElementById("toolkit")?.scrollIntoView({ behavior: "smooth" })} className="mt-5 rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#17143f] shadow-lg">Start creating <ArrowUpRight className="ml-2 inline" size={15}/></button></div>{guestMode ? <div className="relative mt-6 rounded-xl border border-white/15 bg-black/15 p-4 text-xs leading-5 text-blue-100 sm:absolute sm:bottom-5 sm:right-6 sm:mt-0 sm:w-[42%]">Guest session · Up to 3 processing jobs per 24 hours · Temporary results</div> : {guestMode ? <div className="relative mt-6 rounded-xl border border-white/15 bg-black/15 p-4 text-xs leading-5 text-blue-100 sm:absolute sm:bottom-5 sm:right-6 sm:mt-0 sm:w-[42%]">Guest session · Up to 3 processing jobs per 24 hours · Temporary results</div> : <div className="relative mt-6 grid grid-cols-3 gap-2 sm:absolute sm:bottom-5 sm:right-6 sm:mt-0 sm:w-[46%]"><div className="rounded-xl border border-white/15 bg-black/15 p-3"><div className="text-lg font-bold">{usage.videoMinutesProcessed ?? 0}</div><div className="text-[10px] text-blue-100/70">Video minutes</div></div><div className="rounded-xl border border-white/15 bg-black/15 p-3"><div className="text-lg font-bold">{usage.audioMinutesProcessed ?? 0}</div><div className="text-[10px] text-blue-100/70">Audio minutes</div></div><div className="rounded-xl border border-white/15 bg-black/15 p-3"><div className="text-lg font-bold">{usage.aiRequests ?? 0}</div><div className="text-[10px] text-blue-100/70">AI requests</div></div></div>}}</section>
          {!guestMode && <section className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Current plan" value={plan === 'pro' ? 'Pro' : 'Free'} hint="Your CreatorHub membership" icon={ShieldCheck}/>
            <Metric label="Video minutes" value={usage.videoMinutesProcessed ?? 0} hint="Processed minutes · usage ledger upcoming" icon={FileVideo}/>
            <Metric label="Audio minutes" value={usage.audioMinutesProcessed ?? 0} hint="Processed minutes · usage ledger upcoming" icon={AudioLines}/>
            <Metric label="AI requests" value={usage.aiRequests ?? 0} hint="Requests · usage ledger upcoming" icon={Sparkles}/>
          </section>}

          {activeTool === 'video-compressor' && <VideoCompressor onClose={() => setActiveTool(null)} />}
          {activeTool === 'video-resizer' && <VideoResizer onClose={() => setActiveTool(null)} />}
          {activeTool === 'video-to-mp3' && <VideoToMp3 onClose={() => setActiveTool(null)} />}
          {activeTool === 'audio-enhancer' && <AudioEnhancer onClose={() => setActiveTool(null)} />}
          {activeTool === 'thumbnail-maker' && <ThumbnailMaker onClose={() => setActiveTool(null)} />}
          {activeTool === 'creator-seo' && <CreatorSeo onClose={() => setActiveTool(null)} />}

          <section className="mt-10 scroll-mt-24" id="toolkit">
            <div className="flex items-end justify-between gap-4"><div><h2 className="font-display text-xl font-semibold">Your toolkit</h2><p className="mt-1 text-sm text-zinc-500">Choose a workflow to get started.</p></div><span className="text-xs text-zinc-600">8 tools planned</span></div>
            <div className="mt-6 space-y-8">
              {toolGroups.map(group => <div key={group.title}><h3 className="mb-3 text-xs font-bold tracking-[.16em] text-zinc-500">{group.title.toUpperCase()}</h3><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{group.items.filter(item => `${item.name} ${item.description}`.toLowerCase().includes(searchQuery.toLowerCase())).map(({name,description,icon:Icon,status,available})=><article key={name} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition hover:border-accent/20"><div className="flex items-start justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-accent"><Icon size={19}/></span><span className={"rounded-full border px-2.5 py-1 text-[10px] font-medium " + (available ? "border-accent/20 text-accent" : "border-white/10 text-zinc-500")}>{status}</span></div><h4 className="mt-5 font-display text-base font-semibold">{name}</h4><p className="mt-1 min-h-10 text-sm leading-5 text-zinc-500">{description}</p><div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-4">{available ? <button type="button" onClick={() => { setActiveTool(name === 'Video compressor' ? 'video-compressor' : name === 'Video resizer' ? 'video-resizer' : name === 'Video to MP3' ? 'video-to-mp3' : name === 'Thumbnail maker' ? 'thumbnail-maker' : name === 'Creator SEO' ? 'creator-seo' : 'audio-enhancer'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-xs font-semibold text-accent transition hover:text-lime-300">Open tool <ArrowUpRight size={13} className="ml-1 inline"/></button> : <div className="flex items-center gap-2 text-xs text-zinc-600"><Clock3 size={13}/> Planned for future</div>}</div></article>)}</div></div>)}
            </div>
          </section>

          {!guestMode ? <MediaHistory /> : <div id="activity-history" className="mt-8 rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.05] p-4 text-sm text-cyan-100">Guest mode is active. Processing history is not saved to an account. Sign in to keep your personal history.</div>}

          {!guestMode && <section className="mt-10 grid gap-4 lg:grid-cols-[1.3fr_.7fr]" id="account-details">
            <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-accent/[0.09] to-transparent p-6"><div className="flex items-center gap-2 text-sm font-semibold text-accent"><CheckCircle2 size={17}/> Account connected</div><h3 className="mt-3 font-display text-xl font-semibold">Your workspace is ready.</h3><p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">Your account is connected to CreatorHub. Media processing and activity history will become available as each tool is released.</p></div>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6"><div className="flex items-center gap-2 text-sm font-semibold"><Settings2 size={16} className="text-accent"/> Account details</div><p className="mt-4 break-all text-sm text-zinc-300">{user?.email}</p><p className="mt-2 text-xs text-zinc-500">Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'today'}</p><div className="mt-4 flex items-center gap-2 text-xs text-zinc-500"><ArrowUpRight size={13}/> Profile settings coming soon</div></div>
          </section>}
          <div className="mt-12 -mx-4 pb-5 sm:-mx-8"><SiteFooter isDashboard /></div>
        </div>
      </main>
    </div>
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-white/10 bg-[#080d27]/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-xl lg:hidden">
      {[{id:"dashboard",label:"Dashboard",icon:LayoutDashboard,action:() => window.scrollTo({top:0,behavior:"smooth"})},{id:"tools",label:"Tools",icon:Grid2X2,action:() => document.getElementById("toolkit")?.scrollIntoView({behavior:"smooth"})},{id:"history",label:"History",icon:History,action:() => document.getElementById("activity-history")?.scrollIntoView({behavior:"smooth"})},{id:"profile",label:"Profile",icon:UserRound,action:() => document.getElementById("account-details")?.scrollIntoView({behavior:"smooth"})}].map(({id,label,icon:Icon,action})=><button key={id} onClick={() => {setMobileSection(id);action();}} className={`flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-medium ${mobileSection===id?"bg-violet-600/30 text-violet-200":"text-zinc-500"}`}><Icon size={19}/>{label}</button>)}
    </nav>
  </div>;
}
