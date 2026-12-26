/**
 * Simple responsive table.
 * columns: [{ key, label, render?(row), className? }]
 */
export default function DataTable({ columns, rows, empty = 'Nothing here yet', rowKey = 'id' }) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]">
        <table className="w-full text-left text-sm">
          <thead className="bg-sand/60 text-xs tracking-wide text-ink/55 uppercase">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={`px-3 py-3 font-medium whitespace-nowrap sm:px-4 ${c.className || ''}`}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-primary-900/5">
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-ink/45">
                  {empty}
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row[rowKey]} className="hover:bg-cream/60">
                {columns.map((c) => (
                  <td key={c.key} className={`px-3 py-3 align-middle sm:px-4 ${c.className || ''}`}>
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
