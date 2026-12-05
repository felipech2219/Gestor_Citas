import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { useAuth } from "../auth/useAuth";
import { getServices, createService } from "../services/servicesService";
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
import ImageUpload from "@/components/common/ImageUpload";
import { Eye, Clock, DollarSign, ExternalLink, PlusCircle, CheckCircle2, AlertCircle } from "lucide-react";

function Services() {
  const { hasRole } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createdServiceNotification, setCreatedServiceNotification] = useState(null);
  const [createError, setCreateError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      nombre: "",
      categoria: "",
      descripcion: "",
      precio: "",
      duracion: "",
      imagen: null,
    },
  });

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getServices();
      const items = Array.isArray(data) ? data : data?.data || [];
      setServices(items);
      setError(null);
    } catch (err) {
      setError(err.message || "Error al cargar los servicios");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const onSubmitCreate = async (data) => {
    setIsSubmitting(true);
    setCreateError(null);

    try {
      const payload = {
        nombre: data.nombre,
        categoria: data.categoria,
        descripcion: data.descripcion,
        precio: Number(data.precio),
        duracion: Number(data.duracion),
        imagenUrl: data.imagen,
        imagen: data.imagen,
      };

      const result = await createService(payload);
      const createdItem = result?.data || result || { ...payload, id: Date.now() };

      // Actualización visual inmediata del listado y recarga
      setServices((prev) => [createdItem, ...prev]);
      setCreatedServiceNotification(`Servicio "${data.nombre}" creado exitosamente.`);
      reset();
      setIsCreateOpen(false);
      fetchServices();
    } catch (err) {
      setCreateError(err.message || "Error al guardar el servicio");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Servicios</h1>
          <p className="text-gray-600 mt-1">
            Servicios de entrenamiento personal disponibles en nuestro centro.
          </p>
        </div>

        {hasRole(["Administrador"]) && (
          <Button onClick={() => setIsCreateOpen(true)} className="self-start sm:self-auto">
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Crear Servicio
          </Button>
        )}
      </div>

      {createdServiceNotification && (
        <Alert variant="success" className="mb-6">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>{createdServiceNotification}</AlertDescription>
        </Alert>
      )}

      {/* Modal Dialog para Crear Servicio */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Crear Nuevo Servicio</DialogTitle>
            <DialogDescription>
              Completa los datos del servicio de entrenamiento. Las validaciones se gestionan con react-hook-form.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmitCreate)} className="space-y-4 py-2" noValidate>
            <div>
              <label htmlFor="serv-nombre" className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del servicio: <span className="text-red-500">*</span>
              </label>
              <Input
                id="serv-nombre"
                type="text"
                placeholder="Ej. Entrenamiento Funcional"
                {...register("nombre", {
                  required: "El nombre del servicio es obligatorio",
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

            <div>
              <label htmlFor="serv-categoria" className="block text-sm font-medium text-gray-700 mb-1">
                Categoría: <span className="text-red-500">*</span>
              </label>
              <Input
                id="serv-categoria"
                type="text"
                placeholder="Ej. Resistencia, Fuerza, Cardio"
                {...register("categoria", {
                  required: "La categoría es obligatoria",
                  minLength: {
                    value: 3,
                    message: "Debe tener al menos 3 caracteres",
                  },
                  maxLength: {
                    value: 40,
                    message: "No puede exceder 40 caracteres",
                  },
                })}
              />
              {errors.categoria && (
                <p className="text-xs text-red-600 mt-1">{errors.categoria.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="serv-precio" className="block text-sm font-medium text-gray-700 mb-1">
                  Precio ($): <span className="text-red-500">*</span>
                </label>
                <Input
                  id="serv-precio"
                  type="number"
                  step="0.01"
                  placeholder="Ej. 15000"
                  {...register("precio", {
                    required: "El precio es obligatorio",
                    min: {
                      value: 1,
                      message: "El precio debe ser mayor a 0",
                    },
                    max: {
                      value: 1000000,
                      message: "El precio no puede exceder 1,000,000",
                    },
                  })}
                />
                {errors.precio && (
                  <p className="text-xs text-red-600 mt-1">{errors.precio.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="serv-duracion" className="block text-sm font-medium text-gray-700 mb-1">
                  Duración (minutos): <span className="text-red-500">*</span>
                </label>
                <Input
                  id="serv-duracion"
                  type="number"
                  placeholder="Ej. 60"
                  {...register("duracion", {
                    required: "La duración es obligatoria",
                    min: {
                      value: 15,
                      message: "La duración mínima es de 15 minutos",
                    },
                    max: {
                      value: 240,
                      message: "La duración máxima es de 240 minutos",
                    },
                  })}
                />
                {errors.duracion && (
                  <p className="text-xs text-red-600 mt-1">{errors.duracion.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="serv-descripcion" className="block text-sm font-medium text-gray-700 mb-1">
                Descripción: <span className="text-red-500">*</span>
              </label>
              <textarea
                id="serv-descripcion"
                rows={3}
                placeholder="Describe los objetivos y detalles de la sesión..."
                className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                {...register("descripcion", {
                  required: "La descripción es obligatoria",
                  minLength: {
                    value: 10,
                    message: "La descripción debe tener al menos 10 caracteres",
                  },
                  maxLength: {
                    value: 300,
                    message: "La descripción no puede exceder 300 caracteres",
                  },
                })}
              />
              {errors.descripcion && (
                <p className="text-xs text-red-600 mt-1">{errors.descripcion.message}</p>
              )}
            </div>

            {/* Componente reutilizable de carga de imagen integrado con Controller */}
            <div>
              <Controller
                name="imagen"
                control={control}
                rules={{
                  required: "La imagen ilustrativa del servicio es obligatoria",
                }}
                render={({ field }) => (
                  <ImageUpload
                    id="create-service-image"
                    label="Fotografía ilustrativa del servicio"
                    value={field.value}
                    maxSizeMB={5}
                    onChange={(_file, previewUrl) => {
                      field.onChange(previewUrl);
                    }}
                  />
                )}
              />
              {errors.imagen && (
                <p className="text-xs text-red-600 mt-1">{errors.imagen.message}</p>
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
                {isSubmitting ? "Guardando..." : "Guardar Servicio"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DataStatus
        loading={loading}
        error={error}
        empty={services.length === 0}
        loadingMessage="Cargando servicios..."
        emptyMessage="No hay servicios disponibles en este momento."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => {
            const title =
              service.nombre ||
              service.name ||
              service.titulo ||
              service.title ||
              "Servicio sin nombre";
            const description = service.descripcion || service.description;
            const price = service.precio ?? service.price;
            const duration = service.duracion ?? service.duration;

            return (
              <Card
                key={service.id || service._id || index}
                className="flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">
                      {title}
                    </CardTitle>
                    {service.categoria && (
                      <Badge variant="info" className="shrink-0">
                        {service.categoria}
                      </Badge>
                    )}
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

                <CardFooter className="pt-2 border-t border-gray-100 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setSelectedService(service)}
                  >
                    <Eye className="w-4 h-4 mr-1.5" />
                    Vista rápida
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    className="flex-1"
                  >
                    <Link to={`/services/${service.id || service._id || index + 1}`}>
                      <ExternalLink className="w-4 h-4 mr-1.5" />
                      Detalle
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </DataStatus>

      {/* Modal Dialog para vista de detalle del servicio */}
      <Dialog
        open={Boolean(selectedService)}
        onOpenChange={(open) => !open && setSelectedService(null)}
      >
        {selectedService && (
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center justify-between gap-2 pr-6">
                <DialogTitle className="text-xl">
                  {selectedService.nombre ||
                    selectedService.name ||
                    selectedService.titulo ||
                    selectedService.title ||
                    "Detalle del Servicio"}
                </DialogTitle>
                {selectedService.categoria && (
                  <Badge variant="info">
                    {selectedService.categoria}
                  </Badge>
                )}
              </div>
              <DialogDescription>
                Información detallada y configuración multimedia del servicio.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              {(selectedService.descripcion || selectedService.description) && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Descripción
                  </h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    {selectedService.descripcion || selectedService.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 block">Precio por sesión</span>
                  <span className="text-lg font-bold text-indigo-600">
                    ${Number(selectedService.precio ?? selectedService.price ?? 0).toLocaleString()}
                  </span>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 block">Duración estimada</span>
                  <span className="text-lg font-semibold text-gray-800">
                    {selectedService.duracion ?? selectedService.duration ?? "--"} min
                  </span>
                </div>
              </div>

              {/* Componente reutilizable de carga y vista previa de imagen */}
              <div className="pt-2 border-t border-gray-100">
                <ImageUpload
                  id={`service-image-${selectedService.id || "preview"}`}
                  label="Fotografía ilustrativa del servicio"
                  value={selectedService.imagenUrl || selectedService.image || null}
                  onChange={(file, previewUrl) => {
                    // Guarda o actualiza la vista previa localmente para el servicio seleccionado
                    setSelectedService((prev) => ({
                      ...prev,
                      imagenUrl: previewUrl,
                    }));
                  }}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setSelectedService(null)}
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

export default Services;
