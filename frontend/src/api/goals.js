import api from "./axios";

export const getGoals = () => api.get("/goal/");

export const getGoal = (id) => api.get(`/goal/${id}`);

export const createGoal = (data) => api.post("/goal/", data);

// Note: the backend's GoalUpdateSchema does not include `completion_status`,
// so a goal's completion can't be toggled directly through the API. We
// instead derive goal progress from its tasks' completion in the UI.
export const updateGoal = (id, data) => api.patch(`/goal/${id}`, data);

export const deleteGoal = (id) => api.delete(`/goal/${id}`);
