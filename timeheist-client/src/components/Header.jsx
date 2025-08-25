import { useAuth } from "../store/useAuth";

export default function Header(){
  const { user, logout } = useAuth();
  return (
    <header className="glass p-4 flex items-center justify-between">
      <h1 className="text-xl font-semibold">
        <span style={{color:"var(--accent)"}}>Time</span>Heist
      </h1>
      <div className="flex items-center gap-3">
        {user && <span className="text-sm opacity-80">{user.name || user.email}</span>}
        {user && <button className="btn" onClick={logout}>Logout</button>}
      </div>
    </header>
  );
}
