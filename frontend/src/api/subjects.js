import api from "./axios";

export const getSubjects = () => api.get("/subject/");

export const getSubject = (id) => api.get(`/subject/${id}`);

export const createSubject = (data) => api.post("/subject/create", data);

// The backend also exposes a PUT /subject/?subject_id=.. "full update"
// endpoint, but it writes every field from the body as-is (including
// turning omitted fields into NULL), so it's unsafe for a partial edit
// form. We only ever use the PATCH endpoint, which merges just the
// fields that were actually changed.
export const updateSubject = (id, data) => api.patch(`/subject/${id}`, data);

export const deleteSubject = (id) => api.delete(`/subject/${id}`);
