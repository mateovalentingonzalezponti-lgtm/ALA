import { Tarea } from "../modelos/Tarea.js";

export function ordenarPorTitulo(tareas: Tarea[]): Tarea[] {
    return tareas.toSorted((a, b) =>
        a.obtenerTitulo().localeCompare(b.obtenerTitulo())
    );
}

export function ordenarPorVencimiento(tareas: Tarea[]): Tarea[] {
    return tareas.toSorted((a, b) => {
        const fechaA = a.obtenerVencimiento();
        const fechaB = b.obtenerVencimiento();

        if (fechaA === null && fechaB === null) return 0;
        if (fechaA === null) return 1;
        if (fechaB === null) return -1;

        return fechaA.getTime() - fechaB.getTime();
    });
}

export function ordenarPorCreacion(tareas: Tarea[]): Tarea[] {
    return tareas.toSorted((a, b) =>
        a.obtenerCreacion().getTime() - b.obtenerCreacion().getTime()
    );
}

export function ordenarPorDificultad(tareas: Tarea[]): Tarea[] {
    return tareas.toSorted((a, b) =>
        a.obtenerDificultad() - b.obtenerDificultad()
    );
}