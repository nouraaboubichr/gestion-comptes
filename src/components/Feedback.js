export function Feedback({ error, success }) {
  if (!error && !success) return null;
  return <div role={error ? 'alert' : 'status'} className={`mt-4 rounded-lg border px-3 py-2.5 text-sm ${error ? 'border-red-200 bg-red-50 text-red-800' : 'border-teal-200 bg-teal-50 text-teal-800'}`}>
    {error || success}
  </div>;
}
export function QueryState({ loading, error, empty, emptyText, children }) {
  if (error) return <p role="alert" className="px-5 py-6 text-sm text-red-700">Erreur : {error.message}</p>;
  if (loading && empty) return <p role="status" className="px-5 py-6 text-sm text-slate-500">Chargement…</p>;
  if (empty) return <p className="px-5 py-8 text-center text-sm text-slate-500">{emptyText}</p>;
  return children;
}
