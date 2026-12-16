// One box for both the error state and the empty state.
//   <StateMessage tone="error" title="..." message="..." actionLabel="Try again" onAction={retry} />
export default function StateMessage({ title, message, actionLabel, onAction, tone = "neutral" }) {
  const isError = tone === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`rounded-3xl border border-dashed px-6 py-12 text-center ${
        isError ? "border-red-300 bg-red-50" : "border-slate-300 bg-white/70"
      }`}
    >
      <h3 className={`text-lg font-semibold ${isError ? "text-red-800" : "text-slate-900"}`}>{title}</h3>
      {message && <p className={`mx-auto mt-2 max-w-md ${isError ? "text-red-700" : "text-slate-600"}`}>{message}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}