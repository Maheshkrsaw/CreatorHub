import { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ImagePlus, RotateCcw, X } from 'lucide-react';

const templates = [
  { id: 'bold', label: 'Bold impact' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'split', label: 'Split screen' },
  { id: 'center', label: 'Centered' },
  { id: 'top', label: 'Top banner' },
  { id: 'bottom', label: 'Bottom banner' },
  { id: 'neon', label: 'Neon glow' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'spotlight', label: 'Spotlight' },
];

const fontOptions = [
  { value: 'Arial, sans-serif', label: 'Modern' },
  { value: 'Impact, sans-serif', label: 'Impact' },
  { value: 'Georgia, serif', label: 'Classic' },
  { value: 'Trebuchet MS, sans-serif', label: 'Friendly' },
];

function wrapText(ctx, text, maxWidth) {
  const words = text.trim().split(/\s+/).filter(Boolean);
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

const aspectRatios = [
  { value: '16:9', label: 'YouTube · 1280 × 720', width: 1280, height: 720 },
  { value: '9:16', label: 'Reels / Shorts · 720 × 1280', width: 720, height: 1280 },
  { value: '1:1', label: 'Square · 1080 × 1080', width: 1080, height: 1080 },
];

function drawThumbnail(canvas, settings, imageUrl, aspectRatio) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dimensions = aspectRatios.find(item => item.value === aspectRatio) || aspectRatios[0];
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;
  const scale = canvas.width / 1280;
  const width = 1280;
  const height = canvas.height / scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = settings.background;
  ctx.fillRect(0, 0, width, height);

  const finish = () => {
    const template = settings.template;
    if (template === 'neon') {
      const glow = ctx.createRadialGradient(640, height / 2, 40, 640, height / 2, Math.max(width, height) * 0.9);
      glow.addColorStop(0, settings.accent + '55');
      glow.addColorStop(1, 'rgba(0,0,0,0.88)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    } else if (template === 'spotlight') {
      const shade = ctx.createRadialGradient(640, height / 2, 70, 640, height / 2, Math.max(width, height) * 0.85);
      shade.addColorStop(0, 'rgba(0,0,0,0.08)');
      shade.addColorStop(1, 'rgba(0,0,0,0.86)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, width, height);
    } else {
      const overlay = ctx.createLinearGradient(0, 0, width, height);
      overlay.addColorStop(0, 'rgba(0,0,0,0.78)');
      overlay.addColorStop(1, 'rgba(0,0,0,0.2)');
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, width, height);
    }

    if (template === 'split') {
      ctx.fillStyle = settings.accent;
      ctx.fillRect(0, 0, 18, height);
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.fillRect(700, 0, 580, height);
    } else if (template === 'top') {
      ctx.fillStyle = settings.accent;
      ctx.fillRect(0, 0, width, Math.max(110, height * 0.12));
    } else if (template === 'bottom') {
      ctx.fillStyle = 'rgba(0,0,0,0.72)';
      ctx.fillRect(0, height * 0.60, width, height * 0.40);
      ctx.fillStyle = settings.accent;
      ctx.fillRect(0, height * 0.60, width, 12);
    } else if (template === 'editorial') {
      ctx.fillStyle = settings.accent;
      ctx.fillRect(78, height * 0.10, 9, height * 0.80);
      ctx.strokeStyle = settings.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(48, height * 0.07, 1184, height * 0.86);
    } else if (template === 'center') {
      ctx.fillStyle = settings.accent;
      ctx.fillRect(420, height * 0.24, 440, 8);
      ctx.fillRect(420, height * 0.77, 440, 8);
    } else if (template === 'neon') {
      ctx.strokeStyle = settings.accent;
      ctx.lineWidth = 5;
      ctx.shadowColor = settings.accent;
      ctx.shadowBlur = 24;
      ctx.strokeRect(34, height * 0.05, 1212, height * 0.90);
      ctx.shadowBlur = 0;
    } else if (template === 'spotlight') {
      ctx.fillStyle = settings.accent;
      ctx.beginPath();
      ctx.arc(1110, height * 0.17, 58, 0, Math.PI * 2);
      ctx.fill();
    }

    const centered = template === 'center' || template === 'neon';
    const titleX = centered ? 640 : 82;
    const titleY = template === 'top' ? height * 0.30 : template === 'bottom' ? height * 0.66 : template === 'minimal' ? height * 0.35 : template === 'editorial' ? height * 0.34 : height * 0.31;
    const maxWidth = template === 'split' ? 570 : centered ? 1060 : 1080;
    const titleFont = settings.fontFamily;
    ctx.textBaseline = 'top';
    ctx.textAlign = centered ? 'center' : 'left';

    if (template === 'top') {
      ctx.fillStyle = settings.background;
      ctx.font = '800 24px ' + titleFont;
      ctx.fillText('CREATORHUB • FEATURED', 82, height * 0.07);
    } else {
      ctx.fillStyle = settings.accent;
      ctx.font = '700 24px ' + titleFont;
      ctx.fillText(template === 'editorial' ? 'THE CREATOR EDITION' : 'CREATORHUB • CREATOR SERIES', titleX, template === 'bottom' ? height * 0.63 : height * 0.11);
    }

    const titleSize = Number(settings.fontSize);
    ctx.fillStyle = template === 'top' ? settings.textColor : settings.textColor;
    ctx.font = '900 ' + titleSize + 'px ' + titleFont;
    const lines = wrapText(ctx, settings.title || 'Your amazing title', maxWidth).slice(0, 3);
    let y = titleY;
    lines.forEach(line => {
      ctx.fillText(line, titleX, y);
      y += titleSize * 1.08;
    });

    if (settings.subtitle.trim()) {
      ctx.fillStyle = template === 'top' ? settings.textColor : '#ffffff';
      ctx.font = '500 29px ' + titleFont;
      ctx.fillText(settings.subtitle.slice(0, 70), titleX, Math.min(y + 25, height * 0.90));
    }

    if (template === 'bold' || template === 'minimal' || template === 'split' || template === 'spotlight') {
      ctx.fillStyle = settings.accent;
      ctx.fillRect(centered ? 565 : 82, height * 0.90, 150, 9);
    }
  };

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
}

export default function ThumbnailMaker({ onClose }) {
  const canvasRef = useRef(null);
  const [title, setTitle] = useState('CREATE BETTER CONTENT');
  const [subtitle, setSubtitle] = useState('Simple tools. Powerful results.');
  const [background, setBackground] = useState('#25253a');
  const [textColor, setTextColor] = useState('#ffffff');
  const [accent, setAccent] = useState('#b8f34a');
  const [fontSize, setFontSize] = useState(86);
  const [fontFamily, setFontFamily] = useState('Arial, sans-serif');
  const [template, setTemplate] = useState('bold');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    drawThumbnail(canvasRef.current, { title, subtitle, background, textColor, accent, fontSize, fontFamily, template }, imageUrl, aspectRatio);
  }, [title, subtitle, background, textColor, accent, fontSize, fontFamily, template, imageUrl, aspectRatio]);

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
    link.download = 'creatorhub-thumbnail-' + aspectRatio.replace(':', 'x') + '.png';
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
    setFontFamily('Arial, sans-serif');
    setTemplate('bold');
    setAspectRatio('16:9');
    setImageUrl('');
  };

  return <section className="mt-8 rounded-3xl border border-white/10 bg-[#111115] p-5 sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><div className="text-xs font-bold tracking-[.18em] text-accent">CREATOR STUDIO</div><h2 className="mt-2 font-display text-2xl font-semibold">Thumbnail Maker</h2><p className="mt-1 text-sm text-zinc-400">Explore 9 layouts, typography styles, custom colors and 3 export ratios.</p></div>
      <button type="button" onClick={onClose} className="rounded-xl border border-white/10 p-2 text-zinc-400 hover:text-white" aria-label="Close thumbnail maker"><X size={18}/></button>
    </div>

    <div className="mt-7 grid gap-7 xl:grid-cols-[1.1fr_.9fr]">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-semibold">Live preview</span><span className="text-xs text-zinc-500">{aspectRatios.find(item => item.value === aspectRatio)?.label}</span></div>
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-black"><canvas ref={canvasRef} style={{ aspectRatio: aspectRatio.replace(':', ' / ') }} className="block w-full"/></div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={download} className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-ink hover:bg-lime-300"><ArrowDownToLine size={16}/> Download PNG</button>
          <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-zinc-300 hover:border-white/25"><RotateCcw size={15}/> Reset design</button>
        </div>
      </div>

      <div className="space-y-5">
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">ASPECT RATIO</label><div className="grid grid-cols-3 gap-2">{aspectRatios.map(item => <button key={item.value} type="button" onClick={() => setAspectRatio(item.value)} className={'rounded-xl border px-3 py-3 text-xs font-semibold transition ' + (aspectRatio === item.value ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 bg-white/[0.025] text-zinc-400 hover:border-white/25')}><span className="block text-sm">{item.value}</span><span className="mt-1 block text-[10px] font-normal">{item.value === '16:9' ? 'YouTube' : item.value === '9:16' ? 'Reels / Shorts' : 'Square post'}</span></button>)}</div></div>
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">THUMBNAIL TITLE</label><textarea value={title} onChange={e => setTitle(e.target.value.slice(0, 90))} rows={3} maxLength={90} className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-accent" placeholder="Enter your main title"/><div className="mt-1 text-right text-[11px] text-zinc-600">{title.length}/90</div></div>
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">SUBTITLE (OPTIONAL)</label><input value={subtitle} onChange={e => setSubtitle(e.target.value.slice(0, 70))} maxLength={70} className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none focus:border-accent" placeholder="Add a short supporting line"/></div>
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">BACKGROUND IMAGE</label><label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.025] px-4 py-4 text-sm text-zinc-300 transition hover:border-accent/50"><ImagePlus size={17} className="text-accent"/> Upload an image<input type="file" accept="image/*" onChange={handleImage} className="hidden"/></label><p className="mt-1 text-[11px] text-zinc-600">Optional. Image stays in your browser.</p></div>
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">LAYOUT · 9 OPTIONS</label><div className="grid grid-cols-3 gap-2">{templates.map(item => <button key={item.id} type="button" onClick={() => setTemplate(item.id)} className={'rounded-xl border px-2 py-3 text-xs font-semibold transition ' + (template === item.id ? 'border-accent bg-accent/10 text-accent' : 'border-white/10 bg-white/[0.025] text-zinc-400 hover:border-white/25')}>{item.label}</button>)}</div></div>
        <div><label className="mb-2 block text-xs font-semibold text-zinc-400">TYPOGRAPHY</label><select value={fontFamily} onChange={e => setFontFamily(e.target.value)} className="w-full rounded-xl border border-white/10 bg-[#1b1b20] px-4 py-3 text-sm text-white outline-none focus:border-accent">{fontOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>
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
