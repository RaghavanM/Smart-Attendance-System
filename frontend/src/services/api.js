import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('refresh_token')
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_URL}/auth/refresh/`, { refresh })
          localStorage.setItem('access_token', data.access)
          original.headers.Authorization = `Bearer ${data.access}`
          return api(original)
        } catch {
          localStorage.clear()
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  login: (data) => api.post('/auth/login/', data),
  register: (data) => api.post('/auth/register/', data),
  logout: (refresh) => api.post('/auth/logout/', { refresh }),
  me: () => api.get('/auth/me/'),
  updateProfile: (data) => api.patch('/auth/me/', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  passwordChange: (data) => api.post('/auth/password-change/', data),
  passwordReset: (email) => api.post('/auth/password-reset/', { email }),
  passwordResetConfirm: (data) => api.post('/auth/password-reset/confirm/', data),
}

export const coreAPI = {
  departments: (params) => api.get('/departments/', { params }),
  createDepartment: (data) => api.post('/departments/', data),
  updateDepartment: (id, data) => api.patch(`/departments/${id}/`, data),
  deleteDepartment: (id) => api.delete(`/departments/${id}/`),
  subjects: (params) => api.get('/subjects/', { params }),
  createSubject: (data) => api.post('/subjects/', data),
  updateSubject: (id, data) => api.patch(`/subjects/${id}/`, data),
  deleteSubject: (id) => api.delete(`/subjects/${id}/`),
  students: (params) => api.get('/students/', { params }),
  createStudent: (data) => api.post('/students/', data),
  updateStudent: (id, data) => api.patch(`/students/${id}/`, data),
  deleteStudent: (id) => api.delete(`/students/${id}/`),
  faculty: (params) => api.get('/faculty/', { params }),
  createFaculty: (data) => api.post('/faculty/', data),
  updateFaculty: (id, data) => api.patch(`/faculty/${id}/`, data),
  deleteFaculty: (id) => api.delete(`/faculty/${id}/`),
  facultyAssignments: (params) => api.get('/faculty-assignments/', { params }),
  createAssignment: (data) => api.post('/faculty-assignments/', data),
}

export const attendanceAPI = {
  records: (params) => api.get('/attendance/records/', { params }),
  createRecord: (data) => api.post('/attendance/records/', data),
  updateRecord: (id, data) => api.patch(`/attendance/records/${id}/`, data),
  deleteRecord: (id) => api.delete(`/attendance/records/${id}/`),
  bulkMark: (data) => api.post('/attendance/records/bulk_mark/', data),
  analytics: (params) => api.get('/attendance/analytics/', { params }),
  studentStats: () => api.get('/attendance/student-stats/'),
  exportReport: (params) => api.get('/attendance/reports/export/', { params, responseType: 'blob' }),
  notifications: (params) => api.get('/attendance/notifications/', { params }),
  markAllRead: () => api.post('/attendance/notifications/mark_all_read/'),
  markNotificationRead: (id) => api.patch(`/attendance/notifications/${id}/`, { is_read: true }),
  faceRegister: (formData) => api.post('/attendance/face/register/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  faceRecognize: (formData) => api.post('/attendance/face/recognize/', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  createQRSession: (subjectId) => api.post('/attendance/qr-sessions/', { subject: subjectId }),
  getQRImage: (sessionId) => `${API_URL}/attendance/qr-sessions/${sessionId}/qr_image/`,
  scanQR: (sessionId) => api.post('/attendance/qr/scan/', { session_id: sessionId }),
  qrSessions: () => api.get('/attendance/qr-sessions/'),
}

export default api
