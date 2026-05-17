import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import { coreAPI } from '../../services/api'

export default function SubjectsPage() {
  const [items, setItems] = useState([])
  const [departments, setDepartments] = useState([])
  const [form, setForm] = useState({ name: '', code: '', department: '', credits: 3, semester: 1 })
  const [showForm, setShowForm] = useState(false)

  const load = () => coreAPI.subjects().then(({ data }) => setItems(data.results || data))
  useEffect(() => { load(); coreAPI.departments().then(({ data }) => setDepartments(data.results || data)) }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    await coreAPI.createSubject({ ...form, department: Number(form.department), credits: Number(form.credits), semester: Number(form.semester) })
    setShowForm(false)
    load()
  }

  return (
    <div>
      <PageHeader title="Subjects" action={<button onClick={() => setShowForm(!showForm)} className="btn-primary"><Plus size={18} /> Add</button>} />
      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card p-6 mb-6 grid md:grid-cols-3 gap-4">
          <input className="input-field" placeholder="Name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required />
          <input className="input-field" placeholder="Code" value={form.code} onChange={(e) => setForm({...form, code: e.target.value})} required />
          <select className="input-field" value={form.department} onChange={(e) => setForm({...form, department: e.target.value})} required>
            <option value="">Department</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <button type="submit" className="btn-primary md:col-span-3">Save</button>
        </form>
      )}
      <div className="glass-card p-4">
        <DataTable columns={[
          {key:'code',label:'Code'},{key:'name',label:'Name'},
          {key:'department_name',label:'Dept'},{key:'semester',label:'Sem'},
        ]} data={items} />
      </div>
    </div>
  )
}
