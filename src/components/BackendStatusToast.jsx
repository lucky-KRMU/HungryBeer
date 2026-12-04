import React, { useEffect, useState } from 'react';
import { ServerCrash, X, Clock } from 'lucide-react';

export default function BackendStatusToast() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState(
    'Unable to reach the server. The backend is hosted on Render and may take up to 60s to reboot and connect. Please try again shortly.'
  );

  useEffect(() => {
    const handleError = (e) => {
      if (e.detail?.message) {
        setMessage(e.detail.message);
      }
      setVisible(true);
    };

    const handleOk = () => {
      setVisible(false);
    };

    window.addEventListener('hb:backend-error', handleError);
    window.addEventListener('hb:backend-ok', handleOk);
    return () => {
      window.removeEventListener('hb:backend-error', handleError);
      window.removeEventListener('hb:backend-ok', handleOk);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-[120] animate-in fade-in duration-200">
      <div className="bg-zinc-900 border border-amber-500/50 rounded-2xl p-4 shadow-2xl shadow-black/70 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
          <ServerCrash className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-black text-amber-400 uppercase tracking-wide">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>Backend Connecting (Render)</span>
          </div>
          <p className="text-xs text-zinc-200 mt-1 leading-relaxed">
            {message}
          </p>
        </div>
        <button
          onClick={() => setVisible(false)}
          className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors shrink-0"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
