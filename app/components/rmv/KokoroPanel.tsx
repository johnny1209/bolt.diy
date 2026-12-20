import { useEffect, useRef, useState } from 'react';

export function KokoroPanel() {
  const [text, setText] = useState('');
  const [password, setPassword] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const urlRef = useRef('');
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  async function generate() {
    if (!text.trim() || !password) { setMessage('Saisissez un texte et le mot de passe du Studio.'); return; }
    setBusy(true);
    setMessage('Génération du MP3 en cours…');
    try {
      const response = await fetch('/api/rmv-kokoro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, password }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || 'La génération a échoué.');
      }
      const blob = await response.blob();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = URL.createObjectURL(blob);
      setAudioUrl(urlRef.current);
      setMessage('MP3 prêt à écouter et à télécharger.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'La génération a échoué.');
    } finally { setBusy(false); }
  }

  return (
    <section className="mb-6 rounded-2xl border border-cyan-300/20 bg-white/[.04] p-5">
      <h2 className="text-xl font-semibold text-cyan-200">Voix locale Kokoro</h2>
      <p className="my-2 text-sm text-slate-400">Générez un MP3 français pour votre production RMV.</p>
      <label className="block text-sm">Mot de passe du Studio
        <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)}
          className="mt-1 mb-3 block w-full rounded-lg bg-[#11182b] p-3" />
      </label>
      <label className="block text-sm">Texte à lire
        <textarea value={text} maxLength={12000} onChange={(e) => setText(e.target.value)} rows={5}
          className="mt-1 block w-full rounded-lg bg-[#11182b] p-3" />
      </label>
      <button type="button" disabled={busy} onClick={generate}
        className="my-3 rounded-xl bg-cyan-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50">
        {busy ? 'Génération…' : 'Générer le MP3 Kokoro'}
      </button>
      {message && <p role="status" className="text-sm">{message}</p>}
      {audioUrl && <div className="mt-3 space-y-2"><audio controls src={audioUrl} className="w-full" />
        <a href={audioUrl} download="RMV_Kokoro.mp3" className="text-cyan-300 underline">Télécharger le MP3</a></div>}
    </section>
  );
}
