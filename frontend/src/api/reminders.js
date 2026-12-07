import api from "./axios";

export const getReminders = () => api.get("/reminder/");

export const getReminder = (id) => api.get(`/reminder/${id}`);

export const createReminder = (data) => api.post("/reminder/", data);

export const updateReminder = (id, data) => api.patch(`/reminder/${id}`, data);

export const deleteReminder = (id) => api.delete(`/reminder/${id}`);
