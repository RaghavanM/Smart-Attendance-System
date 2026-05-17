import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import { coreAPI } from '../../services/api'

export default function DepartmentsPage() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState({ name: '', code: '', description: '' })
  const [showForm, setShowForm] = useState(false)

  const load = () => coreAPI.departments().then(({ data }) => setItems(data.results || data))
  useEffect(() => { load() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    await coreAPI.createDepartment(form)
    setForm({ name: '', code: '', description: '' })
    setShowForm(false)
    load()
  }

  return (
    <div>
      <PageHeader title="Departments" action={<button onClick={() => setShowForm(!showForm)} className="btn-primary"><Plus size={18} /> Add</button>} />
      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card p-6 mb-6 grid md:grid-cols-3 gap-4">
          <input className="input-field" placeholder="Name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required />
          <input className="input-field" placeholder="Code" value={form.code} onChange={(e) => setForm({...form, code: e.target.value})} required />
          <input className="input-field" placeholder="Description" value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} />
          <button type="submit" className="btn-primary">Save</button>
        </form>
      )}
      <div className="glass-card p-4">
        <DataTable columns={[{key:'code',label:'Code'},{key:'name',label:'Name'},{key:'description',label:'Description'}]} data={items} />
      </div>
    </div>
  )
}
