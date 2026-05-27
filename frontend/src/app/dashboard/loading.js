export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
      <div className="w-16 h-16 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin mb-6"></div>
      <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Loading Dashboard</h2>
      <p className="text-slate-500 dark:text-slate-400 mt-2 animate-pulse">Synchronizing clinical records...</p>
      
      <div className="mt-8 w-full max-w-md space-y-4">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-full w-3/4 mx-auto animate-pulse"></div>
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-full w-1/2 mx-auto animate-pulse"></div>
      </div>
    </div>
  );
}
