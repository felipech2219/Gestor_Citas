import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";
import { useAuth } from "./auth/useAuth";

import MainLayout from "./layouts/MainLayout";

import Home from "./pages/Home";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import UnauthorizedPage from "./pages/UnauthorizedPage";
import Profile from "./pages/Profile";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import Extras from "./pages/Extras";
import Employees from "./pages/Employees";
import EmployeeDetail from "./pages/EmployeeDetail";
import Schedules from "./pages/Schedules";
import Restrictions from "./pages/Restrictions";
import Appointments from "./pages/Appointments";
import TrainerSchedule from "./pages/TrainerSchedule";
import NotFound from "./pages/NotFound";

import ProtectedRoute from "./routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";

function AppContent() {
  const { isAuthenticated, hasRole } = useAuth();

  // Menú dinámico basado en estado de autenticación y rol (según roles.md)
  const menu = [
    { path: "/", nombre: "Inicio" },
    { path: "/services", nombre: "Servicios" },
    { path: "/extras", nombre: "Adicionales" },
    { path: "/employees", nombre: "Entrenadores" },
    ...(hasRole(["Administrador"])
      ? [
          { path: "/schedules", nombre: "Horarios" },
          { path: "/restrictions", nombre: "Restricciones" },
          { path: "/appointments", nombre: "Citas" },
          { path: "/schedule-agenda", nombre: "Agenda General" },
        ]
      : []),
    ...(hasRole(["Entrenador", "Empleado"])
      ? [
          { path: "/appointments", nombre: "Mis Citas" },
          { path: "/schedule-agenda", nombre: "Mi Agenda" },
        ]
      : []),
    ...(hasRole(["Cliente"])
      ? [
          { path: "/appointments", nombre: "Mis Citas" },
        ]
      : []),
    ...(isAuthenticated
      ? [
          { path: "/profile", nombre: "Perfil" },
        ]
      : []),
  ];

  return (
    <MainLayout menu={menu}>
      <Routes>
        {/* Rutas Públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/services/:id" element={<ServiceDetail />} />
        <Route path="/extras" element={<Extras />} />
        <Route path="/employees" element={<Employees />} />
        <Route path="/employees/:id" element={<EmployeeDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Rutas Protegidas para cualquier usuario autenticado */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/appointments"
          element={
            <RoleRoute allowedRoles={["Administrador", "Cliente", "Entrenador", "Empleado"]}>
              <Appointments />
            </RoleRoute>
          }
        />

        {/* Agenda general para administración y agenda personal para entrenadores */}
        <Route
          path="/schedule-agenda"
          element={
            <RoleRoute allowedRoles={["Administrador", "Entrenador", "Empleado"]}>
              <TrainerSchedule />
            </RoleRoute>
          }
        />

        {/* Rutas Protegidas por Rol: Gestión de Horarios y Restricciones (solo Administrador) */}
        <Route
          path="/schedules"
          element={
            <RoleRoute allowedRoles={["Administrador"]}>
              <Schedules />
            </RoleRoute>
          }
        />
        <Route
          path="/restrictions"
          element={
            <RoleRoute allowedRoles={["Administrador"]}>
              <Restrictions />
            </RoleRoute>
          }
        />

        {/* Página 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </MainLayout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
