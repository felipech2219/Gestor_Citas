import { prisma } from "../config/prisma";

export const especialidadService = {
    async listar() {
        let especialidades = await prisma.especialidad.findMany({
            orderBy: { nombre: "asc" },
            include: {
                servicios: true,
                empleados: {
                    include: { usuario: true },
                },
            },
        });

        // Asegura una opción inicial para los formularios en instalaciones
        // donde todavía no se ha ejecutado el seed de la base de datos.
        if (especialidades.length === 0) {
            await prisma.especialidad.upsert({
                where: { nombre: "General" },
                update: { activo: true },
                create: {
                    nombre: "General",
                    descripcion: "Especialidad base para servicios y empleados generales.",
                    activo: true,
                },
            });

            especialidades = await prisma.especialidad.findMany({
                orderBy: { nombre: "asc" },
                include: {
                    servicios: true,
                    empleados: {
                        include: { usuario: true },
                    },
                },
            });
        }

        return especialidades;
    },

    async obtenerPorId(id: number) {
        return await prisma.especialidad.findUnique({
            where: { id },
            include: {
                servicios: true,
                empleados: {
                    include: { usuario: true },
                },
            },
        });
    },
};
