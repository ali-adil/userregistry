import { useState, useEffect } from "react";
import "./App.css";

const API_BASE = "/api";

function App() {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/users`);
      const data = await res.json();
      setUsers(data);
    } catch (e) {
      setError("Failed to fetch users. Is the backend running?");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
    const interval = setInterval(fetchUsers, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !designation.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch(`${API_BASE}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), designation: designation.trim() }),
      });
      if (!res.ok) throw new Error("Server error");
      setName("");
      setDesignation("");
      setSuccess("User registered successfully!");
      fetchUsers();
      setTimeout(() => setSuccess(""), 3000);
    } catch (e) {
      setError("Failed to submit. Please try again.");
    }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this user?")) return;
    try {
      await fetch(`${API_BASE}/users/${id}`, { method: "DELETE" });
      fetchUsers();
    } catch (e) {
      setError("Failed to delete user.");
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="gh-header">
        <div className="gh-header-inner">
          <div className="gh-logo">
            <svg height="32" viewBox="0 0 16 16" width="32" fill="white">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
            </svg>
            <span className="gh-logo-text">UserRegistry</span>
          </div>
          <nav className="gh-nav">
            <a href="#" className="gh-nav-link">Dashboard</a>
            <a href="#" className="gh-nav-link">Users</a>
            <a href="#" className="gh-nav-link">About</a>
          </nav>
          <div className="gh-header-right">
            <div className="gh-avatar">U</div>
          </div>
        </div>
      </header>

      <div className="gh-container">
        <div className="gh-layout">
          {/* Sidebar */}
          <aside className="gh-sidebar">
            <div className="gh-profile-card">
              <div className="gh-big-avatar">U</div>
              <h2 className="gh-profile-name">User Registry</h2>
              <p className="gh-profile-bio">Register users and view the team directory. Data is synced every 5 seconds.</p>
              <div className="gh-profile-stats">
                <div className="gh-stat">
                  <strong>{users.length}</strong>
                  <span>members</span>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="gh-card">
              <div className="gh-card-header">
                <span className="gh-card-title">➕ Add New Member</span>
              </div>
              <div className="gh-card-body">
                {error && <div className="gh-alert gh-alert-error">{error}</div>}
                {success && <div className="gh-alert gh-alert-success">{success}</div>}
                <form onSubmit={handleSubmit}>
                  <div className="gh-form-group">
                    <label className="gh-label">Full Name</label>
                    <input
                      className="gh-input"
                      type="text"
                      placeholder="e.g. John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="gh-form-group">
                    <label className="gh-label">Designation</label>
                    <input
                      className="gh-input"
                      type="text"
                      placeholder="e.g. Software Engineer"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                    />
                  </div>
                  <button className="gh-btn gh-btn-primary" type="submit" disabled={submitting}>
                    {submitting ? "Registering..." : "Register Member"}
                  </button>
                </form>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="gh-main">
            <div className="gh-repo-header">
              <div className="gh-repo-title">
                <span className="gh-repo-icon">👥</span>
                <h1>Team Members</h1>
                <span className="gh-badge">{users.length}</span>
              </div>
              <div className="gh-repo-actions">
                <button className="gh-btn gh-btn-secondary" onClick={fetchUsers}>
                  🔄 Refresh
                </button>
              </div>
            </div>

            {/* User table */}
            <div className="gh-table-container">
              {loading && users.length === 0 ? (
                <div className="gh-loading">
                  <div className="gh-spinner"></div>
                  <p>Loading users...</p>
                </div>
              ) : users.length === 0 ? (
                <div className="gh-empty">
                  <div className="gh-empty-icon">👤</div>
                  <h3>No members yet</h3>
                  <p>Use the form on the left to register your first team member.</p>
                </div>
              ) : (
                <table className="gh-table">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Designation</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="gh-table-row">
                        <td>
                          <div className="gh-user-cell">
                            <div className="gh-user-avatar">{user.name.charAt(0).toUpperCase()}</div>
                            <div>
                              <div className="gh-user-name">{user.name}</div>
                              <div className="gh-user-id">#{user.id}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="gh-tag">{user.designation}</span>
                        </td>
                        <td className="gh-date">{formatDate(user.created_at)}</td>
                        <td>
                          <button
                            className="gh-btn gh-btn-danger-sm"
                            onClick={() => handleDelete(user.id)}
                            title="Remove user"
                          >
                            🗑
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Footer info */}
            <div className="gh-footer-note">
              Auto-refreshes every 5 seconds • {users.length} member{users.length !== 1 ? "s" : ""} registered
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
