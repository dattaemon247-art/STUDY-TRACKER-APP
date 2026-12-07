import api from "./axios";

// Single combined endpoint: total_study_minutes, completed_tasks,
// total_tasks, task_completion_rate, study_sessions_count,
// average_session_duration.
export const getAnalyticsSummary = () =>
  api.get("/analytics/get_analytics_summary");

// Returns a list of { Subject_id, Total_minutes } (field names as the
// backend sends them, capitalised and all).
export const getStudyTimeBySubject = () =>
  api.get("/analytics/get_study_time_by_subject");
