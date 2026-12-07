import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "../auth/useAuth";
import {
  getExtras,
  createExtra,
  updateExtra,
  toggleExtraStatus,
} from "../services/extrasService";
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
import {
  Eye,
  DollarSign,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Pencil,
  Power,
  PowerOff,
} from "lucide-react";

function Extras() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole(["Administrador"]);

  const [extras, setExtras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedExtra, setSelectedExtra] = useState(null);

  // Modales
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingExtra, setEditingExtra] = useState(null);

  // Estados de feedback y carga
  const [notification, setNotification] = useState(null);
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);

  // Formulario Crear
  const {
    register: registerCreate,
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    formState: { errors: errorsCreate },
  } = useForm({
    defaultValues: {
      nombre: "",
      descripcion: "",
      precio: "",
    },
  });

  // Formulario Editar
  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    reset: resetEdit,
    formState: { errors: errorsEdit },
  } = useForm();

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
    setFormError(null);

    try {
      const payload = {
        nombre: data.nombre.trim(),
        descripcion: data.descripcion.trim(),
        precio: Number(data.precio),
      };

      await createExtra(payload);

      setNotification(`Servicio adicional "${data.nombre}" creado exitosamente.`);
      resetCreate();
      setIsCreateOpen(false);
      await fetchExtras();
    } catch (err) {
      setFormError(err.message || "Error al guardar el servicio adicional");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (extra) => {
    setEditingExtra(extra);
    setFormError(null);

    const price = extra.precio ?? extra.price ?? "";

    resetEdit({
      nombre: extra.nombre || extra.name || "",
      descripcion: extra.descripcion || extra.description || "",
      precio: String(price),
    });
  };

  const onSubmitEdit = async (data) => {
    if (!editingExtra) return;
    setIsSubmitting(true);
    setFormError(null);

    try {
      const payload = {
        nombre: data.nombre.trim(),
        descripcion: data.descripcion.trim(),
        precio: Number(data.precio),
      };

      const targetId = editingExtra.id || editingExtra._id;
      await updateExtra(targetId, payload);

      setNotification(`Servicio adicional "${data.nombre}" actualizado correctamente.`);
      setEditingExtra(null);
      await fetchExtras();
    } catch (err) {
      setFormError(err.message || "Error al actualizar el servicio adicional");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (extra, e) => {
    e?.stopPropagation();
    const extraId = extra.id || extra._id;
    if (!extraId) return;

    const currentStatus = extra.activo !== false;
    const nextStatus = !currentStatus;

    try {
      setStatusLoadingId(extraId);
      await toggleExtraStatus(extraId, nextStatus);
      setNotification(`Servicio adicional ${nextStatus ? "activado" : "desactivado"} correctamente.`);
      await fetchExtras();
    } catch (err) {
      setNotification(null);
      alert(err.message || "No se pudo cambiar el estado del servicio adicional");
    } finally {
      setStatusLoadingId(null);
    }
  };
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

        {isAdmin && (
          <Button onClick={() => setIsCreateOpen(true)} className="self-start sm:self-auto">
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Crear Adicional
          </Button>
        )}
      </div>

      {notification && (
        <Alert variant="success" className="mb-6">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>{notification}</AlertDescription>
        </Alert>
      )}

      {/* Modal Dialog para Crear Adicional */}
      <Dialog open={isCreateOpen} onOpenChange={(open) => {
        setIsCreateOpen(open);
        if (!open) {
          setFormError(null);
          resetCreate();
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Crear Servicio Adicional</DialogTitle>
            <DialogDescription>
              Agrega un complemento para las sesiones. Validado con react-hook-form.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitCreate(onSubmitCreate)} className="space-y-4 py-2" noValidate>
            <div>
              <label htmlFor="extra-nombre" className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del adicional: <span className="text-red-500">*</span>
              </label>
              <Input
                id="extra-nombre"
                type="text"
                placeholder="Ej. Plan Nutricional Personalizado"
                {...registerCreate("nombre", {
                  required: "El nombre del adicional es obligatorio",
                  minLength: {
                    value: 3,
                    message: "Debe tener al menos 3 caracteres",
                  },
                  maxLength: {
                    value: 120,
                    message: "No puede exceder 120 caracteres",
                  },
                })}
              />
              {errorsCreate.nombre && (
                <p className="text-xs text-red-600 mt-1">{errorsCreate.nombre.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="extra-precio" className="block text-sm font-medium text-gray-700 mb-1">
                Precio adicional ($): <span className="text-red-500">*</span>
              </label>
              <Input
                id="extra-precio"
                type="number"
                step="0.01"
                placeholder="Ej. 5000"
                {...registerCreate("precio", {
                  required: "El precio es obligatorio",
                  min: {
                    value: 0,
                    message: "El precio no puede ser negativo",
                  },
                  max: {
                    value: 99999999.99,
                    message: "El precio no puede exceder 99,999,999.99",
                  },
                })}
              />
              {errorsCreate.precio && (
                <p className="text-xs text-red-600 mt-1">{errorsCreate.precio.message}</p>
              )}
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
                {...registerCreate("descripcion", {
                  required: "La descripción es obligatoria",
                  minLength: {
                    value: 10,
                    message: "Debe tener al menos 10 caracteres",
                  },
                  maxLength: {
                    value: 500,
                    message: "No puede exceder 500 caracteres",
                  },
                })}
              />
              {errorsCreate.descripcion && (
                <p className="text-xs text-red-600 mt-1">{errorsCreate.descripcion.message}</p>
              )}
            </div>

            {formError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{formError}</AlertDescription>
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

      {/* Modal Dialog para Editar Adicional (Administrador) */}
      <Dialog open={Boolean(editingExtra)} onOpenChange={(open) => {
        if (!open) {
          setEditingExtra(null);
          setFormError(null);
        }
      }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl">Editar Servicio Adicional</DialogTitle>
            <DialogDescription>
              Modifica los atributos del adicional. Se actualizará en la API.
            </DialogDescription>
          </DialogHeader>

          {editingExtra && (
            <form onSubmit={handleSubmitEdit(onSubmitEdit)} className="space-y-4 py-2" noValidate>
              <div>
                <label htmlFor="edit-extra-nombre" className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre del adicional: <span className="text-red-500">*</span>
                </label>
                <Input
                  id="edit-extra-nombre"
                  type="text"
                  placeholder="Ej. Plan Nutricional Personalizado"
                  {...registerEdit("nombre", {
                    required: "El nombre del adicional es obligatorio",
                    minLength: {
                      value: 3,
                      message: "Debe tener al menos 3 caracteres",
                    },
                    maxLength: {
                      value: 120,
                      message: "No puede exceder 120 caracteres",
                    },
                  })}
                />
                {errorsEdit.nombre && (
                  <p className="text-xs text-red-600 mt-1">{errorsEdit.nombre.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="edit-extra-precio" className="block text-sm font-medium text-gray-700 mb-1">
                  Precio adicional ($): <span className="text-red-500">*</span>
                </label>
                <Input
                  id="edit-extra-precio"
                  type="number"
                  step="0.01"
                  placeholder="Ej. 5000"
                  {...registerEdit("precio", {
                    required: "El precio es obligatorio",
                    min: {
                      value: 0,
                      message: "El precio no puede ser negativo",
                    },
                    max: {
                      value: 99999999.99,
                      message: "El precio no puede exceder 99,999,999.99",
                    },
                  })}
                />
                {errorsEdit.precio && (
                  <p className="text-xs text-red-600 mt-1">{errorsEdit.precio.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="edit-extra-descripcion" className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción: <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="edit-extra-descripcion"
                  rows={3}
                  placeholder="Detalla los beneficios y alcances del adicional..."
                  className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                  {...registerEdit("descripcion", {
                    required: "La descripción es obligatoria",
                    minLength: {
                      value: 10,
                      message: "Debe tener al menos 10 caracteres",
                    },
                    maxLength: {
                      value: 500,
                      message: "No puede exceder 500 caracteres",
                    },
                  })}
                />
                {errorsEdit.descripcion && (
                  <p className="text-xs text-red-600 mt-1">{errorsEdit.descripcion.message}</p>
                )}
              </div>

              {formError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}

              <DialogFooter className="pt-4 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={() => setEditingExtra(null)} disabled={isSubmitting}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Actualizando..." : "Actualizar Adicional"}
                </Button>
              </DialogFooter>
            </form>
          )}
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

            const isExtraActive = extra.activo !== false;
            const isTogglingThis = statusLoadingId === (extra.id || extra._id);

            return (
              <Card
                key={extra.id || extra._id || index}
                className={`flex flex-col justify-between hover:shadow-md transition-shadow ${
                  !isExtraActive ? "opacity-75 bg-gray-50 border-dashed" : ""
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">
                      {title}
                    </CardTitle>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isExtraActive ? (
                        <Badge variant="success" className="text-[10px]">
                          Activo
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="text-[10px]">
                          Inactivo
                        </Badge>
                      )}
                      <Badge variant="purple" className="flex items-center gap-1">
                        <PlusCircle className="w-3 h-3" />
                        Adicional
                      </Badge>
                    </div>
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
                          Precio adicional
                        </span>
                        <span className="font-bold text-indigo-600 text-base">
                          ${Number(price).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="pt-2 border-t border-gray-100 flex flex-col gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setSelectedExtra(extra)}
                  >
                    <Eye className="w-4 h-4 mr-1.5" />
                    Ver Detalle
                  </Button>

                  {isAdmin && (
                    <div className="flex w-full gap-2 pt-1 border-t border-gray-100">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="flex-1 text-xs"
                        onClick={() => handleOpenEdit(extra)}
                      >
                        <Pencil className="w-3.5 h-3.5 mr-1" />
                        Editar
                      </Button>
                      <Button
                        type="button"
                        variant={isExtraActive ? "outline" : "default"}
                        size="sm"
                        className={`flex-1 text-xs ${
                          isExtraActive
                            ? "text-red-600 border-red-200 hover:bg-red-50"
                            : "bg-green-600 hover:bg-green-700 text-white"
                        }`}
                        disabled={isTogglingThis}
                        onClick={(e) => handleToggleStatus(extra, e)}
                      >
                        {isExtraActive ? (
                          <>
                            <PowerOff className="w-3.5 h-3.5 mr-1" />
                            {isTogglingThis ? "Cambiando..." : "Desactivar"}
                          </>
                        ) : (
                          <>
                            <Power className="w-3.5 h-3.5 mr-1" />
                            {isTogglingThis ? "Cambiando..." : "Activar"}
                          </>
                        )}
                      </Button>
                    </div>
                  )}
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