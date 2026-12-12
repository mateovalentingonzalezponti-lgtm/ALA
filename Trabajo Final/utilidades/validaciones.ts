

import { Tarea } from "../modelos/Tarea.js";

export function validarTarea(tarea: Tarea): void {
    // Validar título
    const titulo = tarea.obtenerTitulo();

    if (typeof titulo !== "string" || titulo.trim().length === 0) {
        throw new Error("El título es obligatorio.");
    }

    if (titulo.length > 100) {
        throw new Error("El título no puede superar los 100 caracteres.");
    }

    // Validar descripción
    const descripcion = tarea.obtenerDescripcion();

    if (typeof descripcion !== "string") {
        throw new Error("La descripción debe ser un texto.");
    }

    if (descripcion.length > 500) {
        throw new Error("La descripción no puede superar los 500 caracteres.");
    }

    // Validar estado
    if (![1, 2, 3, 4].includes(tarea.obtenerEstado())) {
        throw new Error("El estado de la tarea no es válido.");
    }

    // Validar dificultad
    if (![1, 2, 3].includes(tarea.obtenerDificultad())) {
        throw new Error("La dificultad de la tarea no es válida.");
    }

    // Validar prioridad
    if (![1, 2, 3].includes(tarea.obtenerPrioridad())) {
        throw new Error("La prioridad de la tarea no es válida.");
    }

    // Validar fechas
    const creacion = tarea.obtenerCreacion();
    const ultimaEdicion = tarea.obtenerUltimaEdicion();
    const vencimiento = tarea.obtenerVencimiento();

    if (Number.isNaN(creacion.getTime())) {
        throw new Error("La fecha de creación no es válida.");
    }

    if (Number.isNaN(ultimaEdicion.getTime())) {
        throw new Error("La fecha de última edición no es válida.");
    }

    if (
        vencimiento !== null &&
        Number.isNaN(vencimiento.getTime())
    ) {
        throw new Error("La fecha de vencimiento no es válida.");
    }

    // Validar relaciones
    const relacionadas = tarea.obtenerRelacionadas();

    if (
        !Array.isArray(relacionadas) ||
        !relacionadas.every(id => typeof id === "string")
    ) {
        throw new Error("Las relaciones de la tarea no son válidas.");
    }
}
