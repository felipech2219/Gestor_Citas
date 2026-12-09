import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { Button } from "@/components/ui/button";
import { LogOut, User as UserIcon } from "lucide-react";
import logo from "@/assets/logo.png";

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
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-900 text-white shadow-lg shadow-slate-950/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Navegación principal" className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
          <Link to="/" aria-label="KRONOS GYM, inicio" className="flex items-center justify-center gap-3 rounded-md lg:justify-start">
            <img src={logo} alt="" className="h-12 w-12 rounded-full object-contain" />
            <span className="text-lg font-black leading-none tracking-[0.12em]">KRONOS <span className="text-red-400">GYM</span></span>
          </Link>

          <ul className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
            {menu.map((item) => (
              <li key={item.path || item.id}>
                <NavLink
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                      `inline-flex min-h-10 items-center justify-center rounded-md border px-3 py-2 text-sm font-semibold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 ${
                      isActive
                        ? "border-red-500 bg-red-600 text-white shadow-md shadow-red-950/30"
                        : "border-transparent text-slate-200 hover:-translate-y-0.5 hover:border-red-400 hover:bg-red-600 hover:text-white hover:shadow-md hover:shadow-red-950/30"
                    }`
                  }
                >
                  {item.nombre}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex w-full items-center justify-center gap-2 border-t border-slate-700 pt-3 lg:w-auto lg:justify-end lg:border-0 lg:pt-0">
            {isAuthenticated ? (
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                <Link to="/profile" className="flex min-h-10 items-center gap-1.5 rounded-md border border-slate-600 bg-slate-800 px-2.5 py-2 text-xs text-slate-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-red-400 hover:bg-slate-700 hover:shadow-md hover:shadow-black/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400">
                  <UserIcon aria-hidden="true" className="h-4 w-4 text-red-400" />
                  <span className="font-semibold text-white">{userName}</span>
                  <span aria-hidden="true" className="text-slate-400">|</span>
                  <span className="font-medium text-red-300">{userRole}</span>
                </Link>
                <Button type="button" variant="outline" size="sm" onClick={handleLogout} className="min-h-10 border-slate-500 bg-transparent px-3 text-xs text-white hover:border-red-500 hover:bg-red-600 hover:text-white">
                  <LogOut aria-hidden="true" className="mr-1 h-4 w-4" />
                  Cerrar sesión
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button asChild variant="ghost" size="sm" className="min-h-10 px-3 text-white hover:bg-red-600 hover:text-white hover:shadow-red-950/30">
                  <Link to="/login">Iniciar sesión</Link>
                </Button>
                <Button asChild size="sm" className="min-h-10 bg-red-600 px-4 text-white hover:bg-red-700 hover:shadow-red-950/30">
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
