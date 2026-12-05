import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import DataStatus from "../components/common/DataStatus";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function Profile() {
  const navigate = useNavigate();
  const { user, loading, logout, isAuthenticated } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <section className="max-w-lg mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Perfil de Usuario</CardTitle>
        </CardHeader>

        <CardContent>
          <DataStatus
            loading={loading}
            error={!isAuthenticated && !loading ? "No hay una sesión activa. Por favor, inicia sesión para ver tu perfil." : null}
            empty={!user && !loading}
            emptyMessage="No se encontró información del perfil."
          >
            {user && (
              <div className="space-y-3">
                <p className="text-gray-700">
                  <strong className="font-semibold text-gray-900">Nombre: </strong>
                  {[user.nombre || user.name, user.apellidos || user.apellido].filter(Boolean).join(" ") || "No especificado"}
                </p>
                <p className="text-gray-700">
                  <strong className="font-semibold text-gray-900">Correo: </strong>
                  {user.correo || user.email || "No especificado"}
                </p>
                {(user.rol || user.role) && (
                  <p className="text-gray-700">
                    <strong className="font-semibold text-gray-900">Rol: </strong>
                    {typeof user.rol === "object" ? user.rol.nombre : user.rol || user.role}
                  </p>
                )}
                {(user.telefono || user.phone) && (
                  <p className="text-gray-700">
                    <strong className="font-semibold text-gray-900">Teléfono: </strong>
                    {user.telefono || user.phone}
                  </p>
                )}

                <div className="pt-4 border-t border-gray-100 mt-6">
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleLogout}
                  >
                    Cerrar Sesión
                  </Button>
                </div>
              </div>
            )}
          </DataStatus>

          {!loading && !isAuthenticated && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <Button asChild>
                <Link to="/login">Ir a Iniciar Sesión</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

export default Profile;
