import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const linksByRole = {
  CHEF: [{ to: "/chef/dashboard", label: "Chef Dashboard" }],
  RESIDENT: [
    { to: "/resident/feed", label: "Dish Feed" },
    { to: "/resident/orders", label: "My Orders" }
  ],
  RIDER: [{ to: "/rider/dashboard", label: "Rider Dashboard" }]
};

export default function DashboardShell({ title, subtitle, children }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Society HomeChef</p>
          <h1>Hyperlocal meal ops</h1>
          <p className="muted">
            Signed in as {user.name} in {user.society.name}
          </p>
        </div>

        <nav className="nav-list">
          {linksByRole[user.role].map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <button type="button" className="secondary-button" onClick={logout}>
          Logout
        </button>
      </aside>

      <main className="content">
        <header className="page-header">
          <div>
            <p className="eyebrow">{user.role.toLowerCase()}</p>
            <h2>{title}</h2>
            <p className="muted">{subtitle}</p>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
