export default function StateMessage({ title, message, actionLabel, onAction, tone = "neutral" }) {
  const isError = tone === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`rounded-2xl border border-dashed px-6 py-12 text-center ${
        isError ? "border-red-400/60 bg-red-950/30" : "border-slate-600 bg-slate-800/50"
      }`}
    >
      <h2 className={`text-lg font-semibold ${isError ? "text-red-200" : "text-white"}`}>{title}</h2>
      {message && <p className="mx-auto mt-2 max-w-md text-slate-300">{message}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 rounded-lg bg-orange-500 px-5 py-2.5 font-semibold text-slate-900 hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}