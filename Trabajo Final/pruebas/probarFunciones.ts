
import { Tarea } from "../modelos/Tarea.js";

import {
    ordenarPorTitulo,
    ordenarPorVencimiento,
    ordenarPorCreacion,
    ordenarPorDificultad
} from "../funciones/ordenamientos.js";

import { calcularEstadisticas } from "../funciones/estadisticas.js";

function comprobar(condicion: boolean, mensaje: string): void {
    if (!condicion) {
        throw new Error(mensaje);
    }
}

async function probarFunciones(): Promise<void> {
    console.log("Iniciando pruebas de ordenamientos y estadísticas...\n");

    const tareaZeta = new Tarea(
        "Zeta",
        "Tarea difícil",
        3,
        1,
        new Date("2026-12-22T12:00:00.000Z")
    );

    await new Promise(resolve => setTimeout(resolve, 10));

    const tareaAlfa = new Tarea(
        "Alfa",
        "Tarea fácil",
        1,
        2,
        new Date("2026-12-20T12:00:00.000Z")
    );

    await new Promise(resolve => setTimeout(resolve, 10));

    const tareaBeta = new Tarea(
        "Beta",
        "Tarea media",
        2,
        3,
        null
    );

    tareaAlfa.cambiarEstado(1);
    tareaBeta.cambiarEstado(2);
    tareaZeta.cambiarEstado(3);

    const tareas = [tareaZeta, tareaAlfa, tareaBeta];

    // Prueba 1: ordenar por título.
    const porTitulo = ordenarPorTitulo(tareas);

    comprobar(
        porTitulo[0]?.obtenerTitulo() === "Alfa" &&
        porTitulo[1]?.obtenerTitulo() === "Beta" &&
        porTitulo[2]?.obtenerTitulo() === "Zeta",
        "El ordenamiento por título es incorrecto."
    );

    console.log("Prueba 1 superada: ordenar por título.");

    // Prueba 2: ordenar por vencimiento.
    const porVencimiento = ordenarPorVencimiento(tareas);

    comprobar(
        porVencimiento[0] === tareaAlfa &&
        porVencimiento[1] === tareaZeta &&
        porVencimiento[2] === tareaBeta,
        "El ordenamiento por vencimiento es incorrecto."
    );

    console.log("Prueba 2 superada: ordenar por vencimiento.");

    // Prueba 3: ordenar por fecha de creación.
    const porCreacion = ordenarPorCreacion(tareas);

    comprobar(
        porCreacion[0] === tareaZeta &&
        porCreacion[1] === tareaAlfa &&
        porCreacion[2] === tareaBeta,
        "El ordenamiento por creación es incorrecto."
    );

    console.log("Prueba 3 superada: ordenar por fecha de creación.");

    // Prueba 4: ordenar por dificultad.
    const porDificultad = ordenarPorDificultad(tareas);

    comprobar(
        porDificultad[0] === tareaAlfa &&
        porDificultad[1] === tareaBeta &&
        porDificultad[2] === tareaZeta,
        "El ordenamiento por dificultad es incorrecto."
    );

    console.log("Prueba 4 superada: ordenar por dificultad.");

    // Prueba 5: comprobar que no se modifica el arreglo original.
    comprobar(
        tareas[0] === tareaZeta &&
        tareas[1] === tareaAlfa &&
        tareas[2] === tareaBeta,
        "Un ordenamiento modificó el arreglo original."
    );

    console.log("Prueba 5 superada: conservar el arreglo original.");

    // Prueba 6: calcular estadísticas generales.
    const estadisticas = calcularEstadisticas(tareas);

    comprobar(
        estadisticas.total === 3,
        "El total de tareas es incorrecto."
    );

    console.log("Prueba 6 superada: calcular el total de tareas.");

    // Prueba 7: estadísticas por estado.
    comprobar(
        estadisticas.porEstado[1] === 1 &&
        estadisticas.porEstado[2] === 1 &&
        estadisticas.porEstado[3] === 1 &&
        estadisticas.porEstado[4] === 0,
        "Las estadísticas por estado son incorrectas."
    );

    console.log("Prueba 7 superada: estadísticas por estado.");

    // Prueba 8: estadísticas por dificultad.
    comprobar(
        estadisticas.porDificultad[1] === 1 &&
        estadisticas.porDificultad[2] === 1 &&
        estadisticas.porDificultad[3] === 1,
        "Las estadísticas por dificultad son incorrectas."
    );

    console.log("Prueba 8 superada: estadísticas por dificultad.");

    // Prueba 9: porcentajes por estado y dificultad.
    comprobar(
        estadisticas.porcentajePorEstado[1] === 33.33 &&
        estadisticas.porcentajePorEstado[2] === 33.33 &&
        estadisticas.porcentajePorEstado[3] === 33.33 &&
        estadisticas.porcentajePorEstado[4] === 0,
        "Los porcentajes por estado son incorrectos."
    );

    comprobar(
        estadisticas.porcentajePorDificultad[1] === 33.33 &&
        estadisticas.porcentajePorDificultad[2] === 33.33 &&
        estadisticas.porcentajePorDificultad[3] === 33.33,
        "Los porcentajes por dificultad son incorrectos."
    );

    console.log("Prueba 9 superada: porcentajes por estado y dificultad.");

    console.log("\n¡Todas las pruebas de funciones finalizaron correctamente!");
}

probarFunciones().catch(error => {
    console.error("Error durante las pruebas:", error);
    process.exitCode = 1;
});