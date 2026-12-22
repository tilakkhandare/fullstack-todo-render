const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '');

async function request(path, { method = 'GET', token = null, body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  register: (email, password) => request('/auth/register', { method: 'POST', body: { email, password } }),
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  listTodos: (token) => request('/todos', { token }),
  createTodo: (token, payload) => request('/todos', { method: 'POST', token, body: payload }),
  updateTodo: (token, id, payload) => request(`/todos/${id}`, { method: 'PATCH', token, body: payload }),
  deleteTodo: (token, id) => request(`/todos/${id}`, { method: 'DELETE', token }),
};
