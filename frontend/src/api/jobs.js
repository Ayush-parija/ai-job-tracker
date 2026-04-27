import api from './axios'

export const getJobs = (params) => api.get('/jobs/', { params })
export const getJob = (id) => api.get(`/jobs/${id}/`)
export const createJob = (data) => api.post('/jobs/', data)
export const updateJob = (id, data) => api.patch(`/jobs/${id}/`, data)
export const deleteJob = (id) => api.delete(`/jobs/${id}/`)
export const getStats = () => api.get('/jobs/stats/')
export const exportCSV = () => api.get('/jobs/export/csv/', { responseType: 'blob' })
