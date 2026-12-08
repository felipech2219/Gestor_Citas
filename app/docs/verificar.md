# Checklist de Verificación Final
## Proyecto Gestión de Citas - Centro de Entrenamiento Personal

> Marcar cada punto cuando se encuentre completamente implementado y funcional.

---

# 1. Gestión de Usuarios

## Autenticación

- [ ] Inicio de sesión.
- [ ] Cierre de sesión.
- [ ] Manejo de token.
- [ ] Usuario autenticado obtenido desde la API.
- [ ] Consulta del perfil del usuario autenticado.

## Registro

- [ ] Registro de clientes.
- [ ] Validación de campos obligatorios.
- [ ] Validación de formatos.
- [ ] Validación de datos requeridos por la API.
- [ ] Solo permite crear usuarios con rol Cliente.
- [ ] Mensajes de éxito y error.

---

# 2. Roles

- [ ] Obtener roles desde la API.
- [ ] No existen pantallas CRUD para roles.
- [ ] Los permisos dependen del rol autenticado.
- [ ] El menú cambia según el rol.
- [ ] No se muestran opciones sin permiso.
- [ ] No se puede acceder mediante URL directa a opciones sin permiso.

---

# 3. Especialidades

- [ ] Obtener especialidades desde la API.
- [ ] Utilizar especialidades en empleados.
- [ ] No existe CRUD de especialidades.

---

# 4. Servicios

## Listado

- [ ] Listar servicios.
- [ ] Mostrar imagen.
- [ ] Mostrar estado.
- [ ] Mostrar información relevante.
- [ ] Ordenamiento.

## Detalle

- [ ] Ver detalle.
- [ ] Mostrar imagen.
- [ ] Mostrar estado.

## Crear

- [ ] Crear servicio.
- [ ] Carga de imagen.
- [ ] Vista previa de imagen.
- [ ] Validación de imagen.

## Editar

- [ ] Editar servicio.
- [ ] Reemplazar imagen.
- [ ] Vista previa nueva.

## Administración

- [ ] Activar servicio.
- [ ] Desactivar servicio.
- [ ] Bloquear desactivación cuando existan citas pendientes o confirmadas.

---

# 5. Adicionales

## Listado

- [ ] Listar adicionales.
- [ ] Ordenamiento.
- [ ] Indicadores visuales.

## Detalle

- [ ] Ver detalle.

## Crear

- [ ] Crear adicional.

## Editar

- [ ] Editar adicional.

## Administración

- [ ] Activar adicional.
- [ ] Desactivar adicional.

## Validaciones

- [ ] Impedir adicionales inactivos en citas.

---

# 6. Empleados (Entrenadores)

## Listado

- [ ] Listar empleados.
- [ ] Indicadores visuales.
- [ ] Ordenamiento.

## Detalle

- [ ] Ver detalle.
- [ ] Mostrar estado.
- [ ] Mostrar servicios asignados.
- [ ] Mostrar cantidad de citas asignadas.
- [ ] Mostrar restricciones asociadas.

## Crear

- [ ] Crear empleado.

## Editar

- [ ] Editar empleado.

## Administración

- [ ] Activar empleado.
- [ ] Desactivar empleado.

## Asignación de servicios

- [ ] Selección múltiple.
- [ ] Checkboxes.
- [ ] Dual List u otro mecanismo similar.

## Agenda

- [ ] Consultar agenda del empleado.
- [ ] Consultar restricciones del empleado.

---

# 7. Horarios

- [ ] Listar horarios.
- [ ] Ver detalle del horario.
- [ ] Obtener horarios desde la API.
- [ ] Utilizar horarios para disponibilidad.

---

# 8. Restricciones

## Listado

- [ ] Listar restricciones.

## Detalle

- [ ] Ver detalle.

## Información visible

- [ ] Fecha.
- [ ] Horario restringido.
- [ ] Motivo.
- [ ] Tipo de restricción.
- [ ] Estado si existe.

## Disponibilidad

- [ ] Consultar restricciones durante la creación de citas.
- [ ] Consultar restricciones durante la edición de citas.
- [ ] Bloquear horarios restringidos.

---

# 9. Estados de Cita

- [ ] Obtener estados desde la API.
- [ ] Utilizar estados en citas.
- [ ] Utilizar estados durante cambios de estado.
- [ ] No existe CRUD de estados.

---

# 10. Gestión de Citas

## Listado

- [ ] Listar citas.

## Detalle

- [ ] Ver detalle.

## Crear

- [ ] Crear cita.

## Editar

- [ ] Editar cita.

## Estado

- [ ] Cambiar estado.

## Cancelación

- [ ] Cancelar cita.

## Datos requeridos

- [ ] Cliente.
- [ ] Servicio principal.
- [ ] Adicionales.
- [ ] Empleado.
- [ ] Fecha.
- [ ] Hora inicio.

---

# 11. Gestión de Adicionales de la Cita

- [ ] Consultar adicionales activos.
- [ ] Seleccionar uno o varios adicionales.
- [ ] Impedir adicionales duplicados.
- [ ] Modificar adicionales antes de guardar.
- [ ] Ver detalle de adicionales seleccionados.
- [ ] Mostrar resumen de adicionales.

---

# 12. Cálculo Automático

## Costo Total

- [ ] Precio servicio principal.
- [ ] Suma de adicionales.
- [ ] Recalculo automático.

## Duración

- [ ] Duración tomada del servicio principal.
- [ ] Recalculo automático.

## Hora Final

- [ ] Cálculo automático hora final.

---

# 13. Disponibilidad

## Validaciones obligatorias

- [ ] Horario general del establecimiento.
- [ ] Estado del día.
- [ ] Restricciones generales.
- [ ] Restricciones del empleado.
- [ ] Servicios asignados al empleado.
- [ ] Citas existentes.
- [ ] Duración total.
- [ ] Hora final.
- [ ] Disponibilidad completa del intervalo.

---

# 14. Conflictos y Traslapes

- [ ] Detectar conflictos.
- [ ] Detectar traslapes parciales.
- [ ] Detectar traslapes completos.
- [ ] Impedir registro cuando existe conflicto.
- [ ] Impedir edición cuando existe conflicto.
- [ ] Ignorar citas canceladas para disponibilidad.
- [ ] Considerar citas pendientes.
- [ ] Considerar citas confirmadas.
- [ ] Considerar citas en proceso.

---

# 15. Agenda del Empleado

- [ ] Mostrar horario del establecimiento.
- [ ] Mostrar horarios disponibles.
- [ ] Mostrar horarios ocupados.
- [ ] Mostrar restricciones.
- [ ] Mostrar citas existentes.
- [ ] Mostrar hora final de cada cita.

---

# 16. Agenda Diaria del Establecimiento

## Administrador

- [ ] Seleccionar fecha.
- [ ] Consultar agenda diaria.

## Información mínima

- [ ] Horario general.
- [ ] Empleados activos.
- [ ] Cliente.
- [ ] Servicio principal.
- [ ] Estado de cita.
- [ ] Restricciones.

## Visualización

- [ ] Horarios disponibles.
- [ ] Horarios ocupados.
- [ ] Restricciones visibles.
- [ ] Datos ordenados por hora.

---

# 17. Matriz de Permisos

## Administrador

- [ ] Acceso permitido según matriz.

## Empleado

- [ ] Acceso permitido según matriz.

## Cliente

- [ ] Acceso permitido según matriz.

## Seguridad

- [ ] Menú filtrado.
- [ ] Rutas protegidas.
- [ ] Restricción por rol.
- [ ] Navegación directa bloqueada.

---

# 18. Navegación

- [ ] Layout principal.
- [ ] Navbar.
- [ ] Página Inicio.
- [ ] Página Login.
- [ ] Página Registro.
- [ ] Página Perfil.
- [ ] Página 404.
- [ ] React Router.

---

# 19. Componentes Reutilizables

- [ ] Botones.
- [ ] Formularios.
- [ ] Tablas.
- [ ] Tarjetas.
- [ ] Dialogs.
- [ ] Mensajes.
- [ ] Etiquetas de estado.

---

# 20. Formularios

- [ ] Errores visibles.
- [ ] Campos obligatorios visibles.
- [ ] Mensajes de éxito.
- [ ] Mensajes de error.
- [ ] Evitar doble envío.
- [ ] Componentes shadcn/ui.

---

# 21. Listados

- [ ] Ordenamiento.
- [ ] Estado visible.
- [ ] Botón detalle.
- [ ] Botón editar cuando corresponda.
- [ ] Miniaturas de imágenes donde corresponda.

---

# 22. Indicadores Visuales

- [ ] Pendiente → Amarillo.
- [ ] Confirmada → Azul.
- [ ] En Proceso → Diferenciado.
- [ ] Finalizada → Verde.
- [ ] Cancelada → Rojo.

---

# 23. API

- [ ] GET.
- [ ] POST.
- [ ] PUT.
- [ ] Manejo de errores.
- [ ] Loading.
- [ ] Estado vacío.

---

# 24. Datos Iniciales Requeridos

## Usuarios

- [ ] 1 Administrador.
- [ ] 3 Empleados.
- [ ] 2 Clientes.

## Servicios

- [ ] Mínimo 3 por empleado.
- [ ] Máximo 5 por empleado.

## Adicionales

- [ ] 8 adicionales.

## Especialidades

- [ ] 3 especialidades.

## Restricciones

- [ ] 2 generales.
- [ ] 3 de empleado.
- [ ] 2 parciales.
- [ ] 1 día completo.

## Citas

- [ ] 4 pendientes.
- [ ] 4 confirmadas.
- [ ] 3 finalizadas.
- [ ] 2 canceladas.

---

# Resultado Final

## Pendientes Críticos

- [ ]

## Pendientes Importantes

- [ ]

## Pendientes Menores

- [ ]

## Proyecto listo para defensa

- [ ] Sí
- [ ] No