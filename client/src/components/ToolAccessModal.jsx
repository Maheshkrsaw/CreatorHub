import { ArrowRight, Clock3, ShieldCheck, UserRound } from 'lucide-react';

export default function ToolAccessModal({ toolName, onSignIn, onGuest, onClose }) {
  return <div className="fixed inset-0 z-[60] grid place-items-center bg-black/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="tool-access-title">
    <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#10152d] p-6 shadow-2xl sm:p-8">
      <div className="mb-5 flex items-center justify-between"><span className="rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1 text-[10px] font-bold tracking-wider text-violet-200">CREATORHUB TOOLKIT</span><button onClick={onClose} className="rounded-lg px-2 py-1 text-zinc-500 hover:text-white" aria-label="Close">✕</button></div>
      <h2 id="tool-access-title" className="font-display text-2xl font-bold">How would you like to continue?</h2>
      <p className="mt-2 text-sm text-zinc-400">Choose how to use <span className="font-semibold text-white">{toolName}</span>.</p>
      <button onClick={onSignIn} className="mt-6 flex w-full items-start gap-3 rounded-2xl border border-violet-400/30 bg-gradient-to-r from-violet-600/20 to-blue-500/10 p-4 text-left transition hover:border-violet-300/60">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-500/20 text-violet-200"><ShieldCheck size={20}/></span><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-white">Continue with an account</span><span className="mt-1 block text-xs leading-5 text-zinc-400">Keep your recent video/audio processing history, access your dashboard and track account usage.</span></span><ArrowRight className="mt-1 shrink-0 text-violet-200" size={17}/>
      </button>
      <button onClick={onGuest} className="mt-3 flex w-full items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-left transition hover:border-cyan-300/30">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-500/10 text-cyan-200"><UserRound size={20}/></span><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-white">Continue without an account</span><span className="mt-1 block text-xs leading-5 text-zinc-400">Try the tool as a guest. Your activity will not appear in account history and guest sessions are temporary.</span></span><ArrowRight className="mt-1 shrink-0 text-cyan-200" size={17}/>
      </button>
      <p className="mt-4 flex items-center gap-2 text-[11px] text-zinc-600"><Clock3 size={13}/> Guest session is temporary. Create an account to keep a personal history.</p>
    </div>
  </div>;
}
