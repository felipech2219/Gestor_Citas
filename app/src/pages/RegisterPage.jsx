import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { registerRequest } from "../auth/authService";
import RequiredMark from "../components/common/RequiredMark";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, AlertCircle, UserPlus } from "lucide-react";

function RegisterPage() {
  const navigate = useNavigate();
  const [successData, setSuccessData] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      nombre: "",
      apellidos: "",
      email: "",
      telefono: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password");
  const registerValues = watch();

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setSubmitError(null);
    setSuccessData(null);

    const nombreLimpio = data.nombre.trim();
    const apellidosPartes = data.apellidos.trim().split(/\s+/);
    const primerApellido = apellidosPartes[0] || "";
    const segundoApellido = apellidosPartes.slice(1).join(" ") || null;
    const correoLimpio = data.email.trim();
    const telefonoLimpio = data.telefono?.trim() || null;

    try {
      // Payload estricto acorde al esquema Zod: registerClienteSchema
      const payload = {
        nombre: nombreLimpio,
        primerApellido,
        segundoApellido,
        correo: correoLimpio,
        telefono: telefonoLimpio,
        password: data.password,
      };

      await registerRequest(payload);

      setSuccessData({
        nombre: `${nombreLimpio} ${data.apellidos.trim()}`,
        email: correoLimpio,
      });
      reset();

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      setSubmitError(err.message || "Error al registrar cliente");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="max-w-lg mx-auto w-full">
      <Card>
        <CardHeader className="text-center">
          <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <UserPlus className="w-6 h-6" />
          </div>
          <CardTitle className="text-2xl font-bold">Registro de Cliente</CardTitle>
          <CardDescription>
            Crea tu cuenta para reservar sesiones de entrenamiento personal
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-nombre" className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre: <RequiredMark value={registerValues.nombre} />
                </label>
                <Input
                  id="reg-nombre"
                  type="text"
                  placeholder="Ej. Carlos"
                  {...register("nombre", {
                    required: "El nombre es obligatorio",
                    minLength: {
                      value: 2,
                      message: "El nombre debe tener al menos 2 caracteres",
                    },
                    maxLength: {
                      value: 50,
                      message: "El nombre no puede exceder 50 caracteres",
                    },
                  })}
                />
                {errors.nombre && (
                  <p className="text-xs text-red-600 mt-1">{errors.nombre.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-apellidos" className="block text-sm font-medium text-gray-700 mb-1">
                  Apellidos: <RequiredMark value={registerValues.apellidos} />
                </label>
                <Input
                  id="reg-apellidos"
                  type="text"
                  placeholder="Ej. Martínez"
                  {...register("apellidos", {
                    required: "Los apellidos son obligatorios",
                    minLength: {
                      value: 2,
                      message: "Los apellidos deben tener al menos 2 caracteres",
                    },
                    maxLength: {
                      value: 50,
                      message: "Los apellidos no pueden exceder 50 caracteres",
                    },
                  })}
                />
                {errors.apellidos && (
                  <p className="text-xs text-red-600 mt-1">{errors.apellidos.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-gray-700 mb-1">
                Correo electrónico: <RequiredMark value={registerValues.email} />
              </label>
              <Input
                id="reg-email"
                type="email"
                placeholder="cliente@ejemplo.com"
                {...register("email", {
                  required: "El correo electrónico es obligatorio",
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Formato de correo electrónico inválido",
                  },
                })}
              />
              {errors.email && (
                <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-telefono" className="block text-sm font-medium text-gray-700 mb-1">
                Teléfono: <RequiredMark value={registerValues.telefono} />
              </label>
              <Input
                id="reg-telefono"
                type="tel"
                placeholder="Ej. 88889999"
                {...register("telefono", {
                  required: "El teléfono es obligatorio",
                  pattern: {
                    value: /^[0-9+ -]{8,15}$/,
                    message: "El teléfono debe contener entre 8 y 15 dígitos numéricos",
                  },
                })}
              />
              {errors.telefono && (
                <p className="text-xs text-red-600 mt-1">{errors.telefono.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-password" className="block text-sm font-medium text-gray-700 mb-1">
                  Contraseña: <RequiredMark value={registerValues.password} />
                </label>
                <Input
                  id="reg-password"
                  type="password"
                  placeholder="Ej. Cliente123"
                  {...register("password", {
                    required: "La contraseña es obligatoria",
                    minLength: {
                      value: 8,
                      message: "La contraseña debe tener al menos 8 caracteres",
                    },
                    maxLength: {
                      value: 100,
                      message: "La contraseña no puede exceder 100 caracteres",
                    },
                    validate: {
                      hasUpper: (v) =>
                        /[A-Z]/.test(v) || "Debe contener al menos una letra mayúscula",
                      hasLower: (v) =>
                        /[a-z]/.test(v) || "Debe contener al menos una letra minúscula",
                      hasNumber: (v) =>
                        /[0-9]/.test(v) || "Debe contener al menos un número",
                    },
                  })}
                />
                {errors.password && (
                  <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="reg-confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  Confirmar contraseña: <RequiredMark value={registerValues.confirmPassword} />
                </label>
                <Input
                  id="reg-confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  {...register("confirmPassword", {
                    required: "Debes confirmar la contraseña",
                    validate: (val) =>
                      val === passwordValue || "Las contraseñas no coinciden",
                  })}
                />
                {errors.confirmPassword && (
                  <p className="text-xs text-red-600 mt-1">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? "Registrando..." : "Registrar Cliente"}
            </Button>
          </form>

          {submitError && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          )}

          {successData && (
            <Alert variant="success" className="mt-4">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                Registro guardado con éxito para <strong>{successData.nombre}</strong> ({successData.email}). Redirigiendo al login...
              </AlertDescription>
            </Alert>
          )}

          <p className="text-center text-xs text-gray-500 mt-4">
            ¿Ya tienes una cuenta?{" "}
            <Link to="/login" className="text-indigo-600 hover:underline font-medium">
              Inicia sesión aquí
            </Link>
          </p>
        </CardContent>
      </Card>
    </section>
  );
}

export default RegisterPage;
