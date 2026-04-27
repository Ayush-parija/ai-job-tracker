import api from './axios'

export const getResumes = () => api.get('/documents/resumes/')
export const uploadResume = (formData) => api.post('/documents/resumes/', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
})
export const deleteResume = (id) => api.delete(`/documents/resumes/${id}/`)

export const getCoverLetters = (params) => api.get('/documents/cover-letters/', { params })
export const createCoverLetter = (data) => api.post('/documents/cover-letters/', data)
export const updateCoverLetter = (id, data) => api.patch(`/documents/cover-letters/${id}/`, data)
export const deleteCoverLetter = (id) => api.delete(`/documents/cover-letters/${id}/`)

export const generateCoverLetter = (data) => api.post('/ai/generate-cover-letter/', data)
export const analyzeResume = (data) => api.post('/ai/analyze-resume/', data)
