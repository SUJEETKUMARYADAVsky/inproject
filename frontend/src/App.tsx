import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  createTask,
  deleteTask,
  getAllTasks,
  getMyTasks,
  getProfile,
  loginUser,
  registerUser,
  updateTask
} from "./api";
import type { Task, User } from "./types";
import "./App.css";

type Mode = "login" | "register";
type Notice = { type: "success" | "error"; text: string } | null;

const TOKEN_STORAGE_KEY = "assignment_jwt_token";

const initialAuthState = {
  name: "",
  email: "",
  password: "",
  role: "user" as "user" | "admin",
  adminKey: ""
};

const initialTaskState = {
  title: "",
  description: ""
};

function App() {
  const [mode, setMode] = useState<Mode>("login");
  const [authForm, setAuthForm] = useState(initialAuthState);
  const [taskForm, setTaskForm] = useState(initialTaskState);
  const [token, setToken] = useState<string>(() => {
    return localStorage.getItem(TOKEN_STORAGE_KEY) ?? "";
  });
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValues, setEditingValues] = useState({ title: "", description: "" });
  const [notice, setNotice] = useState<Notice>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);

  const isAuthenticated = useMemo(() => Boolean(token && user), [token, user]);
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      return;
    }

    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }, [token]);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setTasks([]);
      setAllTasks([]);
      return;
    }

    let mounted = true;

    const loadDashboard = async () => {
      setDashboardLoading(true);
      try {
        const [profileResponse, tasksResponse] = await Promise.all([
          getProfile(token),
          getMyTasks(token)
        ]);

        if (!mounted) {
          return;
        }

        setUser(profileResponse.data.user);
        setTasks(tasksResponse.data);
      } catch (error) {
        if (!mounted) {
          return;
        }

        setNotice({
          type: "error",
          text: error instanceof Error ? error.message : "Failed to load dashboard"
        });
        setToken("");
      } finally {
        if (mounted) {
          setDashboardLoading(false);
        }
      }
    };

    void loadDashboard();

    return () => {
      mounted = false;
    };
  }, [token]);

  const handleAuthSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    setAuthLoading(true);

    try {
      const response =
        mode === "register"
          ? await registerUser({
              name: authForm.name,
              email: authForm.email,
              password: authForm.password,
              role: authForm.role,
              adminKey: authForm.adminKey || undefined
            })
          : await loginUser({
              email: authForm.email,
              password: authForm.password
            });

      setToken(response.data.token);
      setUser(response.data.user);
      setNotice({ type: "success", text: response.message });
      setAuthForm(initialAuthState);
      setMode("login");
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Authentication failed"
      });
    } finally {
      setAuthLoading(false);
    }
  };

  const refreshMyTasks = async () => {
    if (!token) {
      return;
    }

    const response = await getMyTasks(token);
    setTasks(response.data);
  };

  const handleCreateTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!token) {
      return;
    }

    try {
      const response = await createTask(token, {
        title: taskForm.title,
        description: taskForm.description
      });

      setTasks((previous) => [response.data, ...previous]);
      setTaskForm(initialTaskState);
      setNotice({ type: "success", text: response.message });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to create task"
      });
    }
  };

  const beginEdit = (task: Task) => {
    setEditingId(task._id);
    setEditingValues({
      title: task.title,
      description: task.description ?? ""
    });
  };

  const handleSaveEdit = async (taskId: string) => {
    if (!token) {
      return;
    }

    try {
      const response = await updateTask(token, taskId, {
        title: editingValues.title,
        description: editingValues.description
      });

      setTasks((previous) =>
        previous.map((task) => (task._id === taskId ? response.data : task))
      );
      setEditingId(null);
      setNotice({ type: "success", text: response.message });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to update task"
      });
    }
  };

  const handleToggleComplete = async (task: Task) => {
    if (!token) {
      return;
    }

    try {
      const response = await updateTask(token, task._id, {
        completed: !task.completed
      });

      setTasks((previous) =>
        previous.map((item) => (item._id === task._id ? response.data : item))
      );
      setNotice({ type: "success", text: response.message });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to toggle task"
      });
    }
  };

  const handleDelete = async (taskId: string) => {
    if (!token) {
      return;
    }

    try {
      const response = await deleteTask(token, taskId);
      setTasks((previous) => previous.filter((task) => task._id !== taskId));
      setNotice({ type: "success", text: response.message });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to delete task"
      });
    }
  };

  const handleLoadAllTasks = async () => {
    if (!token) {
      return;
    }

    try {
      const response = await getAllTasks(token);
      setAllTasks(response.data);
      setNotice({ type: "success", text: response.message });
    } catch (error) {
      setNotice({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to load all tasks"
      });
    }
  };

  const handleLogout = () => {
    setToken("");
    setUser(null);
    setTasks([]);
    setAllTasks([]);
    setNotice({ type: "success", text: "Logged out" });
  };

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <p className="label">Backend Intern Assignment</p>
          <h1>Auth + RBAC + Task CRUD Playground</h1>
        </div>
        {isAuthenticated && user ? (
          <div className="session">
            <span>
              {user.name} ({user.role})
            </span>
            <button onClick={handleLogout}>Logout</button>
          </div>
        ) : null}
      </header>

      {notice ? <p className={`notice ${notice.type}`}>{notice.text}</p> : null}

      {!isAuthenticated ? (
        <section className="card auth-card">
          <div className="mode-switch">
            <button
              className={mode === "login" ? "active" : ""}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              className={mode === "register" ? "active" : ""}
              onClick={() => setMode("register")}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="form-grid">
            {mode === "register" ? (
              <label>
                Name
                <input
                  type="text"
                  value={authForm.name}
                  onChange={(event) =>
                    setAuthForm((previous) => ({ ...previous, name: event.target.value }))
                  }
                  required
                />
              </label>
            ) : null}

            <label>
              Email
              <input
                type="email"
                value={authForm.email}
                onChange={(event) =>
                  setAuthForm((previous) => ({ ...previous, email: event.target.value }))
                }
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={authForm.password}
                onChange={(event) =>
                  setAuthForm((previous) => ({ ...previous, password: event.target.value }))
                }
                required
                minLength={8}
              />
            </label>

            {mode === "register" ? (
              <>
                <label>
                  Role
                  <select
                    value={authForm.role}
                    onChange={(event) =>
                      setAuthForm((previous) => ({
                        ...previous,
                        role: event.target.value as "user" | "admin"
                      }))
                    }
                  >
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </label>

                <label>
                  Admin Registration Key (for admin only)
                  <input
                    type="text"
                    value={authForm.adminKey}
                    onChange={(event) =>
                      setAuthForm((previous) => ({ ...previous, adminKey: event.target.value }))
                    }
                  />
                </label>
              </>
            ) : null}

            <button type="submit" disabled={authLoading}>
              {authLoading ? "Please wait..." : mode === "register" ? "Create account" : "Login"}
            </button>
          </form>
        </section>
      ) : (
        <section className="dashboard-grid">
          <article className="card">
            <h2>Create Task</h2>
            <form onSubmit={handleCreateTask} className="form-grid">
              <label>
                Title
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(event) =>
                    setTaskForm((previous) => ({ ...previous, title: event.target.value }))
                  }
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  value={taskForm.description}
                  onChange={(event) =>
                    setTaskForm((previous) => ({ ...previous, description: event.target.value }))
                  }
                />
              </label>

              <button type="submit">Add Task</button>
            </form>
          </article>

          <article className="card">
            <div className="row-between">
              <h2>My Tasks</h2>
              <button onClick={() => void refreshMyTasks()} disabled={dashboardLoading}>
                Refresh
              </button>
            </div>

            {dashboardLoading ? <p>Loading tasks...</p> : null}

            <ul className="task-list">
              {tasks.map((task) => {
                const isEditing = editingId === task._id;

                return (
                  <li key={task._id} className="task-item">
                    {isEditing ? (
                      <div className="edit-grid">
                        <input
                          value={editingValues.title}
                          onChange={(event) =>
                            setEditingValues((previous) => ({
                              ...previous,
                              title: event.target.value
                            }))
                          }
                        />
                        <input
                          value={editingValues.description}
                          onChange={(event) =>
                            setEditingValues((previous) => ({
                              ...previous,
                              description: event.target.value
                            }))
                          }
                        />
                        <div className="actions">
                          <button onClick={() => void handleSaveEdit(task._id)}>Save</button>
                          <button className="ghost" onClick={() => setEditingId(null)}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <h3>
                            {task.title} {task.completed ? "(Completed)" : "(Pending)"}
                          </h3>
                          <p>{task.description || "No description"}</p>
                          <small>{new Date(task.createdAt).toLocaleString()}</small>
                        </div>
                        <div className="actions">
                          <button onClick={() => beginEdit(task)}>Edit</button>
                          <button onClick={() => void handleToggleComplete(task)}>
                            Toggle Complete
                          </button>
                          <button className="danger" onClick={() => void handleDelete(task._id)}>
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </article>

          {isAdmin ? (
            <article className="card full-width">
              <div className="row-between">
                <h2>Admin View: All Tasks</h2>
                <button onClick={() => void handleLoadAllTasks()}>Load All Tasks</button>
              </div>

              <ul className="task-list compact">
                {allTasks.map((task) => {
                  const owner = typeof task.owner === "object" ? task.owner : null;
                  return (
                    <li key={`all-${task._id}`} className="task-item">
                      <div>
                        <h3>{task.title}</h3>
                        <p>{task.description || "No description"}</p>
                        <small>
                          Owner: {owner ? `${owner.name} (${owner.email})` : "Unknown"}
                        </small>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </article>
          ) : null}
        </section>
      )}
    </div>
  );
}

export default App;
