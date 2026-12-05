import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldX, Home } from "lucide-react";

function UnauthorizedPage() {
  return (
    <section className="max-w-md mx-auto my-12">
      <Card className="text-center">
        <CardHeader>
          <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
            <ShieldX className="w-8 h-8" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">Acceso No Autorizado</CardTitle>
          <CardDescription className="text-base text-gray-600">
            No tienes los permisos necesarios para acceder a esta sección.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-gray-500">
            Tu rol de usuario actual no cuenta con autorización para visualizar este módulo o realizar esta acción.
          </p>
          <Button asChild className="w-full">
            <Link to="/">
              <Home className="w-4 h-4 mr-2" />
              Volver al Inicio
            </Link>
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}

export default UnauthorizedPage;
