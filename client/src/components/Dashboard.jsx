import { ArrowUpRight, AudioLines, CheckCircle2, CircleUserRound, Clapperboard, Clock3, FileAudio, FileVideo, LayoutDashboard, LogOut, Mic2, Scissors, Settings2, ShieldCheck, Sparkles, WandSparkles, Zap } from 'lucide-react';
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
    { name: 'AI subtitles', description: 'Create subtitles for your videos.', icon: WandSparkles, status: 'Coming soon' },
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

export default function Dashboard() {
  const [activeTool, setActiveTool] = useState(null);
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const usage = user?.usage || {};
  const plan = user?.plan || 'free';
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Creator';

  return <div className="min-h-screen bg-ink text-white">
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#0d0d10] p-5 lg:flex">
        <a href="/" className="flex items-center gap-2.5 px-2 py-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-ink"><Sparkles size={19}/></span><span className="font-display text-xl font-bold">creator<span className="text-accent">hub</span></span></a>
        <div className="mt-12 text-[10px] font-bold tracking-[.2em] text-zinc-600">WORKSPACE</div>
        <div className="mt-3 flex items-center gap-3 rounded-xl bg-accent/[0.09] px-3 py-3 text-sm font-semibold text-accent"><LayoutDashboard size={17}/> Overview</div>
        <div className="mt-8 text-[10px] font-bold tracking-[.2em] text-zinc-600">ACCOUNT</div>
        <div className="mt-3 flex items-center gap-3 px-3 py-3 text-sm text-zinc-400"><CircleUserRound size={17}/> Profile</div>
        <div className="mt-auto rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={16} className="text-accent"/> Your workspace</div>
          <p className="mt-2 text-xs leading-5 text-zinc-500">Your account and creator tools in one place.</p>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4 sm:px-8">
          <div className="flex items-center gap-2 lg:hidden"><span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-ink"><Sparkles size={17}/></span><span className="font-display font-bold">creator<span className="text-accent">hub</span></span></div>
          <div className="hidden text-sm text-zinc-500 lg:block">Workspace / Overview</div>
          <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><div className="text-sm font-semibold">{user?.name}</div><div className="text-xs text-zinc-500">{user?.email}</div></div><div className="grid h-9 w-9 place-items-center rounded-full border border-accent/20 bg-accent/10 text-sm font-bold text-accent">{firstName[0]?.toUpperCase()}</div><button onClick={() => dispatch(signOut())} title="Sign out" className="rounded-xl border border-white/10 p-2.5 text-zinc-400 transition hover:border-red-400/30 hover:text-red-300"><LogOut size={17}/></button></div>
        </header>

        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div><div className="text-xs font-bold tracking-[.2em] text-accent">YOUR CREATOR SPACE</div><h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Welcome back, {firstName}.</h1><p className="mt-2 text-sm text-zinc-400">Everything you need for your next piece of content starts here.</p></div>
            <div className="flex items-center gap-2 self-start rounded-full border border-accent/20 bg-accent/[0.07] px-4 py-2 text-xs font-semibold text-accent"><Zap size={14}/> {plan.toUpperCase()} PLAN</div>
          </div>

          <section className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Current plan" value={plan === 'pro' ? 'Pro' : 'Free'} hint="Your CreatorHub membership" icon={ShieldCheck}/>
            <Metric label="Video minutes" value={usage.videoMinutesProcessed ?? 0} hint="Processed minutes · usage ledger upcoming" icon={FileVideo}/>
            <Metric label="Audio minutes" value={usage.audioMinutesProcessed ?? 0} hint="Processed minutes · usage ledger upcoming" icon={AudioLines}/>
            <Metric label="AI requests" value={usage.aiRequests ?? 0} hint="Requests · usage ledger upcoming" icon={Sparkles}/>
          </section>

          {activeTool === 'video-compressor' && <VideoCompressor onClose={() => setActiveTool(null)} />}
          {activeTool === 'video-resizer' && <VideoResizer onClose={() => setActiveTool(null)} />}
          {activeTool === 'video-to-mp3' && <VideoToMp3 onClose={() => setActiveTool(null)} />}
          {activeTool === 'audio-enhancer' && <AudioEnhancer onClose={() => setActiveTool(null)} />}
          {activeTool === 'thumbnail-maker' && <ThumbnailMaker onClose={() => setActiveTool(null)} />}
          {activeTool === 'creator-seo' && <CreatorSeo onClose={() => setActiveTool(null)} />}

          <section className="mt-10" id="toolkit">
            <div className="flex items-end justify-between gap-4"><div><h2 className="font-display text-xl font-semibold">Your toolkit</h2><p className="mt-1 text-sm text-zinc-500">Choose a workflow to get started.</p></div><span className="text-xs text-zinc-600">8 tools planned</span></div>
            <div className="mt-6 space-y-8">
              {toolGroups.map(group => <div key={group.title}><h3 className="mb-3 text-xs font-bold tracking-[.16em] text-zinc-500">{group.title.toUpperCase()}</h3><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{group.items.map(({name,description,icon:Icon,status,available})=><article key={name} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition hover:border-accent/20"><div className="flex items-start justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-accent"><Icon size={19}/></span><span className={"rounded-full border px-2.5 py-1 text-[10px] font-medium " + (available ? "border-accent/20 text-accent" : "border-white/10 text-zinc-500")}>{status}</span></div><h4 className="mt-5 font-display text-base font-semibold">{name}</h4><p className="mt-1 min-h-10 text-sm leading-5 text-zinc-500">{description}</p><div className="mt-4 flex items-center justify-between border-t border-white/[0.07] pt-4">{available ? <button type="button" onClick={() => { setActiveTool(name === 'Video compressor' ? 'video-compressor' : name === 'Video resizer' ? 'video-resizer' : name === 'Video to MP3' ? 'video-to-mp3' : name === 'Thumbnail maker' ? 'thumbnail-maker' : name === 'Creator SEO' ? 'creator-seo' : 'audio-enhancer'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-xs font-semibold text-accent transition hover:text-lime-300">Open tool <ArrowUpRight size={13} className="ml-1 inline"/></button> : <div className="flex items-center gap-2 text-xs text-zinc-600"><Clock3 size={13}/> Planned for future</div>}</div></article>)}</div></div>)}
            </div>
          </section>

          <MediaHistory />

          <section className="mt-10 grid gap-4 lg:grid-cols-[1.3fr_.7fr]">
            <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-br from-accent/[0.09] to-transparent p-6"><div className="flex items-center gap-2 text-sm font-semibold text-accent"><CheckCircle2 size={17}/> Account connected</div><h3 className="mt-3 font-display text-xl font-semibold">Your workspace is ready.</h3><p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">Your account is connected to CreatorHub. Media processing and activity history will become available as each tool is released.</p></div>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6"><div className="flex items-center gap-2 text-sm font-semibold"><Settings2 size={16} className="text-accent"/> Account details</div><p className="mt-4 break-all text-sm text-zinc-300">{user?.email}</p><p className="mt-2 text-xs text-zinc-500">Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'today'}</p><div className="mt-4 flex items-center gap-2 text-xs text-zinc-500"><ArrowUpRight size={13}/> Profile settings coming soon</div></div>
          </section>
          <div className="mt-12 -mx-5 sm:-mx-8"><SiteFooter isDashboard /></div>
        </div>
      </main>
    </div>
  </div>;
}
