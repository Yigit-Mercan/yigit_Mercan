import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Navigation() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className="site-nav">
      <NavLink to="/" end>Ana Sayfa</NavLink>
      <NavLink to="/events">Etkinlikler</NavLink>

      {/* Token kontrolü bitmeden menü kararı verilmez (yanlış anlık görüntü olmasın) */}
      {!loading && user && (
        <>
          <NavLink to="/admin">Yönetim</NavLink>
          <span className="nav-user">{user.name}</span>
          <button type="button" className="nav-button" onClick={handleLogout}>
            Çıkış
          </button>
        </>
      )}
      {!loading && !user && (
        <>
          <NavLink to="/login">Giriş</NavLink>
          <NavLink to="/register">Kayıt</NavLink>
        </>
      )}
    </nav>
  );
}

export default Navigation;
