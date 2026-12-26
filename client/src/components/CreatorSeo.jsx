import { useState } from 'react';
import { Copy, Sparkles, WandSparkles, RotateCcw, Check } from 'lucide-react';

const platformOptions = ['YouTube', 'Instagram', 'TikTok'];
const toneOptions = ['Engaging', 'Professional', 'Curious', 'Educational', 'Funny'];

function cleanWords(value) {
  return value.split(',').map(item => item.trim()).filter(Boolean);
}

function unique(items) {
  return [...new Set(items.map(item => item.trim()).filter(Boolean))];
}

function makeSeoContent({ platform, topic, keywords, audience, tone }) {
  const keywordList = cleanWords(keywords);
  const mainKeyword = keywordList[0] || topic;
  const supporting = keywordList.slice(1, 5);
  const audienceText = audience.trim() || 'creators';
  const topicClean = topic.trim();
  const titleTemplates = tone === 'Curious'
    ? [`Are You Making These Mistakes With ${topicClean}?`, `What Nobody Tells You About ${topicClean}`, `I Tried ${topicClean} — Here’s What Happened`]
    : tone === 'Educational'
      ? [`${topicClean}: A Simple Step-by-Step Guide`, `Learn ${topicClean} From Scratch`, `${topicClean} Explained for Beginners`]
      : tone === 'Funny'
        ? [`When ${topicClean} Goes Completely Wrong 😂`, `My Honest (and Slightly Chaotic) ${topicClean} Experience`, `${topicClean}: Easier Said Than Done!`]
        : tone === 'Professional'
          ? [`The Practical Guide to ${topicClean}`, `How to Improve Your ${topicClean} Workflow`, `${topicClean}: Key Strategies and Tips`]
          : [`How to Get Better at ${topicClean}`, ` ${topicClean}: Tips You Should Know`, `5 Things to Know Before Trying ${topicClean}`];

  const titles = unique(titleTemplates.map(item => item.replace(/\\s+/g, ' ').trim()));
  const intro = platform === 'YouTube'
    ? `In this video, we explore ${topicClean} and share practical ideas you can use right away.`
    : platform === 'Instagram'
      ? `A quick guide to ${topicClean}. Save this post and share it with a creator who needs it!`
      : `Here’s a quick breakdown of ${topicClean}. Follow for more useful creator tips!`;
  const keywordSentence = keywordList.length
    ? ` Topics covered: ${keywordList.join(', ')}.`
    : '';
  const description = `${intro} Whether you're creating for ${audienceText} or improving your own workflow, use these tips to make your next piece of content more useful.\n\n${keywordSentence.trim()}\n\nIf this helped, follow/subscribe for more practical content.\n\n#CreatorTips #ContentCreation`;
  const hashtagSeeds = unique([topicClean, ...keywordList, 'ContentCreation', 'CreatorTips', 'DigitalCreator', platform]);
  const hashtags = hashtagSeeds.slice(0, 12).map(item => '#' + item.replace(/[^a-zA-Z0-9]/g, ''));
  const tags = unique([topicClean, ...keywordList, `${topicClean} tips`, `${topicClean} tutorial`, `${topicClean} for beginners`, audienceText, 'content creation', 'creator tips']);
  return { titles, description, hashtags, tags, mainKeyword, supporting };
}

function CopyButton({ value, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      window.alert('Copy was not available. Please select and copy the text manually.');
    }
  };
  return <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:border-accent/40 hover:text-accent">{copied ? <Check size={14}/> : <Copy size={14}/>} {copied ? 'Copied' : label}</button>;
}

export default function CreatorSeo({ onClose }) {
  const [platform, setPlatform] = useState('YouTube');
  const [topic, setTopic] = useState('');
  const [keywords, setKeywords] = useState('');
  const [audience, setAudience] = useState('');
  const [tone, setTone] = useState('Engaging');
  const [result, setResult] = useState(null);

  const generate = event => {
    event.preventDefault();
    if (!topic.trim()) return;
    setResult(makeSeoContent({ platform, topic: topic.trim(), keywords, audience, tone }));
  };
  const reset = () => {
    setTopic('');
    setKeywords('');
    setAudience('');
    setTone('Engaging');
    setPlatform('YouTube');
    setResult(null);
  };

  return <section className="mt-8 rounded-3xl border border-white/10 bg-[#111115] p-5 sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><div className="text-xs font-bold tracking-[.18em] text-accent">CREATOR STUDIO</div><h2 className="mt-2 font-display text-2xl font-semibold">Creator SEO Generator</h2><p className="mt-1 text-sm text-zinc-400">Create platform-ready titles, descriptions, hashtags and tags without an API key.</p></div>
      <button type="button" onClick={onClose} className="rounded-xl border border-white/10 p-2 text-zinc-400 hover:text-white" aria-label="Close Creator SEO"><span aria-hidden="true">×</span></button>
    </div>

    <form onSubmit={generate} className="mt-7 grid gap-7 xl:grid-cols-[.85fr_1.15fr]">
      <div className="space-y-5">
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">PLATFORM</label><div className="grid grid-cols-3 gap-2">{platformOptions.map(item => <button key={item} type="button" onClick={() => setPlatform(item)} className={'rounded-xl border px-3 py-3 text-xs font-semibold ' + (platform === item ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 bg-white/[0.025] text-zinc-400 hover:border-white/25')}>{item}</button>)}</div></div>
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">CONTENT TOPIC *</label><textarea required value={topic} onChange={e => setTopic(e.target.value.slice(0, 120))} rows={3} maxLength={120} placeholder="e.g. Beginner guide to video editing" className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-accent"/></div>
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">KEYWORDS (COMMA SEPARATED)</label><input value={keywords} onChange={e => setKeywords(e.target.value.slice(0, 250))} placeholder="video editing, beginner tips, CapCut" className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-accent"/></div>
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">TARGET AUDIENCE</label><input value={audience} onChange={e => setAudience(e.target.value.slice(0, 80))} placeholder="e.g. beginner content creators" className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-accent"/></div>
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">CONTENT TONE</label><select value={tone} onChange={e => setTone(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#1b1b20] px-4 py-3 text-sm text-white outline-none focus:border-accent">{toneOptions.map(item => <option key={item}>{item}</option>)}</select></div>
        <div className="flex flex-wrap gap-3"><button type="submit" disabled={!topic.trim()} className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-ink transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40"><WandSparkles size={16}/> Generate SEO content</button><button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-zinc-300 hover:border-white/25"><RotateCcw size={15}/> Reset</button></div>
        <p className="text-[11px] leading-5 text-zinc-600">This version uses editable templates and keyword combinations. It does not call an AI service or guarantee search ranking.</p>
      </div>

      <div className="min-h-[420px] rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
        {!result ? <div className="grid h-full min-h-[380px] place-items-center text-center"><div className="max-w-xs"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-accent/20 bg-accent/10 text-accent"><Sparkles size={25}/></span><h3 className="mt-4 font-display text-lg font-semibold">Your SEO pack will appear here</h3><p className="mt-2 text-sm leading-6 text-zinc-500">Add a topic, choose a platform and generate content to get started.</p></div></div> : <div className="space-y-5">
          <div className="flex items-center justify-between gap-3"><div><div className="text-xs font-bold tracking-[.15em] text-accent">YOUR CONTENT PACK</div><h3 className="mt-1 font-display text-lg font-semibold">{platform} suggestions</h3></div><span className="rounded-full border border-accent/20 px-3 py-1 text-[10px] font-semibold text-accent">Generated</span></div>
          <div><div className="mb-2 flex items-center justify-between"><h4 className="text-sm font-semibold">Title ideas</h4><CopyButton value={result.titles.map((item, index) => (index + 1) + '. ' + item).join('\n')}/></div><div className="space-y-2">{result.titles.map((item, index) => <div key={item} className="rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-zinc-200"><span className="mr-2 text-xs text-accent">{index + 1}.</span>{item}</div>)}</div></div>
          <div><div className="mb-2 flex items-center justify-between"><h4 className="text-sm font-semibold">Description</h4><CopyButton value={result.description}/></div><p className="whitespace-pre-line rounded-xl border border-white/10 bg-black/20 p-3 text-sm leading-6 text-zinc-300">{result.description}</p></div>
          <div><div className="mb-2 flex items-center justify-between"><h4 className="text-sm font-semibold">Hashtags</h4><CopyButton value={result.hashtags.join(' ')}/></div><div className="flex flex-wrap gap-2">{result.hashtags.map(tag => <span key={tag} className="rounded-full border border-accent/15 bg-accent/[0.06] px-3 py-1.5 text-xs text-accent">{tag}</span>)}</div></div>
          <div><div className="mb-2 flex items-center justify-between"><h4 className="text-sm font-semibold">Search tags / keywords</h4><CopyButton value={result.tags.join(', ')}/></div><p className="rounded-xl border border-white/10 bg-black/20 p-3 text-sm leading-6 text-zinc-300">{result.tags.join(', ')}</p></div>
        </div>}
      </div>
    </form>
  </section>;
}
