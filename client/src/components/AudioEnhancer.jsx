import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, AudioLines, LoaderCircle, RefreshCw, UploadCloud, X } from 'lucide-react';
import { api } from '../services/api.js';

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong. Please try again.';
}

export default function AudioEnhancer({ onClose }) {
  const [file, setFile] = useState(null);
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
        const next = response.data.data;
        setJob(next);
        if (next.status === 'completed') setPhase('completed');
        if (next.status === 'failed') {
          setPhase('failed');
          setError(next.errorMessage || 'Audio enhancement failed. Please try another file.');
        }
      } catch (pollError) {
        if (cancelled) return;
        setError(getErrorMessage(pollError));
        setPhase('failed');
      }
    }, 2000);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [job]);

  const handleFileChange = event => {
    setFile(event.target.files?.[0] || null);
    setJob(null); setError(''); setPhase('idle'); setUploadProgress(0);
  };
  const reset = () => { setFile(null); setJob(null); setError(''); setPhase('idle'); setUploadProgress(0); };
  const handleSubmit = async event => {
    event.preventDefault();
    if (!file || ['uploading', 'submitting', 'queued', 'processing'].includes(phase)) return;
    setError(''); setJob(null); setPhase('uploading'); setUploadProgress(0);
    try {
      const formData = new FormData();
      formData.append('audio', file);
      const upload = await api.post('/media/audio/uploads', formData, {
        timeout: 0,
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: event => { if (event.total) setUploadProgress(Math.round(event.loaded * 100 / event.total)); },
      });
      setPhase('submitting');
      const { uploadId, originalName, audio } = upload.data.data;
      const response = await api.post('/media/audio/enhance', { uploadId, originalName });
      const queued = response.data.data;
      setJob({ jobId: queued.jobId, status: queued.status || 'queued', originalName, input: audio, output: null });
      setPhase(queued.status === 'completed' ? 'completed' : 'queued');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setPhase('failed');
    }
  };

  const busy = ['uploading', 'submitting', 'queued', 'processing'].includes(phase);
  return <section className="mt-8 rounded-3xl border border-accent/20 bg-[#101014] p-5 shadow-glow sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><div className="flex items-center gap-2 text-xs font-bold tracking-[.18em] text-accent"><AudioLines size={15}/> AUDIO TOOL</div><h2 className="mt-3 font-display text-2xl font-semibold">Audio Enhancer</h2><p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">Reduce steady background noise, remove low rumble and normalize loudness for clearer, more consistent audio.</p></div>
      <button type="button" onClick={onClose} aria-label="Close audio enhancer" className="rounded-xl border border-white/10 p-2 text-zinc-400 hover:text-white"><X size={18}/></button>
    </div>
    <form onSubmit={handleSubmit} className="mt-7 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
      <div><label htmlFor="creatorhub-audio-file" className="mb-2 block text-sm font-medium text-zinc-200">Choose audio file</label>
        <label htmlFor="creatorhub-audio-file" className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.025] px-5 py-7 text-center hover:border-accent/40">
          <UploadCloud size={27} className="text-accent"/><span className="mt-3 text-sm font-semibold text-white">{file ? file.name : 'Click to select an audio file'}</span><span className="mt-1 text-xs text-zinc-500">{file ? formatBytes(file.size) : 'MP3, WAV, M4A, AAC, OGG or FLAC'}</span>
          <input id="creatorhub-audio-file" className="sr-only" type="file" accept=".mp3,.wav,.m4a,.aac,.ogg,.flac,.wma,.aiff,audio/*" onChange={handleFileChange} disabled={busy}/>
        </label>
        {phase === 'uploading' && <div className="mt-4"><div className="mb-2 flex justify-between text-xs text-zinc-400"><span>Uploading audio</span><span>{uploadProgress}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${uploadProgress}%` }}/></div></div>}
      </div>
      <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.025] p-5"><div><div className="text-sm font-semibold text-white">Voice cleanup profile</div><p className="mt-2 text-sm leading-6 text-zinc-400">Applies a voice-focused high-pass and low-pass filter, FFmpeg noise reduction, and loudness normalization. Output is MP3 at 192 kbps.</p><div className="mt-4 flex flex-wrap gap-2 text-xs"><span className="rounded-lg bg-white/5 px-3 py-2 text-zinc-300">Noise reduction</span><span className="rounded-lg bg-white/5 px-3 py-2 text-zinc-300">Loudness balance</span></div></div>
        <button type="submit" disabled={!file || busy} className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-ink hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40">{busy ? <><LoaderCircle size={17} className="animate-spin"/>{phase === 'uploading' ? 'Uploading…' : phase === 'submitting' ? 'Starting…' : 'Enhancing audio…'}</> : <><AudioLines size={17}/> Enhance audio</>}</button>
      </div>
    </form>
    {error && <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/[0.07] p-4 text-sm text-red-200"><AlertCircle size={17} className="mt-0.5 shrink-0"/><span>{error}</span></div>}
    {job && <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.025] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs text-zinc-500">AUDIO ENHANCEMENT JOB</div><div className="mt-1 break-all text-sm font-semibold text-white">{job.originalName}</div></div><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${phase === 'completed' ? 'bg-accent/10 text-accent' : phase === 'failed' ? 'bg-red-400/10 text-red-300' : 'bg-sky-400/10 text-sky-300'}`}>{job.status}</span></div>
      {['queued', 'processing'].includes(job.status) && <div className="mt-4 flex items-center gap-2 text-sm text-zinc-400"><LoaderCircle size={16} className="animate-spin text-accent"/>{job.status === 'queued' ? 'Waiting for a processing slot…' : 'Cleaning audio…'}</div>}
      {job.input && <div className="mt-4 grid gap-3 text-xs sm:grid-cols-3"><div className="rounded-xl bg-black/20 p-3"><div className="text-zinc-500">Input size</div><div className="mt-1 font-semibold text-white">{formatBytes(job.input.sizeBytes ?? file?.size)}</div></div><div className="rounded-xl bg-black/20 p-3"><div className="text-zinc-500">Duration</div><div className="mt-1 font-semibold text-white">{job.input.durationSeconds?.toFixed(1) || '—'} sec</div></div><div className="rounded-xl bg-black/20 p-3"><div className="text-zinc-500">Audio format</div><div className="mt-1 font-semibold text-white">{job.input.audioCodec || 'Detected'}</div></div></div>}
      {phase === 'completed' && job.output?.downloadUrl && <div className="mt-5 rounded-2xl border border-accent/20 bg-accent/[0.045] p-4 sm:p-5"><div className="flex items-center gap-2 text-sm font-semibold text-accent"><CheckCircle2 size={18}/> Enhanced audio ready — preview it</div><audio key={job.jobId} src={job.output.downloadUrl} controls preload="metadata" className="mt-4 w-full"/><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-zinc-400">Listen to the result before downloading.</p><div className="flex flex-wrap gap-2"><button type="button" onClick={() => { setJob(null); setPhase('idle'); setError(''); }} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10"><RefreshCw size={15}/> Recreate</button><a href={job.output.downloadUrl} download className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-ink hover:bg-lime-300"><Download size={16}/> Download MP3</a></div></div></div>}
      {phase === 'failed' && <button type="button" onClick={reset} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-lime-300"><RefreshCw size={15}/> Try another audio file</button>}
    </div>}
    <p className="mt-5 text-xs leading-5 text-zinc-600">Audio uploads and enhanced files are stored temporarily and automatically cleaned up after 24 hours. Results depend on the source recording; severe distortion cannot be fully repaired.</p>
  </section>;
}
