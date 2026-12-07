import api from "./axios";

export const getTasks = () => api.get("/task/");

export const getTask = (id) => api.get(`/task/${id}`);

export const createTask = (data) => api.post("/task/", data);

export const updateTask = (id, data) => api.patch(`/task/${id}`, data);

export const toggleTaskComplete = (id, completion_status) =>
  api.patch(`/task/${id}`, { completion_status });

export const deleteTask = (id) => api.delete(`/task/${id}`);
