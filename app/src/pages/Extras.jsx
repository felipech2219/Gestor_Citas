import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "../auth/useAuth";
import { getExtras, createExtra } from "../services/extrasService";
import DataStatus from "../components/common/DataStatus";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Eye, Clock, DollarSign, PlusCircle, CheckCircle2, AlertCircle } from "lucide-react";

function Extras() {
  const { hasRole } = useAuth();
  const [extras, setExtras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedExtra, setSelectedExtra] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createdNotification, setCreatedNotification] = useState(null);
  const [createError, setCreateError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      nombre: "",
      descripcion: "",
      precio: "",
      duracion: "",
    },
  });

  const fetchExtras = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getExtras();
      const items = Array.isArray(data) ? data : data?.data || [];
      setExtras(items);
      setError(null);
    } catch (err) {
      setError(err.message || "Error al cargar los servicios adicionales");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExtras();
  }, [fetchExtras]);

  const onSubmitCreate = async (data) => {
    setIsSubmitting(true);
    setCreateError(null);

    try {
      const payload = {
        nombre: data.nombre,
        descripcion: data.descripcion,
        precio: Number(data.precio),
      };

      const result = await createExtra(payload);
      const createdItem = result?.data || result || { ...payload, id: Date.now() };

      setExtras((prev) => [createdItem, ...prev]);
      setCreatedNotification(`Servicio adicional "${data.nombre}" creado exitosamente.`);
      reset();
      setIsCreateOpen(false);
      fetchExtras();
    } catch (err) {
      setCreateError(err.message || "Error al guardar el servicio adicional");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Servicios Adicionales</h1>
          <p className="text-gray-600 mt-1">
            Complementos para potenciar y personalizar tus sesiones de entrenamiento.
          </p>
        </div>

        {hasRole(["Administrador"]) && (
          <Button onClick={() => setIsCreateOpen(true)} className="self-start sm:self-auto">
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Crear Adicional
          </Button>
        )}
      </div>

      {createdNotification && (
        <Alert variant="success" className="mb-6">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>{createdNotification}</AlertDescription>
        </Alert>
      )}

      {/* Modal Dialog para Crear Adicional */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Crear Servicio Adicional</DialogTitle>
            <DialogDescription>
              Agrega un complemento para las sesiones. Validado con react-hook-form.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmitCreate)} className="space-y-4 py-2" noValidate>
            <div>
              <label htmlFor="extra-nombre" className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del adicional: <span className="text-red-500">*</span>
              </label>
              <Input
                id="extra-nombre"
                type="text"
                placeholder="Ej. Plan Nutricional Personalizado"
                {...register("nombre", {
                  required: "El nombre del adicional es obligatorio",
                  minLength: {
                    value: 3,
                    message: "Debe tener al menos 3 caracteres",
                  },
                  maxLength: {
                    value: 80,
                    message: "No puede exceder 80 caracteres",
                  },
                })}
              />
              {errors.nombre && (
                <p className="text-xs text-red-600 mt-1">{errors.nombre.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="extra-precio" className="block text-sm font-medium text-gray-700 mb-1">
                  Precio adicional ($): <span className="text-red-500">*</span>
                </label>
                <Input
                  id="extra-precio"
                  type="number"
                  step="0.01"
                  placeholder="Ej. 5000"
                  {...register("precio", {
                    required: "El precio es obligatorio",
                    min: {
                      value: 1,
                      message: "El precio debe ser mayor a 0",
                    },
                    max: {
                      value: 500000,
                      message: "El precio no puede exceder 500,000",
                    },
                  })}
                />
                {errors.precio && (
                  <p className="text-xs text-red-600 mt-1">{errors.precio.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="extra-duracion" className="block text-sm font-medium text-gray-700 mb-1">
                  Tiempo extra (minutos): <span className="text-red-500">*</span>
                </label>
                <Input
                  id="extra-duracion"
                  type="number"
                  placeholder="Ej. 15"
                  {...register("duracion", {
                    required: "La duración es obligatoria",
                    min: {
                      value: 0,
                      message: "La duración no puede ser negativa",
                    },
                    max: {
                      value: 120,
                      message: "La duración no puede exceder 120 minutos",
                    },
                  })}
                />
                {errors.duracion && (
                  <p className="text-xs text-red-600 mt-1">{errors.duracion.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="extra-descripcion" className="block text-sm font-medium text-gray-700 mb-1">
                Descripción: <span className="text-red-500">*</span>
              </label>
              <textarea
                id="extra-descripcion"
                rows={3}
                placeholder="Detalla los beneficios y alcances del adicional..."
                className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                {...register("descripcion", {
                  required: "La descripción es obligatoria",
                  minLength: {
                    value: 10,
                    message: "Debe tener al menos 10 caracteres",
                  },
                  maxLength: {
                    value: 300,
                    message: "No puede exceder 300 caracteres",
                  },
                })}
              />
              {errors.descripcion && (
                <p className="text-xs text-red-600 mt-1">{errors.descripcion.message}</p>
              )}
            </div>

            {createError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{createError}</AlertDescription>
              </Alert>
            )}

            <DialogFooter className="pt-4 border-t border-gray-100">
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)} disabled={isSubmitting}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Guardando..." : "Guardar Adicional"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DataStatus
        loading={loading}
        error={error}
        empty={extras.length === 0}
        loadingMessage="Cargando servicios adicionales..."
        emptyMessage="No hay servicios adicionales disponibles en este momento."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {extras.map((extra, index) => {
            const title =
              extra.nombre ||
              extra.name ||
              extra.titulo ||
              extra.title ||
              "Adicional sin nombre";
            const description = extra.descripcion || extra.description;
            const price = extra.precio ?? extra.price;
            const duration = extra.duracion ?? extra.duration;

            return (
              <Card
                key={extra.id || extra._id || index}
                className="flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">
                      {title}
                    </CardTitle>
                    <Badge variant="purple" className="shrink-0 flex items-center gap-1">
                      <PlusCircle className="w-3 h-3" />
                      Adicional
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="flex-1">
                  {description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {description}
                    </p>
                  )}

                  <div className="space-y-1.5 pt-2 border-t border-gray-100 text-sm">
                    {price !== undefined && (
                      <div className="flex items-center justify-between text-gray-600">
                        <span className="flex items-center gap-1 text-xs">
                          <DollarSign className="w-3.5 h-3.5 text-gray-400" />
                          Precio
                        </span>
                        <span className="font-bold text-indigo-600 text-base">
                          ${Number(price).toLocaleString()}
                        </span>
                      </div>
                    )}
                    {duration !== undefined && (
                      <div className="flex items-center justify-between text-gray-600">
                        <span className="flex items-center gap-1 text-xs">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          Duración
                        </span>
                        <span className="font-medium text-gray-700">
                          {duration} min
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="pt-2 border-t border-gray-100">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setSelectedExtra(extra)}
                  >
                    <Eye className="w-4 h-4 mr-1.5" />
                    Ver Detalle
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </DataStatus>

      {/* Modal Dialog para detalle de servicio adicional */}
      <Dialog
        open={Boolean(selectedExtra)}
        onOpenChange={(open) => !open && setSelectedExtra(null)}
      >
        {selectedExtra && (
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <div className="flex items-center justify-between gap-2 pr-6">
                <DialogTitle className="text-xl">
                  {selectedExtra.nombre ||
                    selectedExtra.name ||
                    selectedExtra.titulo ||
                    selectedExtra.title ||
                    "Detalle de Servicio Adicional"}
                </DialogTitle>
                <Badge variant="purple">
                  Adicional
                </Badge>
              </div>
              <DialogDescription>
                Información sobre beneficios, costos y tiempo adicional a la cita.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              {(selectedExtra.descripcion || selectedExtra.description) && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Descripción
                  </h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    {selectedExtra.descripcion || selectedExtra.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 block">Costo adicional</span>
                  <span className="text-lg font-bold text-indigo-600">
                    ${Number(selectedExtra.precio ?? selectedExtra.price ?? 0).toLocaleString()}
                  </span>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 block">Tiempo añadido</span>
                  <span className="text-lg font-semibold text-gray-800">
                    +{selectedExtra.duracion ?? selectedExtra.duration ?? 0} min
                  </span>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setSelectedExtra(null)}
              >
                Cerrar
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}

export default Extras;