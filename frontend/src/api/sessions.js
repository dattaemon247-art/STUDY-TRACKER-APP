import api from "./axios";

export const getSessions = () => api.get("/session/");

export const getSession = (id) => api.get(`/session/${id}`);

export const createSession = (data) => api.post("/session/", data);

export const updateSession = (id, data) => api.patch(`/session/${id}`, data);

export const deleteSession = (id) => api.delete(`/session/${id}`);
