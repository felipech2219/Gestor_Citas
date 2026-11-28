==================================================
ROLES Y PERMISOS DEL SISTEMA
Centro de Entrenamiento Personal
==================================================

DESCRIPCIÓN

El sistema contará con tres tipos principales de usuario:

- Cliente
- Entrenador
- Administrador

Después del inicio de sesión, el sistema deberá identificar
el rol del usuario y habilitar únicamente las funcionalidades
permitidas para dicho usuario.

==================================================
PÁGINA PRINCIPAL PÚBLICA
==================================================

La página principal será visible para cualquier visitante
antes de iniciar sesión o registrarse.

OBJETIVO

Presentar el Centro de Entrenamiento Personal y explicar
cómo funciona el sistema de reservas.

SECCIONES

1. Bienvenida

Título:
Centro de Entrenamiento Personal

Descripción:
Gestiona tus citas de entrenamiento de forma rápida y sencilla.
Reserva sesiones con entrenadores especializados según tus
objetivos y disponibilidad.

Botones:
- Iniciar Sesión
- Registrarse

--------------------------------------------------

2. Servicios Principales

- Entrenamiento Personalizado
- Entrenamiento de Fuerza
- Pérdida de Peso
- Entrenamiento Funcional
- Rehabilitación Física

--------------------------------------------------


5. Entrenadores Destacados

Mostrar algunos entrenadores registrados en el sistema.

Información sugerida:

- Nombre
- Especialidad
- Servicios asignados

--------------------------------------------------

6. Beneficios

- Entrenadores especializados.
- Gestión de citas en línea.
- Seguimiento personalizado.
- Horarios flexibles.
- Servicios complementarios.
- Sistema centralizado de reservas.

--------------------------------------------------

7. Llamado a la Acción

¿Listo para iniciar tu proceso de entrenamiento?

Botones:

- Crear Cuenta
- Iniciar Sesión

==================================================
CLIENTE
==================================================

MENÚ

- Inicio
- Servicios
- Adicionales
- Entrenadores
- Mis Citas
- Perfil

PERMISOS

Puede:

- Registrarse.
- Iniciar sesión.
- Consultar servicios.
- Consultar servicios adicionales.
- Consultar entrenadores.
- Consultar detalles de servicios.
- Consultar detalles de entrenadores.
- Crear citas.
- Consultar sus propias citas.
- Editar su perfil.

No puede:

- Crear servicios.
- Editar servicios.
- Crear adicionales.
- Editar adicionales.
- Crear entrenadores.
- Editar entrenadores.
- Gestionar horarios.
- Gestionar restricciones.
- Administrar usuarios.
- Ver agendas de otros entrenadores.

==================================================
ENTRENADOR
==================================================

MENÚ

- Inicio
- Servicios
- Adicionales
- Entrenadores
- Mis Citas
- Mi Agenda
- Perfil

PERMISOS

Puede:

- Iniciar sesión.
- Consultar servicios.
- Consultar servicios adicionales.
- Consultar entrenadores.
- Consultar citas asignadas.
- Consultar horarios asignados.
- Consultar restricciones asignadas.
- Consultar su agenda.
- Editar su perfil.

No puede:

- Crear servicios.
- Editar servicios.
- Crear adicionales.
- Editar adicionales.
- Crear entrenadores.
- Editar entrenadores.
- Administrar horarios globales.
- Administrar restricciones globales.
- Administrar usuarios.
- Ver agendas de otros entrenadores.

==================================================
ADMINISTRADOR
==================================================

MENÚ

- Inicio
- Servicios
- Adicionales
- Entrenadores
- Horarios
- Restricciones
- Citas
- Agenda General
- Perfil

PERMISOS

Puede:

- Crear servicios.
- Editar servicios.
- Consultar servicios.
- Crear adicionales.
- Editar adicionales.
- Consultar adicionales.
- Crear entrenadores.
- Editar entrenadores.
- Consultar entrenadores.
- Gestionar horarios.
- Gestionar restricciones.
- Gestionar citas.
- Consultar agenda general.
- Consultar información completa del sistema.

==================================================
REGLAS GENERALES
==================================================

- La página principal es pública.
- El menú debe cambiar según el rol autenticado.
- Las funcionalidades visibles dependen del rol recibido desde la API.
- Un usuario no debe visualizar opciones para las cuales no tiene permisos.
- Las rutas protegidas y validaciones de permisos se implementarán durante las etapas finales del proyecto.
- Las reglas de disponibilidad, restricciones y conflictos de citas se aplicarán dentro del flujo de gestión de citas.