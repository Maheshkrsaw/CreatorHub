import { ArrowUpRight, Command, Github, Linkedin, Twitter } from 'lucide-react';

const socialLinks = [
  { label: 'GitHub', href: 'https://github.com/Maheshkrsaw', icon: Github },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/maheshmahi07/', icon: Linkedin },
  { label: 'X', href: 'https://x.com/kumarMahesh9304', icon: Twitter },
];

export default function SiteFooter({ health, isDashboard = false }) {
  const currentYear = new Date().getFullYear();
  const apiStatus = health === 'online' ? 'API connected' : health === 'offline' ? 'API not connected' : 'Checking API';
  const statusColor = health === 'online' ? 'bg-accent' : health === 'offline' ? 'bg-red-400' : 'bg-yellow-300';
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.08] bg-[#0b0b0e] text-white">
      <div className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-accent/[0.07] blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_.8fr_1fr] md:gap-8 md:py-14">
        <div>
          <a href="/" className="inline-flex items-center gap-2.5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-ink"><Command size={20} strokeWidth={2.7} /></span><span className="font-display text-xl font-bold tracking-tight">creator<span className="text-accent">hub</span></span></a>
          <p className="mt-4 max-w-sm text-sm leading-7 text-zinc-400">One focused workspace to create, optimize and publish better content. Built for creators who want to spend less time on busywork.</p>
          <div className="mt-5 inline-flex rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 text-xs font-semibold text-accent">#75DaysFullStackAI</div>
        </div>
        <div><h3 className="text-xs font-bold tracking-[.18em] text-zinc-300">EXPLORE</h3><div className="mt-5 flex flex-col items-start gap-3 text-sm text-zinc-500"><a className="transition hover:text-accent" href={isDashboard ? "#toolkit" : "/#tools"}>{isDashboard ? "Your tools" : "Creator tools"}</a>{isDashboard ? <a className="transition hover:text-accent" href="#activity-history">Activity history</a> : <><a className="transition hover:text-accent" href="/#workflow">How it works</a><a className="transition hover:text-accent" href="/#pricing">Plans & pricing</a></>}<a className="transition hover:text-accent" href="https://github.com/Maheshkrsaw/CreatorHub" target="_blank" rel="noreferrer">CreatorHub source code <ArrowUpRight className="ml-1 inline" size={13}/></a><a className="transition hover:text-accent" href="https://designcraft75.netlify.app/portfolio/" target="_blank" rel="noreferrer">My portfolio <ArrowUpRight className="ml-1 inline" size={13}/></a></div></div>
        <div><h3 className="text-xs font-bold tracking-[.18em] text-zinc-300">CONNECT WITH THE BUILDER</h3><p className="mt-5 text-sm leading-6 text-zinc-500">Follow the journey, explore the code and connect with me.</p><div className="mt-4 flex flex-wrap gap-2">{socialLinks.map(({ label, href, icon: Icon }) => <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs font-medium text-zinc-300 transition hover:border-accent/30 hover:text-accent"><Icon size={15}/>{label}<ArrowUpRight size={12}/></a>)}</div>{health && <div className="mt-5 flex items-center gap-2 text-xs text-zinc-500"><i className={`h-1.5 w-1.5 rounded-full ${statusColor}`}/>{apiStatus}</div>}</div>
      </div>
      <div className="relative border-t border-white/[0.07]"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-zinc-600 sm:px-8 md:flex-row md:items-center md:justify-between"><span>© {currentYear} CreatorHub. All rights reserved.</span><span>Designed & built with care by <a className="font-semibold text-zinc-400 transition hover:text-accent" href="https://www.linkedin.com/in/maheshmahi07/" target="_blank" rel="noreferrer">Mahesh</a>.</span><span>Make content. Not busywork.</span></div></div>
    </footer>
  );
}
