import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Clock3, Download, FileAudio, FileVideo, Filter, RefreshCw, XCircle } from 'lucide-react';
import { api } from '../services/api.js';

const labels = { video_compression: 'Video compression', video_resizing: 'Video resizing', video_to_mp3: 'Video to MP3', audio_enhancement: 'Audio enhancement' };
const prettyBytes = (value = 0) => { if (!value) return '—'; const units = ['B', 'KB', 'MB', 'GB']; let size = value; let unit = 0; while (size >= 1024 && unit < units.length - 1) { size /= 1024; unit += 1; } return `${size.toFixed(unit ? 1 : 0)} ${units[unit]}`; };
const prettyDate = (value) => value ? new Date(value).toLocaleString() : '—';

export default function MediaHistory() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState('');
  const loadHistory = async () => {
    setLoading(true); setError('');
    try { const response = await api.get('/media/jobs', { params: { page, limit: 8, ...(status !== 'all' ? { status } : {}) } }); setData(response.data.data); }
    catch (err) { setError(err.response?.data?.message || 'Unable to load processing history.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadHistory(); }, [page, status]);
  const downloadJob = async (job) => {
    setDownloading(job.jobId);
    try {
      const response = await api.get(job.downloadUrl, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a'); link.href = url;
      const base = (job.originalName || 'creatorhub-file').split('.').slice(0, -1).join('.') || 'creatorhub-file';
      link.download = `${base}-processed.${job.type === 'video_to_mp3' || job.type === 'audio_enhancement' ? 'mp3' : 'mp4'}`;
      document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
    } catch { setError('Download failed. The temporary output may have expired.'); }
    finally { setDownloading(''); }
  };
  const summary = data?.summary || {};
  const metrics = [{ label: 'Total jobs', value: summary.totalJobs ?? 0, icon: Activity }, { label: 'Completed', value: summary.completedJobs ?? 0, icon: CheckCircle2 }, { label: 'In progress', value: summary.activeJobs ?? 0, icon: Clock3 }, { label: 'Failed', value: summary.failedJobs ?? 0, icon: XCircle }];
  return (
    <section className="mt-10 scroll-mt-6" id="activity-history">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="flex items-center gap-2 text-xs font-bold tracking-[.18em] text-accent"><Activity size={14}/> CREATOR ACTIVITY</div><h2 className="mt-3 font-display text-xl font-semibold">Processing history & analytics</h2><p className="mt-1 text-sm text-zinc-500">Track your media jobs, results and recent activity.</p></div><button onClick={loadHistory} className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:border-accent/30 hover:text-accent"><RefreshCw size={14}/> Refresh</button></div>
      <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">{metrics.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5"><div className="flex items-center justify-between gap-2 text-xs text-zinc-500"><span>{label}</span><Icon size={15} className="text-accent"/></div><div className="mt-3 font-display text-2xl font-semibold">{value}</div></div>)}</div>
      <div className="mt-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
        <div className="flex flex-col gap-3 border-b border-white/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2 text-sm font-semibold"><Filter size={15} className="text-accent"/> Recent jobs</div><select aria-label="Filter jobs by status" value={status} onChange={(event) => { setPage(1); setStatus(event.target.value); }} className="w-full rounded-lg border border-white/10 bg-[#111115] px-3 py-2 text-xs text-zinc-300 outline-none sm:w-auto"><option value="all">All statuses</option><option value="queued">Queued</option><option value="processing">Processing</option><option value="completed">Completed</option><option value="failed">Failed</option></select></div>
        {error && <div className="m-4 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-xs text-red-300">{error}</div>}
        {loading ? <div className="p-8 text-center text-sm text-zinc-500">Loading your activity…</div> : !data?.jobs?.length ? <div className="p-8 text-center"><Activity className="mx-auto text-zinc-600" size={24}/><p className="mt-3 text-sm font-medium text-zinc-300">No processing jobs yet</p><p className="mt-1 text-xs text-zinc-600">Your completed video and audio tasks will appear here.</p></div> : <div className="divide-y divide-white/[0.06]">
          {data.jobs.map((job) => <article key={job.jobId} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex min-w-0 items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-accent">{job.type.includes('audio') || job.type === 'video_to_mp3' ? <FileAudio size={17}/> : <FileVideo size={17}/>}</span><div className="min-w-0"><h3 className="truncate text-sm font-semibold text-zinc-200">{job.originalName || labels[job.type]}</h3><p className="mt-1 text-xs text-zinc-500">{labels[job.type] || job.type} · {prettyDate(job.createdAt)}</p><p className="mt-1 text-[11px] text-zinc-600">Input {prettyBytes(job.input?.sizeBytes)}{job.outputSizeBytes ? ` · Output ${prettyBytes(job.outputSizeBytes)}` : ''}</p></div></div><div className="flex items-center justify-between gap-3 sm:justify-end"><span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold capitalize ${job.status === 'completed' ? 'border-accent/20 text-accent' : job.status === 'failed' ? 'border-red-400/20 text-red-300' : 'border-white/10 text-zinc-400'}`}>{job.status}</span>{job.downloadUrl && <button disabled={downloading === job.jobId} onClick={() => downloadJob(job)} className="inline-flex items-center gap-1.5 rounded-lg border border-accent/20 px-3 py-2 text-xs font-semibold text-accent transition hover:bg-accent/[0.07] disabled:opacity-50"><Download size={13}/>{downloading === job.jobId ? 'Preparing…' : 'Download'}</button>}</div></article>)}
        </div>}
        {data?.pagination?.pages > 1 && <div className="flex items-center justify-between border-t border-white/[0.07] p-4 text-xs text-zinc-500"><span>Page {data.pagination.page} of {data.pagination.pages} · {data.pagination.total} jobs</span><div className="flex gap-2"><button disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-lg border border-white/10 px-3 py-2 disabled:opacity-30">Previous</button><button disabled={page >= data.pagination.pages || loading} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-white/10 px-3 py-2 disabled:opacity-30">Next</button></div></div>}
      </div>
    </section>
  );
}
