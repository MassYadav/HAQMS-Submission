'use client';

import { useEffect } from 'react';
import { ShieldAlert, RefreshCcw, Home } from 'lucide-react';
import Link from 'next/link';

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('[DASHBOARD-ERROR]', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 text-center">
      <div className="bg-rose-500/10 p-4 rounded-2xl mb-6">
        <ShieldAlert className="h-12 w-12 text-rose-500" />
      </div>
      
      <h1 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-2">
        System Malfunction
      </h1>
      
      <p className="text-slate-500 dark:text-slate-400 max-w-md mb-8 leading-relaxed">
        The dashboard encountered a critical error while communicating with the medical API. 
        Your data is safe, but the interface needs to be refreshed.
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => reset()}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-teal-500/20"
        >
          <RefreshCcw className="h-4 w-4" />
          Attempt Recovery
        </button>
        
        <Link
          href="/"
          className="flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
        >
          <Home className="h-4 w-4" />
          Return to Portal
        </Link>
      </div>

      {process.env.NODE_ENV === 'development' && (
        <div className="mt-12 p-4 bg-slate-900 rounded-lg text-left max-w-2xl overflow-auto border border-slate-800">
          <p className="text-rose-400 font-mono text-xs mb-2">DEBUG_TRACE:</p>
          <pre className="text-slate-400 font-mono text-xxs whitespace-pre-wrap">
            {error.message}
            {error.stack}
          </pre>
        </div>
      )}
    </div>
  );
}
