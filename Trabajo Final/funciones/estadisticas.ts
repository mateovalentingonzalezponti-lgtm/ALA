import { Tarea, Estado, Dificultad } from "../modelos/Tarea.js";

/**
 * Resultado del análisis de las tareas registradas.
 * Incluye cantidades y porcentajes para cada estado y dificultad.
 */
export interface EstadisticasTareas {
    total: number;
    porEstado: Record<Estado, number>;
    porcentajePorEstado: Record<Estado, number>;
    porDificultad: Record<Dificultad, number>;
    porcentajePorDificultad: Record<Dificultad, number>;
}

/**
 * Calcula estadísticas sin modificar la colección recibida.
 * Los porcentajes se expresan de 0 a 100 y se redondean a dos decimales.
 */
export function calcularEstadisticas(
    tareas: Tarea[]
): EstadisticasTareas {
    const porEstado = tareas.reduce<Record<Estado, number>>(
        (contador, tarea) => {
            const estado = tarea.obtenerEstado();

            return {
                ...contador,
                [estado]: contador[estado] + 1
            };
        },
        { 1: 0, 2: 0, 3: 0, 4: 0 }
    );

    const porDificultad = tareas.reduce<Record<Dificultad, number>>(
        (contador, tarea) => {
            const dificultad = tarea.obtenerDificultad();

            return {
                ...contador,
                [dificultad]: contador[dificultad] + 1
            };
        },
        { 1: 0, 2: 0, 3: 0 }
    );

    const porcentaje = (cantidad: number): number =>
        tareas.length === 0
            ? 0
            : Number(((cantidad / tareas.length) * 100).toFixed(2));

    const porcentajePorEstado: Record<Estado, number> = {
        1: porcentaje(porEstado[1]),
        2: porcentaje(porEstado[2]),
        3: porcentaje(porEstado[3]),
        4: porcentaje(porEstado[4])
    };

    const porcentajePorDificultad: Record<Dificultad, number> = {
        1: porcentaje(porDificultad[1]),
        2: porcentaje(porDificultad[2]),
        3: porcentaje(porDificultad[3])
    };

    return {
        total: tareas.length,
        porEstado,
        porcentajePorEstado,
        porDificultad,
        porcentajePorDificultad
    };
}