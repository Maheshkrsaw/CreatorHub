import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ImagePlus, RotateCcw, X } from 'lucide-react';

const templates = [
  { id: 'bold', label: 'Bold impact' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'split', label: 'Split layout' },
];

function wrapText(ctx, text, maxWidth) {
  const words = text.trim().split(/\\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  words.forEach(word => {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  });
  if (line) lines.push(line);
  return lines;
}

function drawThumbnail(canvas, settings, imageUrl) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const width = 1280;
  const height = 720;
  canvas.width = width;
  canvas.height = height;

  ctx.fillStyle = settings.background;
  ctx.fillRect(0, 0, width, height);

  const paint = () => {
    if (imageUrl) {
      const image = new Image();
      image.onload = () => {
        const scale = Math.max(width / image.width, height / image.height);
        const imageWidth = image.width * scale;
        const imageHeight = image.height * scale;
        ctx.drawImage(image, (width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight);
        finish();
      };
      image.onerror = finish;
      image.src = imageUrl;
    } else finish();
  };

  const finish = () => {
    const overlay = ctx.createLinearGradient(0, 0, width, height);
    overlay.addColorStop(0, 'rgba(0,0,0,0.78)');
    overlay.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, width, height);

    if (settings.template === 'split') {
      ctx.fillStyle = settings.accent;
      ctx.fillRect(0, 0, 22, height);
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(720, 0, 560, height);
    }

    ctx.textBaseline = 'top';
    ctx.fillStyle = settings.accent;
    ctx.font = '700 25px Arial, sans-serif';
    ctx.fillText('CREATORHUB • CREATOR SERIES', 78, 78);

    const titleSize = Number(settings.fontSize);
    ctx.fillStyle = settings.textColor;
    ctx.font = '900 ' + titleSize + 'px Arial, sans-serif';
    const maxWidth = settings.template === 'split' ? 650 : 1080;
    const lines = wrapText(ctx, settings.title || 'Your amazing title', maxWidth).slice(0, 3);
    let y = settings.template === 'minimal' ? 245 : 220;
    lines.forEach(line => {
      ctx.fillText(line, 78, y);
      y += titleSize * 1.08;
    });

    if (settings.subtitle.trim()) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '500 31px Arial, sans-serif';
      ctx.fillText(settings.subtitle.slice(0, 70), 82, Math.min(y + 28, 610));
    }

    ctx.fillStyle = settings.accent;
    ctx.fillRect(80, 625, 150, 9);
  };

  paint();
}

export default function ThumbnailMaker({ onClose }) {
  const canvasRef = useRef(null);
  const [title, setTitle] = useState('CREATE BETTER CONTENT');
  const [subtitle, setSubtitle] = useState('Simple tools. Powerful results.');
  const [background, setBackground] = useState('#25253a');
  const [textColor, setTextColor] = useState('#ffffff');
  const [accent, setAccent] = useState('#b8f34a');
  const [fontSize, setFontSize] = useState(86);
  const [template, setTemplate] = useState('bold');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    drawThumbnail(canvasRef.current, { title, subtitle, background, textColor, accent, fontSize, template }, imageUrl);
  }, [title, subtitle, background, textColor, accent, fontSize, template, imageUrl]);

  useEffect(() => () => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
  }, [imageUrl]);

  const handleImage = event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      window.alert('Please choose an image file.');
      event.target.value = '';
      return;
    }
    setImageUrl(URL.createObjectURL(file));
  };

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'creatorhub-thumbnail.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const reset = () => {
    setTitle('CREATE BETTER CONTENT');
    setSubtitle('Simple tools. Powerful results.');
    setBackground('#25253a');
    setTextColor('#ffffff');
    setAccent('#b8f34a');
    setFontSize(86);
    setTemplate('bold');
    setImageUrl('');
  };

  return <section className="mt-8 rounded-3xl border border-white/10 bg-[#111115] p-5 sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><div className="text-xs font-bold tracking-[.18em] text-accent">CREATOR STUDIO</div><h2 className="mt-2 font-display text-2xl font-semibold">Thumbnail Maker</h2><p className="mt-1 text-sm text-zinc-400">Design a 1280 × 720 thumbnail and export it as PNG.</p></div>
      <button type="button" onClick={onClose} className="rounded-xl border border-white/10 p-2 text-zinc-400 hover:text-white" aria-label="Close thumbnail maker"><X size={18}/></button>
    </div>

    <div className="mt-7 grid gap-7 xl:grid-cols-[1.1fr_.9fr]">
      <div>
        <div className="mb-3 flex items-center justify-between"><span className="text-sm font-semibold">Live preview</span><span className="text-xs text-zinc-500">16:9 · 1280 × 720</span></div>
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
          <canvas ref={canvasRef} className="block aspect-video w-full"/>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={download} className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-ink hover:bg-lime-300"><ArrowDownToLine size={16}/> Download PNG</button>
          <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-zinc-300 hover:border-white/25"><RotateCcw size={15}/> Reset design</button>
        </div>
      </div>

      <div className="space-y-5">
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">THUMBNAIL TITLE</label><textarea value={title} onChange={e => setTitle(e.target.value.slice(0, 90))} rows={3} maxLength={90} className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-accent" placeholder="Enter your main title"/><div className="mt-1 text-right text-[11px] text-zinc-600">{title.length}/90</div></div>
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">SUBTITLE (OPTIONAL)</label><input value={subtitle} onChange={e => setSubtitle(e.target.value.slice(0, 70))} maxLength={70} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-accent" placeholder="Add a short supporting line"/></div>
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">BACKGROUND IMAGE</label><label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.025] px-4 py-4 text-sm text-zinc-300 transition hover:border-accent/50"><ImagePlus size={17} className="text-accent"/> Upload an image<input type="file" accept="image/*" onChange={handleImage} className="hidden"/></label><p className="mt-1 text-[11px] text-zinc-600">Optional. Image stays in your browser.</p></div>
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">LAYOUT</label><div className="grid grid-cols-3 gap-2">{templates.map(item => <button key={item.id} type="button" onClick={() => setTemplate(item.id)} className={'rounded-xl border px-2 py-3 text-xs font-semibold transition ' + (template === item.id ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 bg-white/[0.025] text-zinc-400 hover:border-white/25')}>{item.label}</button>)}</div></div>
        <div className="grid grid-cols-2 gap-4">
          <label className="text-xs font-semibold text-zinc-400">BACKGROUND COLOR<div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"><input type="color" value={background} onChange={e => setBackground(e.target.value)} className="h-7 w-9 cursor-pointer border-0 bg-transparent"/> <span className="text-xs text-zinc-300">{background}</span></div></label>
          <label className="text-xs font-semibold text-zinc-400">ACCENT COLOR<div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"><input type="color" value={accent} onChange={e => setAccent(e.target.value)} className="h-7 w-9 cursor-pointer border-0 bg-transparent"/> <span className="text-xs text-zinc-300">{accent}</span></div></label>
          <label className="text-xs font-semibold text-zinc-400">TEXT COLOR<div className="mt-2 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"><input type="color" value={textColor} onChange={e => setTextColor(e.target.value)} className="h-7 w-9 cursor-pointer border-0 bg-transparent"/> <span className="text-xs text-zinc-300">{textColor}</span></div></label>
          <label className="text-xs font-semibold text-zinc-400">TITLE SIZE<div className="mt-3"><input type="range" min="54" max="112" step="2" value={fontSize} onChange={e => setFontSize(Number(e.target.value))} className="w-full accent-lime-300"/><div className="mt-1 text-xs text-zinc-500">{fontSize}px</div></div></label>
        </div>
      </div>
    </div>
  </section>;
}
