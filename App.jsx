import { useEffect, useState } from 'react';
import { api } from './api';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('todo_token') || '');
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('todo_email') || '');
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadTodos(activeToken = token) {
    if (!activeToken) return;
    try {
      const data = await api.listTodos(activeToken);
      setTodos(data);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (token) loadTodos(token);
  }, [token]);

  async function handleAuth(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = mode === 'login' ? await api.login(email, password) : await api.register(email, password);
      localStorage.setItem('todo_token', data.access_token);
      localStorage.setItem('todo_email', data.user_email);
      setToken(data.access_token);
      setUserEmail(data.user_email);
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('todo_token');
    localStorage.removeItem('todo_email');
    setToken('');
    setUserEmail('');
    setTodos([]);
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setError('');
    try {
      const created = await api.createTodo(token, { title, description });
      setTodos((prev) => [created, ...prev]);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggle(todo) {
    setError('');
    try {
      const updated = await api.updateTodo(token, todo.id, { completed: !todo.completed });
      setTodos((prev) => prev.map((t) => (t.id === todo.id ? updated : t)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    setError('');
    try {
      await api.deleteTodo(token, id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container">
      <div className="topbar">
        <div>
          <h1>Full-Stack To-Do App</h1>
          <div className="muted">FastAPI + PostgreSQL + React (Render Ready)</div>
        </div>
        {token && (
          <div className="row" style={{ alignItems: 'center' }}>
            <span className="muted">{userEmail}</span>
            <button className="secondary" onClick={handleLogout}>Logout</button>
          </div>
        )}
      </div>

      {error && <div className="error">{error}</div>}

      {!token ? (
        <div className="card">
          <div className="row" style={{ marginBottom: 14 }}>
            <button className={mode === 'login' ? '' : 'secondary'} onClick={() => setMode('login')}>Login</button>
            <button className={mode === 'register' ? '' : 'secondary'} onClick={() => setMode('register')}>Register</button>
          </div>
          <form onSubmit={handleAuth} className="row">
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="submit" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</button>
          </form>
        </div>
      ) : (
        <>
          <div className="card">
            <form onSubmit={handleCreate} className="row">
              <input placeholder="Task title..." value={title} onChange={(e) => setTitle(e.target.value)} required />
              <textarea rows={2} placeholder="Optional description..." value={description} onChange={(e) => setDescription(e.target.value)} />
              <button type="submit">Add Task</button>
            </form>
          </div>

          <div className="card">
            <strong>Tasks ({todos.length})</strong>
            {todos.length === 0 && <p className="muted">No tasks yet. Add one above.</p>}
            {todos.map((todo) => (
              <div key={todo.id} className={`todo ${todo.completed ? 'done' : ''}`}>
                <div>
                  <div className="title"><strong>{todo.title}</strong></div>
                  {todo.description && <div className="muted">{todo.description}</div>}
                </div>
                <div className="row">
                  <button className="secondary" onClick={() => handleToggle(todo)}>
                    {todo.completed ? 'Undo' : 'Done'}
                  </button>
                  <button className="danger" onClick={() => handleDelete(todo.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
