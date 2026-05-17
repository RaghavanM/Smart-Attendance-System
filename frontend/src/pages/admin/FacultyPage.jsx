import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import { coreAPI } from '../../services/api'

export default function FacultyPage() {
  const [faculty, setFaculty] = useState([])
  const [departments, setDepartments] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ username: '', email: '', password: '', first_name: '', last_name: '', employee_id: '', department: '', designation: 'Assistant Professor' })

  const load = () => coreAPI.faculty().then(({ data }) => setFaculty(data.results || data))
  useEffect(() => { load(); coreAPI.departments().then(({ data }) => setDepartments(data.results || data)) }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    await coreAPI.createFaculty({ ...form, department: Number(form.department) })
    setShowForm(false)
    load()
  }

  const columns = [
    { key: 'employee_id', label: 'ID' },
    { key: 'name', label: 'Name', render: (r) => `${r.user?.first_name} ${r.user?.last_name}` },
    { key: 'department_name', label: 'Department' },
    { key: 'designation', label: 'Designation' },
  ]

  return (
    <div>
      <PageHeader title="Faculty" subtitle="Manage faculty members"
        action={<button onClick={() => setShowForm(!showForm)} className="btn-primary"><Plus size={18} /> Add Faculty</button>} />
      {showForm && (
        <form onSubmit={handleCreate} className="glass-card p-6 mb-6 grid md:grid-cols-3 gap-4">
          {['username','email','password','first_name','last_name','employee_id','designation'].map((f) => (
            <input key={f} className="input-field" placeholder={f.replace('_',' ')} value={form[f]} onChange={(e) => setForm({...form,[f]:e.target.value})} required={f !== 'designation'} />
          ))}
          <select className="input-field" value={form.department} onChange={(e) => setForm({...form,department:e.target.value})} required>
            <option value="">Department</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <button type="submit" className="btn-primary md:col-span-3">Save Faculty</button>
        </form>
      )}
      <div className="glass-card p-4"><DataTable columns={columns} data={faculty} /></div>
    </div>
  )
}
