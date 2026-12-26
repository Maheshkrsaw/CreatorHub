import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileVideo, LoaderCircle, RefreshCw, UploadCloud, X } from 'lucide-react';
import { api } from '../services/api.js';

const ratios = [
  { value: 'portrait', ratio: '9:16', title: 'Reels & Shorts', size: '1080 × 1920', description: 'Vertical video for Instagram Reels, YouTube Shorts and TikTok.' },
  { value: 'square', ratio: '1:1', title: 'Square video', size: '1080 × 1080', description: 'Square format for social feed posts.' },
  { value: 'landscape', ratio: '16:9', title: 'YouTube', size: '1920 × 1080', description: 'Widescreen format for YouTube and desktop viewing.' },
];

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong. Please try again.';
}

export default function VideoResizer({ onClose }) {
  const [file, setFile] = useState(null);
  const [preset, setPreset] = useState('portrait');
  const [phase, setPhase] = useState('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!job?.jobId || !['queued', 'processing'].includes(job.status)) return undefined;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const response = await api.get(`/media/jobs/${job.jobId}`);
        if (cancelled) return;
        const nextJob = response.data.data;
        setJob(nextJob);
        if (nextJob.status === 'completed') setPhase('completed');
        if (nextJob.status === 'failed') {
          setPhase('failed');
          setError(nextJob.errorMessage || 'Video resizing failed. Please try another video.');
        }
      } catch (pollError) {
        if (cancelled) return;
        setError(getErrorMessage(pollError));
        setPhase('failed');
      }
    }, 2000);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [job]);

  const handleFileChange = (event) => {
    setFile(event.target.files?.[0] || null);
    setJob(null);
    setError('');
    setPhase('idle');
    setUploadProgress(0);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file || ['uploading', 'submitting', 'queued', 'processing'].includes(phase)) return;
    setError('');
    setJob(null);
    setPhase('uploading');
    setUploadProgress(0);
    try {
      const formData = new FormData();
      formData.append('video', file);
      const uploadResponse = await api.post('/media/uploads', formData, {
        timeout: 0,
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (event) => {
          if (event.total) setUploadProgress(Math.round((event.loaded * 100) / event.total));
        },
      });
      setPhase('submitting');
      const { uploadId, originalName, video } = uploadResponse.data.data;
      const resizeResponse = await api.post('/media/resize', { uploadId, originalName, preset });
      const queuedJob = resizeResponse.data.data;
      setJob({
        jobId: queuedJob.jobId,
        status: queuedJob.status || 'queued',
        preset: queuedJob.preset,
        originalName,
        input: video,
        output: null,
      });
      setPhase(queuedJob.status === 'completed' ? 'completed' : 'queued');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setPhase('failed');
    }
  };

  const resetTool = () => {
    setFile(null);
    setPreset('portrait');
    setPhase('idle');
    setUploadProgress(0);
    setJob(null);
    setError('');
  };

  const isBusy = ['uploading', 'submitting', 'queued', 'processing'].includes(phase);
  const selectedRatio = ratios.find((item) => item.value === (job?.preset || preset));

  return (
    <section className="mt-8 rounded-3xl border border-accent/20 bg-[#101014] p-5 shadow-glow sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold tracking-[.18em] text-accent"><FileVideo size={15}/> VIDEO TOOL</div>
          <h2 className="mt-3 font-display text-2xl font-semibold">Video resizer</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">Resize your video for popular creator platforms. Your full video stays visible with padding where needed.</p>
        </div>
        <button type="button" onClick={onClose} className="rounded-xl border border-white/10 p-2 text-zinc-400 transition hover:text-white" aria-label="Close video resizer"><X size={18}/></button>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <div>
          <label htmlFor="creatorhub-resize-file" className="mb-2 block text-sm font-medium text-zinc-200">Choose video</label>
          <label htmlFor="creatorhub-resize-file" className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.025] px-5 py-7 text-center transition hover:border-accent/40 hover:bg-accent/[0.035]">
            <UploadCloud size={27} className="text-accent"/>
            <span className="mt-3 text-sm font-semibold text-white">{file ? file.name : 'Click to select a video'}</span>
            <span className="mt-1 text-xs text-zinc-500">{file ? formatBytes(file.size) : 'MP4, MOV, WEBM, MKV and other supported video formats'}</span>
            <input id="creatorhub-resize-file" className="sr-only" type="file" accept="video/*,.m4v,.mkv,.avi,.mpeg,.mpg,.3gp" onChange={handleFileChange} disabled={isBusy}/>
          </label>
          {phase === 'uploading' && <div className="mt-4"><div className="mb-2 flex justify-between text-xs text-zinc-400"><span>Uploading video</span><span>{uploadProgress}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${uploadProgress}%` }}/></div></div>}
          <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.025] p-4 text-xs text-zinc-400">
            <div className="font-semibold text-white">How resizing works</div>
            <p className="mt-1 leading-5">The output uses the selected dimensions. The original video is scaled proportionally and centered on a black background, so no content is cropped or stretched.</p>
          </div>
        </div>

        <div className="flex flex-col">
          <span className="text-sm font-medium text-zinc-200">Choose output format</span>
          <div className="mt-3 grid gap-3">
            {ratios.map((item) => <label key={item.value} className={`cursor-pointer rounded-2xl border p-4 transition ${preset === item.value ? 'border-accent/50 bg-accent/[0.07]' : 'border-white/10 bg-white/[0.02] hover:border-white/20'}`}>
              <span className="flex items-start gap-3"><input type="radio" name="resize-preset" value={item.value} checked={preset === item.value} onChange={() => setPreset(item.value)} disabled={isBusy} className="mt-1 accent-lime-400"/><span className="min-w-0"><span className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-white">{item.title}</span><span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] text-accent">{item.ratio}</span></span><span className="mt-1 block text-xs text-zinc-500">{item.description}</span><span className="mt-2 block text-[11px] text-zinc-400">{item.size} MP4</span></span></span>
            </label>)}
          </div>
          <button type="submit" disabled={!file || isBusy} className="mt-5 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-ink transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40">
            {isBusy ? <><LoaderCircle size={17} className="animate-spin"/>{phase === 'uploading' ? 'Uploading…' : phase === 'submitting' ? 'Starting…' : 'Resizing video…'}</> : <><UploadCloud size={17}/> Resize video</>}
          </button>
        </div>
      </form>

      {error && <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/[0.07] p-4 text-sm text-red-200"><AlertCircle size={17} className="mt-0.5 shrink-0"/><span>{error}</span></div>}

      {job && <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.025] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs text-zinc-500">RESIZE JOB</div><div className="mt-1 break-all text-sm font-semibold text-white">{job.originalName}</div></div><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${phase === 'completed' ? 'bg-accent/10 text-accent' : phase === 'failed' ? 'bg-red-400/10 text-red-300' : 'bg-sky-400/10 text-sky-300'}`}>{job.status}</span></div>
        {['queued', 'processing'].includes(job.status) && <div className="mt-4 flex items-center gap-2 text-sm text-zinc-400"><LoaderCircle size={16} className="animate-spin text-accent"/>{job.status === 'queued' ? 'Waiting for a processing slot…' : 'Resizing your video. Keep this page open…'}</div>}
        {job.input && <div className="mt-4 grid gap-3 text-xs sm:grid-cols-3"><div className="rounded-xl bg-black/20 p-3"><div className="text-zinc-500">Original size</div><div className="mt-1 font-semibold text-white">{formatBytes(job.input.sizeBytes ?? file?.size)}</div></div><div className="rounded-xl bg-black/20 p-3"><div className="text-zinc-500">Original resolution</div><div className="mt-1 font-semibold text-white">{job.input.width} × {job.input.height}</div></div><div className="rounded-xl bg-black/20 p-3"><div className="text-zinc-500">Output format</div><div className="mt-1 font-semibold text-white">{selectedRatio?.ratio || job.preset}</div></div></div>}
        {phase === 'completed' && job.output?.downloadUrl && <div className="mt-5 rounded-2xl border border-accent/20 bg-accent/[0.045] p-4 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-accent"><CheckCircle2 size={18}/> Resize complete — preview your result</div>
          <video key={job.jobId} src={job.output.downloadUrl} controls playsInline preload="metadata" className="mt-4 max-h-[420px] w-full rounded-xl bg-black"/>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-zinc-400">Check the framing and dimensions before downloading. Not satisfied? Recreate it with another aspect ratio.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => { setJob(null); setPhase('idle'); setError(''); }} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"><RefreshCw size={15}/> Recreate</button>
              <a href={job.output.downloadUrl} download className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-lime-300"><Download size={16}/> Download MP4</a>
            </div>
          </div>
        </div>}
        {phase === 'failed' && <button type="button" onClick={resetTool} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-lime-300"><RefreshCw size={15}/> Try another video</button>}
      </div>}
      <p className="mt-5 text-xs leading-5 text-zinc-600">Uploads and resized outputs are stored temporarily and automatically cleaned up after 24 hours.</p>
    </section>
  );
}
