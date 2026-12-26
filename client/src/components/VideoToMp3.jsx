import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileAudio, LoaderCircle, RefreshCw, UploadCloud, X } from 'lucide-react';
import { api } from '../services/api.js';

const POLL_INTERVAL_MS = 2000;

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds)) return '—';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.round(seconds % 60);
  return minutes ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;
}

function getErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong. Please try again.';
}

export default function VideoToMp3({ onClose }) {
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
        const nextJob = response.data.data;
        setJob(nextJob);
        if (nextJob.status === 'completed') setPhase('completed');
        if (nextJob.status === 'failed') {
          setPhase('failed');
          setError(nextJob.errorMessage || 'MP3 extraction failed. Please try another video.');
        }
      } catch (pollError) {
        if (cancelled) return;
        setError(getErrorMessage(pollError));
        setPhase('failed');
      }
    }, POLL_INTERVAL_MS);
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

  const resetTool = () => {
    setFile(null);
    setPhase('idle');
    setUploadProgress(0);
    setJob(null);
    setError('');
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
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total));
        },
      });
      setPhase('submitting');
      const { uploadId, originalName, video } = uploadResponse.data.data;
      const extractionResponse = await api.post('/media/to-mp3', { uploadId, originalName });
      const queuedJob = extractionResponse.data.data;
      setJob({
        jobId: queuedJob.jobId,
        status: queuedJob.status || 'queued',
        preset: 'mp3',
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

  const isBusy = ['uploading', 'submitting', 'queued', 'processing'].includes(phase);

  return (
    <section className="mt-8 rounded-3xl border border-accent/20 bg-[#101014] p-5 shadow-glow sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold tracking-[.18em] text-accent"><FileAudio size={15}/> AUDIO TOOL</div>
          <h2 className="mt-3 font-display text-2xl font-semibold">Video to MP3</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">Extract the audio track from a video and save it as a high-quality MP3 file.</p>
        </div>
        <button type="button" onClick={onClose} className="rounded-xl border border-white/10 p-2 text-zinc-400 transition hover:text-white" aria-label="Close video to MP3"><X size={18}/></button>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <div>
          <label htmlFor="creatorhub-mp3-file" className="mb-2 block text-sm font-medium text-zinc-200">Choose video</label>
          <label htmlFor="creatorhub-mp3-file" className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.025] px-5 py-7 text-center transition hover:border-accent/40 hover:bg-accent/[0.035]">
            <UploadCloud size={27} className="text-accent"/>
            <span className="mt-3 text-sm font-semibold text-white">{file ? file.name : 'Click to select a video'}</span>
            <span className="mt-1 text-xs text-zinc-500">{file ? formatBytes(file.size) : 'MP4, MOV, WEBM, MKV and other supported video formats'}</span>
            <input id="creatorhub-mp3-file" className="sr-only" type="file" accept="video/*,.m4v,.mkv,.avi,.mpeg,.mpg,.3gp" onChange={handleFileChange} disabled={isBusy}/>
          </label>
          {phase === 'uploading' && <div className="mt-4"><div className="mb-2 flex justify-between text-xs text-zinc-400"><span>Uploading video</span><span>{uploadProgress}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-accent transition-all" style={{ width: `${uploadProgress}%` }}/></div></div>}
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.025] p-5">
          <div>
            <div className="text-sm font-semibold text-white">MP3 audio output</div>
            <p className="mt-2 text-sm leading-6 text-zinc-400">Audio is extracted at 192 kbps MP3 quality. The original video is not changed.</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs"><span className="rounded-lg bg-white/5 px-3 py-2 text-zinc-300">.mp3 format</span><span className="rounded-lg bg-white/5 px-3 py-2 text-zinc-300">192 kbps</span></div>
          </div>
          <button type="submit" disabled={!file || isBusy} className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-ink transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-40">
            {isBusy ? <><LoaderCircle size={17} className="animate-spin"/>{phase === 'uploading' ? 'Uploading…' : phase === 'submitting' ? 'Starting…' : 'Extracting audio…'}</> : <><FileAudio size={17}/> Convert to MP3</>}
          </button>
        </div>
      </form>

      {error && <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/[0.07] p-4 text-sm text-red-200"><AlertCircle size={17} className="mt-0.5 shrink-0"/><span>{error}</span></div>}

      {job && <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.025] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><div className="text-xs text-zinc-500">MP3 EXTRACTION JOB</div><div className="mt-1 break-all text-sm font-semibold text-white">{job.originalName}</div></div><span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${phase === 'completed' ? 'bg-accent/10 text-accent' : phase === 'failed' ? 'bg-red-400/10 text-red-300' : 'bg-sky-400/10 text-sky-300'}`}>{job.status}</span></div>
        {['queued', 'processing'].includes(job.status) && <div className="mt-4 flex items-center gap-2 text-sm text-zinc-400"><LoaderCircle size={16} className="animate-spin text-accent"/>{job.status === 'queued' ? 'Waiting for a processing slot…' : 'Extracting audio. Keep this page open…'}</div>}
        {job.input && <div className="mt-4 grid gap-3 text-xs sm:grid-cols-3"><div className="rounded-xl bg-black/20 p-3"><div className="text-zinc-500">Video size</div><div className="mt-1 font-semibold text-white">{formatBytes(job.input.sizeBytes ?? file?.size)}</div></div><div className="rounded-xl bg-black/20 p-3"><div className="text-zinc-500">Video resolution</div><div className="mt-1 font-semibold text-white">{job.input.width} × {job.input.height}</div></div><div className="rounded-xl bg-black/20 p-3"><div className="text-zinc-500">Audio track</div><div className="mt-1 font-semibold text-white">{job.input.audioCodec || 'Detected'}</div></div></div>}
        {phase === 'completed' && job.output?.downloadUrl && <div className="mt-5 rounded-2xl border border-accent/20 bg-accent/[0.045] p-4 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-accent"><CheckCircle2 size={18}/> MP3 ready — preview your audio</div>
          <audio key={job.jobId} src={job.output.downloadUrl} controls preload="metadata" className="mt-4 w-full"/>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-zinc-400">Listen to the extracted audio before downloading.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => { setJob(null); setPhase('idle'); setError(''); }} className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"><RefreshCw size={15}/> Recreate</button>
              <a href={job.output.downloadUrl} download className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-lime-300"><Download size={16}/> Download MP3</a>
            </div>
          </div>
        </div>}
        {phase === 'failed' && <button type="button" onClick={resetTool} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-lime-300"><RefreshCw size={15}/> Try another video</button>}
      </div>}
      <p className="mt-5 text-xs leading-5 text-zinc-600">Uploaded videos and extracted MP3 files are stored temporarily and automatically cleaned up after 24 hours.</p>
    </section>
  );
}
