import axios from 'axios'

const http = axios.create({ baseURL: '/api' })

// ===== 学生 =====
export const getStudents = (params) => http.get('/students', { params })
export const getStudent = (id) => http.get(`/students/${id}`)
export const createStudent = (data) => http.post('/students', data)
export const updateStudent = (id, data) => http.put(`/students/${id}`, data)
export const deleteStudent = (id) => http.delete(`/students/${id}`)
export const getStudentStats = () => http.get('/students/stats/summary')

// ===== 班级 =====
export const getClasses = () => http.get('/classes')
export const getClass = (id) => http.get(`/classes/${id}`)
export const createClass = (data) => http.post('/classes', data)
export const updateClass = (id, data) => http.put(`/classes/${id}`, data)
export const deleteClass = (id) => http.delete(`/classes/${id}`)

// ===== 成绩 =====
export const getGrades = (params) => http.get('/grades', { params })
export const createGrade = (data) => http.post('/grades', data)
export const updateGrade = (id, data) => http.put(`/grades/${id}`, data)
export const deleteGrade = (id) => http.delete(`/grades/${id}`)
