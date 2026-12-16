// one of the three columns of the worker board
const Column = ({ title, count, action, children }) => (
  <section className="flex min-h-0 flex-col rounded-lg border border-gray-200 bg-gray-50">
    <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 lg:rounded-t-lg">
      <h2 className="flex items-center gap-2 font-semibold text-black">
        {title}
        <span className="rounded-full bg-black px-2 py-0.5 text-xs font-medium text-white">{count}</span>
      </h2>
      {action}
    </div>
    <div className="flex-1 space-y-3 overflow-y-auto p-3">{children}</div>
  </section>
);

export default Column;
