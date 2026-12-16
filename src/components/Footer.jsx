export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>© {new Date().getFullYear()} Gather · Event &amp; Workshop RSVP Manager</p>
        <p>Find an event. Say you’re coming.</p>
      </div>
    </footer>
  );
}