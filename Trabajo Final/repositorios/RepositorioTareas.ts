
import {
    readFile,
    writeFile,
    mkdir,
    rename,
    unlink
} from "node:fs/promises";

import { dirname } from "node:path";
import { randomUUID } from "node:crypto";

import {
    Tarea,
    DatosTareaPersistida
} from "../modelos/Tarea.js";

export class RepositorioTareas {
    private readonly rutaArchivo: string;

    constructor(rutaArchivo: string) {
        this.rutaArchivo = rutaArchivo;
    }

    // Cargar tareas desde el archivo JSON

    async cargar(): Promise<Tarea[]> {
        try {
            const contenido = await readFile(
                this.rutaArchivo,
                "utf-8"
            );

            let datos: unknown;

            try {
                datos = JSON.parse(contenido);
            } catch {
                throw new Error(
                    "El archivo de tareas contiene un JSON inválido."
                );
            }

            if (!Array.isArray(datos)) {
                throw new Error(
                    "El archivo de tareas debe contener un arreglo JSON."
                );
            }

            return datos.map((dato: DatosTareaPersistida) => {
                if (
                    dato === null ||
                    typeof dato !== "object" ||
                    !Array.isArray(dato.relacionadasCon)
                ) {
                    throw new Error(
                        "Se encontró una tarea con datos inválidos."
                    );
                }

                return Tarea.desdeDatos(dato);
            });

        } catch (error) {
            if (
                error instanceof Error &&
                "code" in error &&
                error.code === "ENOENT"
            ) {
                return [];
            }

            throw error;
        }
    }

    // Guardar tareas en el archivo JSON

    async guardar(tareas: Tarea[]): Promise<void> {
        const carpeta = dirname(this.rutaArchivo);

        // Crear la carpeta si todavía no existe.
        await mkdir(carpeta, { recursive: true });

        const datos = tareas.map(
            tarea => tarea.aDatosPersistidos()
        );

        const contenido = JSON.stringify(datos, null, 4);

        // Crear un archivo temporal para proteger los datos anteriores.
        const archivoTemporal =
            `${this.rutaArchivo}.${randomUUID()}.tmp`;

        try {
            await writeFile(
                archivoTemporal,
                contenido,
                "utf-8"
            );

            // Reemplazar el archivo original cuando la escritura termina.
            await rename(
                archivoTemporal,
                this.rutaArchivo
            );

        } catch (error) {
            // Intentar eliminar el archivo temporal si ocurrió un error.
            await unlink(archivoTemporal).catch(() => {});

            throw error;
        }
    }
}
