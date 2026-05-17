export default function DataTable({ columns, data, onEdit, onDelete, loading }) {
  if (loading) return <p className="text-center py-8 text-slate-400">Loading...</p>
  if (!data?.length) return <p className="text-center py-8 text-slate-400">No records found.</p>
  return (
    <div className="overflow-x-auto rounded-2xl">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-brand-800 text-white">
            {columns.map((col) => (
              <th key={col.key} className="text-left px-4 py-3 font-semibold first:rounded-tl-2xl last:rounded-tr-2xl">{col.label}</th>
            ))}
            {(onEdit || onDelete) && <th className="px-4 py-3 text-right">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={row.id || i} className="border-b border-slate-100 dark:border-slate-700 hover:bg-brand-50/50 dark:hover:bg-slate-800/50 transition">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3">{col.render ? col.render(row) : row[col.key]}</td>
              ))}
              {(onEdit || onDelete) && (
                <td className="px-4 py-3 text-right space-x-2">
                  {onEdit && <button onClick={() => onEdit(row)} className="text-brand-600 hover:underline text-xs font-semibold">Edit</button>}
                  {onDelete && <button onClick={() => onDelete(row)} className="text-red-500 hover:underline text-xs font-semibold">Delete</button>}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
