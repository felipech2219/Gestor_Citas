# Gestor de Citas
Aplicación web para la gestión de citas, entrenadores, servicios y horarios de un centro de entrenamiento personal.

# Autor
Diego Felipe Chavarría Quesada  
2026

# Estado
En proceso

# Requisitos Previos

- **Node.js** (versión 18 o superior) y **npm** instalados.  
  *Validar en consola:*
  ```bash
  node -v
  npm -v
  ```
- **XAMPP** instalado con los servicios de **Apache** y **MySQL**.


# Guía Paso a Paso para Ejecutar el Proyecto

El proyecto se compone de dos partes: el **Backend (API en Node/Express/Prisma)** y el **Frontend (App en React + Vite)**, interactuando con la base de datos MySQL en XAMPP.

```text
Gestor_Citas/
├── api/   <-- Backend REST (Node.js, Express, Prisma, MySQL)
└── app/   <-- Frontend SPA (React, Vite, Tailwind CSS, shadcn/ui)
```

## 1. Iniciar los Servicios en XAMPP

1. Abre el **XAMPP Control Panel**.
2. Inicia el módulo **MySQL** dando clic en **Start** (debe quedar en verde en el puerto `3306`).
3. Inicia el módulo **Apache** dando clic en **Start** (debe quedar en verde).


## 2. Configurar la Base de Datos en phpMyAdmin

1. Ingresa a administrar en MySql(Xampp):
2. En el menú lateral izquierdo, haz clic en **Nueva**.
3. Escribe el nombre de la base de datos: `citas`.
4. Haz clic en **Crear**.

## 3. Configuración y Arranque del Backend (API)
Abre una terminal en la raíz del proyecto y sigue estos pasos:

### 3.1. Ingresar a la carpeta de la API e instalar dependencias
```bash
cd api
npm install
```
### 3.2. Inicializar la base de datos y arrancar el servidor
Ejecuta el script de inicialización:
```bash
npm run init
```
*Este comando corre automáticamente las migraciones de Prisma para crear las tablas, genera el cliente, inserta los datos iniciales (seed) y levanta el servidor con nodemon.*

* **Servidor API:** [http://localhost:3000](http://localhost:3000)
* **Documentación interactiva (Swagger):** [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

> **Credenciales del Administrador por Defecto:**
> - **Correo:** `admin@citas.com`
> - **Contraseña:** `Admin12345`
---

## 4. Configuración y Arranque del Frontend (React + Vite)

Abre una **segunda terminal** (manteniendo la API corriendo en la primera):

### 4.1 Ingresar a la carpeta del Frontend e instalar dependencias
```bash
cd app
npm install
```

### 4.2 Iniciar el servidor de desarrollo
```bash
npm run dev
```

* **Aplicación Frontend:** [http://localhost:5173](http://localhost:5173)

---

### 4.3 Arranque tradicional 

- Inicializar Apache y MySQL en XAMPP

```bash
cd api 
npm run server
```

```bash
cd app
npm run dev
```

# Contexto del Proyecto
Este proyecto consiste en desarrollar una aplicación web para la gestión de citas de un Entrenamiento Personal.

El sistema permitirá administrar servicios de entrenamiento, servicios adicionales, entrenadores, horarios, restricciones y citas. Los clientes podrán registrarse, iniciar sesión, consultar información de su perfil y reservar sesiones según la disponibilidad de los entrenadores.

La aplicación usa una API REST como fuente principal de datos. El frontend consume los diferentes endpoints para consultar, crear, actualizar y eliminar información según los requerimientos de cada módulo.

La funcionalidad principal del sistema es la gestión de citas, permitiendo relacionar clientes, entrenadores, servicios y horarios disponibles para coordinar las sesiones de entrenamiento ofrecidas por el centro.

El sistema validará automáticamente la disponibilidad de cada entrenador considerando sus horarios, restricciones, servicios asignados y citas existentes, evitando conflictos y traslapes en la agenda.

# Objetivo Principal
Permitir que los clientes agenden sesiones de entrenamiento con entrenadores especializados, calculando automáticamente el costo y duración total de la cita según el servicio principal y los servicios adicionales seleccionados, garantizando siempre la disponibilidad real del entrenador y la correcta gestión de la agenda.

# Servicios Principales
- Entrenamiento Personalizado
- Entrenamiento de Fuerza
- Pérdida de Peso
- Entrenamiento Funcional
- Rehabilitación Física

# Servicios Adicionales
- Evaluación Física Inicial
- Seguimiento de Progreso
- Sesión de Estiramiento Guiado
- Plan nutricional básico

