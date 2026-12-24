import { useState } from 'react';
import { ArrowLeft, Command, LoaderCircle, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { clearAuthError, signIn, signUp } from '../features/auth/authSlice.js';

export default function AuthPanel({ mode, onClose, onModeChange }) {
  const dispatch = useDispatch();
  const { status, error } = useSelector(state => state.auth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const isRegister = mode === 'register';

  async function handleSubmit(event) {
    event.preventDefault();
    const action = isRegister
      ? signUp({ name, email, password })
      : signIn({ email, password });
    const result = await dispatch(action);
    if (result.meta.requestStatus === 'fulfilled') onClose();
  }

  function switchMode(nextMode) {
    dispatch(clearAuthError());
    onModeChange(nextMode);
  }

  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="auth-title">
    <div className="relative my-auto w-full max-w-md rounded-3xl border border-white/10 bg-[#111114] p-7 shadow-2xl sm:p-9">
      <button type="button" onClick={onClose} aria-label="Close" className="absolute right-5 top-5 rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white"><X size={18}/></button>
      <div className="mb-8 flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-ink"><Command size={19}/></span><span className="font-display text-xl font-bold">creator<span className="text-accent">hub</span></span></div>
      <button type="button" onClick={onClose} className="mb-5 inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-white"><ArrowLeft size={13}/> Back to home</button>
      <p className="text-xs font-bold tracking-[.18em] text-accent">{isRegister ? 'GET STARTED' : 'WELCOME BACK'}</p>
      <h2 id="auth-title" className="mt-2 font-display text-3xl font-semibold">{isRegister ? 'Create your account' : 'Sign in to CreatorHub'}</h2>
      <p className="mt-2 text-sm text-zinc-500">{isRegister ? 'One workspace for your creator workflow.' : 'Pick up where your creativity left off.'}</p>
      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        {isRegister && <label className="block text-sm text-zinc-300">Full name<input autoComplete="name" required minLength={2} maxLength={60} value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-accent/60" placeholder="Your name"/></label>}
        <label className="block text-sm text-zinc-300">Email address<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-accent/60" placeholder="you@example.com"/></label>
        <label className="block text-sm text-zinc-300">Password<input type="password" autoComplete={isRegister?'new-password':'current-password'} required minLength={isRegister?8:1} maxLength={72} value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-accent/60" placeholder={isRegister?'At least 8 characters':'Your password'}/></label>
        {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">{error}</p>}
        <button disabled={status==='loading'} className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3.5 text-sm font-bold text-ink transition hover:bg-lime-300 disabled:cursor-not-allowed disabled:opacity-60">{status==='loading' && <LoaderCircle size={16} className="animate-spin"/>}{isRegister?'Create account':'Sign in'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-zinc-500">{isRegister?'Already have an account?':'New to CreatorHub?'} <button type="button" onClick={()=>switchMode(isRegister?'login':'register')} className="font-semibold text-accent hover:text-lime-300">{isRegister?'Sign in':'Create an account'}</button></p>
    </div>
  </div>;
}
