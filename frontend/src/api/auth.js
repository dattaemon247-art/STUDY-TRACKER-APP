import api from "./axios";

// POST /user/register
// Note: the backend's field is literally named `hashed_password`, but it
// expects the user's PLAIN password — the API hashes it server-side. The
// backend also requires `is_active` to be supplied explicitly (it has no
// default), so we always send it as true for a brand new account.
export function registerUser({ name, username, email, password }) {
  return api.post("/user/register", {
    name,
    username,
    email,
    hashed_password: password,
    is_active: true,
  });
}

// POST /user/login
// The backend uses FastAPI's OAuth2PasswordRequestForm, so it expects
// classic form-encoded data, not JSON.
export function loginUser({ username, password }) {
  const form = new URLSearchParams();
  form.append("username", username);
  form.append("password", password);

  return api.post("/user/login", form, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
}

// GET /user/is_auth — also doubles as "who am I / is my token still valid".
export function fetchCurrentUser() {
  return api.get("/user/is_auth");
}
