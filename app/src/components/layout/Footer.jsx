import logo from "@/assets/logo.png";
import { useAuth } from "../../auth/useAuth";

function Footer() {
  const { isAuthenticated, hasRole } = useAuth();
  const footerMessage = !isAuthenticated
    ? "Entrenamiento personal para alcanzar tus metas"
    : hasRole(["Administrador"])
    ? "Panel de administración de KRONOS GYM"
    : hasRole(["Entrenador", "Empleado"])
    ? "Gestión de citas y agenda de entrenamiento"
    : hasRole(["Cliente"])
    ? "Reserva tus sesiones de entrenamiento personal"
    : "Entrenamiento personal en KRONOS GYM";

  return (
    <footer className="mt-auto border-t border-slate-800 bg-slate-900 py-7 text-slate-300">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 text-center sm:flex-row sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <img src={logo} alt="" className="h-10 w-10 rounded-full object-contain" />
          <p className="font-bold tracking-wide text-white">
            KRONOS <span className="text-red-400">GYM</span> &copy; {new Date().getFullYear()}
          </p>
        </div>
        <p className="text-xs text-slate-300 sm:text-sm">
          {footerMessage}
        </p>
      </div>
    </footer>
  );
}

export default Footer;
