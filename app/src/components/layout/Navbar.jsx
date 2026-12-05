import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { Button } from "@/components/ui/button";
import { LogOut, User as UserIcon } from "lucide-react";

function Navbar({ menu = [] }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const userRole =
    typeof user?.rol === "object"
      ? user?.rol?.nombre
      : typeof user?.role === "object"
      ? user?.role?.nombre
      : user?.rol || user?.role || "Usuario";

  const userName =
    user?.nombre ||
    user?.name ||
    user?.correo?.split("@")[0] ||
    user?.email?.split("@")[0] ||
    "Usuario";

  return (
    <header className="bg-white border-b border-gray-200 shadow-xs sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex flex-col md:flex-row items-center justify-between py-3 gap-3">
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="text-xl font-bold text-indigo-600 tracking-tight hover:text-indigo-700 transition-colors cursor-pointer"
            >
              Gestor de Citas
            </Link>
          </div>

          <ul className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
            {menu.map((item) => (
              <li key={item.path || item.id}>
                <NavLink
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors px-3 py-1.5 cursor-pointer ${
                      isActive
                        ? "bg-indigo-600 text-white shadow-xs"
                        : "text-gray-700 hover:text-indigo-600 hover:bg-indigo-50"
                    }`
                  }
                >
                  {item.nombre}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2 border-t md:border-t-0 pt-2 md:pt-0 w-full md:w-auto justify-center md:justify-end">
            {isAuthenticated ? (
              <div className="flex items-center gap-2 sm:gap-3">
                <Link
                  to="/profile"
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gray-50 border border-gray-200 hover:bg-gray-100 transition-colors text-xs text-gray-700"
                >
                  <UserIcon className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="font-semibold text-gray-900">{userName}</span>
                  <span className="text-gray-400">|</span>
                  <span className="text-indigo-600 font-medium">{userRole}</span>
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="text-xs h-8 px-2.5 text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <LogOut className="w-3.5 h-3.5 mr-1" />
                  Cerrar sesión
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button asChild variant="ghost" size="sm" className="text-xs h-8">
                  <Link to="/login">Iniciar sesión</Link>
                </Button>
                <Button asChild size="sm" className="text-xs h-8 bg-indigo-600 hover:bg-indigo-700 text-white">
                  <Link to="/register">Registrarse</Link>
                </Button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;