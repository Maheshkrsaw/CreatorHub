import { useEffect, useState } from 'react';
import { AlertCircle, Check, Clipboard, Download, FileAudio, LoaderCircle, Mic2, RefreshCw, UploadCloud, X } from 'lucide-react';
import { api } from '../services/api.js';

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong. Please try again.';
}

export default function AudioToText({ onClose }) {
  const [file, setFile] = useState(null);
  const [language, setLanguage] = useState('auto');
  const [prompt, setPrompt] = useState('');
  const [phase, setPhase] = useState('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [editableTranscript, setEditableTranscript] = useState('');

  useEffect(() => {
    if (!job?.jobId || !['queued', 'processing'].includes(job.status)) return undefined;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const response = await api.get(`/media/jobs/${job.jobId}`);
        if (cancelled) return;
        const next = response.data.data;
        setJob(current => ({ ...current, ...next }));
        if (next.status === 'completed') { setEditableTranscript(next.transcript || ''); setPhase('completed'); }
        if (next.status === 'failed') {
          setPhase('failed');
          setError(next.errorMessage || 'Transcription failed. Please try again.');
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
    setJob(null); setError(''); setPhase('idle'); setUploadProgress(0); setCopied(false); setEditableTranscript('');
  };
  const reset = () => {
    setFile(null); setJob(null); setError(''); setPhase('idle'); setUploadProgress(0); setCopied(false);
    setPrompt('');
  };
  const handleSubmit = async event => {
    event.preventDefault();
    if (!file || ['uploading', 'submitting', 'queued', 'processing'].includes(phase)) return;
    setError(''); setJob(null); setPhase('uploading'); setUploadProgress(0);
    try {
      const formData = new FormData();
      formData.append('audio', file);
      const upload = await api.post('/media/audio/transcriptions/uploads', formData, {
        timeout: 0,
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: event => { if (event.total) setUploadProgress(Math.round(event.loaded * 100 / event.total)); },
      });
      setPhase('submitting');
      const { uploadId, originalName, audio } = upload.data.data;
      const response = await api.post('/media/audio/transcriptions', {
        uploadId, originalName, language, prompt: prompt.trim() || undefined,
      });
      const queued = response.data.data;
      setJob({ jobId: queued.jobId, status: queued.status || 'processing', originalName, input: audio, transcript: null });
      setPhase('processing');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setPhase('failed');
    }
  };

  const busy = ['uploading', 'submitting', 'queued', 'processing'].includes(phase);
  const transcript = editableTranscript || job?.transcript || '';
  const downloadTranscript = () => {
    const blob = new Blob([transcript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${(job?.originalName || 'transcript').replace(/\.[^.]+$/, '')}-transcript.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };
  const copyTranscript = async () => {
    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Clipboard access was blocked by your browser. Select and copy the transcript manually.');
    }
  };

  return <section className="mt-8 rounded-3xl border border-accent/20 bg-[#101014] p-5 shadow-glow sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><div className="flex items-center gap-2 text-xs font-bold tracking-[.18em] text-accent"><Mic2 size={15}/> AUDIO TOOL</div><h2 className="mt-3 font-display text-2xl font-semibold">Audio to Text</h2><p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">Turn recorded speech into editable text. Supports multilingual recordings and language hints.</p></div>
      <button type="button" onClick={onClose} aria-label="Close audio to text" className="rounded-xl border border-white/10 p-2 text-zinc-400 hover:text-white"><X size={18}/></button>
    </div>
    <form onSubmit={handleSubmit} className="mt-7 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
      <div>
        <label htmlFor="creatorhub-transcription-file" className="mb-2 block text-sm font-medium text-zinc-200">Choose audio recording</label>
        <label htmlFor="creatorhub-transcription-file" className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.025] px-5 py-7 text-center hover:border-accent/40">
          <UploadCloud size={27} className="text-accent"/><span className="mt-3 text-sm font-semibold text-white">{file ? file.name : 'Click to select an audio file'}</span><span className="mt-1 text-xs text-zinc-500">{file ? formatBytes(file.size) : 'MP3, WAV, M4A, MP4, MPEG, OGG, FLAC or WEBM · Max 25 MB'}</span>
          <input id="creatorhub-transcription-file" className="sr-only" type="file" accept=".mp3,.wav,.m4a,.mp4,.mpeg,.mpga,.ogg,.flac,.webm,audio/*,video/mp4,video/webm" onChange={handleFileChange} disabled={busy}/>
        </label>
        {phase === 'uploading' && <div className="mt-4"><div className="mb-2 flex justify-between text-xs text-zinc-400"><span>Uploading audio</span><span>{uploadProgress}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${uploadProgress}%` }}/></div></div>}
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <label className="text-xs font-medium text-zinc-400">Recording language
            <select value={language} onChange={event => setLanguage(event.target.value)} disabled={busy} className="mt-2 w-full rounded-xl border border-white/10 bg-[#18181d] px-3 py-3 text-sm text-white outline-none focus:border-accent">
              <option value="auto">Auto detect</option><option value="en">English</option><option value="hi">Hindi</option><option value="bn">Bengali</option>
            </select>
          </label>
          <label className="text-xs font-medium text-zinc-400">Context (optional)
            <input value={prompt} onChange={event => setPrompt(event.target.value)} maxLength={500} disabled={busy} placeholder="e.g. React and JavaScript discussion" className="mt-2 w-full rounded-xl border border-white/10 bg-[#18181d] px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-accent"/>
          </label>
        </div>
      </div>
      <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.025] p-5">
        <div><div className="flex items-center gap-2 text-sm font-semibold text-white"><FileAudio size={17} className="text-accent"/> Transcription settings</div><p className="mt-2 text-sm leading-6 text-zinc-400">Uses OpenAI's gpt-transcribe model. Context helps recognize technical terms and names. The original recording is not modified.</p><div className="mt-4 flex flex-wrap gap-2 text-xs"><span className="rounded-lg bg-white/5 px-3 py-2 text-zinc-300">Hindi & English</span><span className="rounded-lg bg-white/5 px-3 py-2 text-zinc-300">Auto language</span><span className="rounded-lg bg-white/5 px-3 py-2 text-zinc-300">Editable transcript</span></div></div>
        <button type="submit" disabled={!file || busy} className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-ink hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40">{busy ? <><LoaderCircle size={17} className="animate-spin"/>{phase === 'uploading' ? 'Uploading…' : phase === 'submitting' ? 'Starting…' : 'Transcribing…'}</> : <><Mic2 size={17}/> Transcribe audio</>}</button>
      </div>
    </form>
    {error && <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/[0.07] p-4 text-sm text-red-200"><AlertCircle size={17} className="mt-0.5 shrink-0"/><span>{error}</span></div>}
    {job && <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.025] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs text-zinc-500">TRANSCRIPTION JOB</div><div className="mt-1 break-all text-sm font-semibold text-white">{job.originalName}</div></div><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${phase === 'completed' ? 'bg-accent/10 text-accent' : phase === 'failed' ? 'bg-red-400/10 text-red-300' : 'bg-sky-400/10 text-sky-300'}`}>{job.status}</span></div>
      {['queued', 'processing'].includes(job.status) && <div className="mt-4 flex items-center gap-2 text-sm text-zinc-400"><LoaderCircle size={16} className="animate-spin text-accent"/>Transcribing your recording…</div>}
      {job.input && <div className="mt-4 grid gap-3 text-xs sm:grid-cols-3"><div className="rounded-xl bg-black/20 p-3"><div className="text-zinc-500">File size</div><div className="mt-1 font-semibold text-white">{formatBytes(job.input.sizeBytes ?? file?.size)}</div></div><div className="rounded-xl bg-black/20 p-3"><div className="text-zinc-500">Duration</div><div className="mt-1 font-semibold text-white">{job.input.durationSeconds?.toFixed(1) || '—'} sec</div></div><div className="rounded-xl bg-black/20 p-3"><div className="text-zinc-500">Detected language</div><div className="mt-1 font-semibold uppercase text-white">{job.detectedLanguage || language}</div></div></div>}
      {phase === 'completed' && <div className="mt-5 rounded-2xl border border-accent/20 bg-accent/[0.045] p-4 sm:p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="text-sm font-semibold text-accent">Transcript ready</div><div className="flex flex-wrap gap-2"><button type="button" onClick={copyTranscript} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10">{copied ? <Check size={14}/> : <Clipboard size={14}/>} {copied ? 'Copied' : 'Copy text'}</button><button type="button" onClick={downloadTranscript} className="inline-flex items-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-bold text-ink hover:bg-lime-300"><Download size={14}/> Download .txt</button></div></div><textarea value={editableTranscript || transcript} onChange={event => setEditableTranscript(event.target.value)} rows={10} className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-black/20 p-4 text-sm leading-7 text-zinc-200 outline-none"/></div>}
      {phase === 'failed' && <button type="button" onClick={reset} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-lime-300"><RefreshCw size={15}/> Try another recording</button>}
    </div>}
    <p className="mt-5 text-xs leading-5 text-zinc-600">Maximum upload size: 25 MB. Audio files and transcripts are stored temporarily and cleaned up after approximately 24 hours. OpenAI API usage is billed separately from ChatGPT.</p>
  </section>;
}
