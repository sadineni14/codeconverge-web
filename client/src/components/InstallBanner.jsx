import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

export default function InstallBanner() {
  const [promptEvent, setPromptEvent] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setPromptEvent(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!promptEvent || dismissed) return null;

  const install = async () => {
    promptEvent.prompt();
    await promptEvent.userChoice;
    setPromptEvent(null);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-sm rounded-xl border border-indigo-500/40 bg-slate-900 text-white p-4 shadow-xl flex items-center gap-3">
      <Download className="w-5 h-5 text-indigo-400 shrink-0" />
      <div className="text-sm flex-1">
        <p className="font-semibold">Install Coding Club App</p>
        <p className="text-slate-300 text-xs">Add to Home Screen for instant leaderboard access.</p>
      </div>
      <button onClick={install} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-xs font-medium hover:bg-indigo-500">
        Install
      </button>
      <button onClick={() => setDismissed(true)} aria-label="Dismiss" className="text-slate-400 hover:text-white">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
