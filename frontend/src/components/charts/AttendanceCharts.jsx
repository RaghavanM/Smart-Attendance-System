import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts'

const COLORS = ['#1e3a8a', '#10b981', '#8b5cf6', '#f97316', '#3b82f6', '#ec4899']

export function AttendancePieChart({ data }) {
  const chartData = [
    { name: 'Present', value: data?.present || 0 },
    { name: 'Absent', value: data?.absent || 0 },
    { name: 'Late', value: data?.late || 0 },
  ]
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value">
          {chartData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function MonthlyTrendChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="present" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} name="Present" />
        <Line type="monotone" dataKey="total" stroke="#1e3a8a" strokeWidth={2} dot={{ r: 4 }} name="Total" />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function DepartmentBarChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="department" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip />
        <Bar dataKey="percentage" fill="#1e3a8a" radius={[8, 8, 0, 0]} name="Attendance %" />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function SubjectBarChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" domain={[0, 100]} />
        <YAxis dataKey="subject" type="category" width={100} tick={{ fontSize: 11 }} />
        <Tooltip />
        <Bar dataKey="percentage" fill="#8b5cf6" radius={[0, 8, 8, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

