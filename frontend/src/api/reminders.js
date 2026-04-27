import api from './axios'

export const getReminders = () => api.get('/reminders/')
export const createReminder = (data) => api.post('/reminders/', data)
export const updateReminder = (id, data) => api.patch(`/reminders/${id}/`, data)
export const deleteReminder = (id) => api.delete(`/reminders/${id}/`)
