import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import { coreAPI } from '../../services/api'

export default function StudentsPage() {
  const [students, setStudents] = useState([])
  const [departments, setDepartments] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ username: '', email: '', password: '', first_name: '', last_name: '', student_id: '', department: '', enrollment_year: 2024, semester: 1 })
  const [search, setSearch] = useState('')

  const load = () => coreAPI.students({ search }).then(({ data }) => setStudents(data.results || data))
  useEffect(() => { load(); coreAPI.departments().then(({ data }) => setDepartments(data.results || data)) }, [search])

  const handleCreate = async (e) => {
    e.preventDefault()
    await coreAPI.createStudent({ ...form, department: Number(form.department) })
    setShowForm(false)
    load()
  }

  const handleDelete = async (row) => {
    if (confirm('Delete this student?')) { await coreAPI.deleteStudent(row.id); load() }
  }

  const columns = [
    { key: 'student_id', label: 'ID' },
    { key: 'name', label: 'Name', render: (r) => `${r.user?.first_name} ${r.user?.last_name}` },
    { key: 'department_name', label: 'Department' },
    { key: 'semester', label: 'Semester' },
  ]

  return (
    <div>
      <PageHeader title="Students" subtitle="Manage student records"
        action={<button onClick={() => setShowForm(!showForm)} className="btn-primary"><Plus size={18} /> Add Student</button>} />
      <input className="input-field max-w-xs mb-4" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
      {showForm && (
        <form onSubmit={handleCreate} className="glass-card p-6 mb-6 grid md:grid-cols-3 gap-4">
          {['username','email','password','first_name','last_name','student_id'].map((f) => (
            <input key={f} className="input-field" placeholder={f.replace('_',' ')} value={form[f]} onChange={(e) => setForm({...form,[f]:e.target.value})} required />
          ))}
          <select className="input-field" value={form.department} onChange={(e) => setForm({...form,department:e.target.value})} required>
            <option value="">Department</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <button type="submit" className="btn-primary md:col-span-3">Save Student</button>
        </form>
      )}
      <div className="glass-card p-4"><DataTable columns={columns} data={students} onDelete={handleDelete} /></div>
    </div>
  )
}
