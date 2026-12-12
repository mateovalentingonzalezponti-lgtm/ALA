

import { Tarea } from "../modelos/Tarea.js";
import { GestorTareas } from "../servicios/GestorTareas.js";
import { RepositorioTareas } from "../repositorios/RepositorioTareas.js";
import { rm } from "node:fs/promises";

const RUTA_PRUEBA = "./datos/tareas-relaciones-prueba.json";

let pruebasAprobadas = 0;
let pruebasTotales = 0;

function comprobar(condicion: boolean, mensaje: string): void {
    pruebasTotales++;

    if (!condicion) {
        throw new Error(`ERROR: ${mensaje}`);
    }

    pruebasAprobadas++;
    console.log(`✓ ${mensaje}`);
}

async function ejecutarPruebas(): Promise<void> {
    console.log("\n--- PRUEBAS DE RELACIONES ENTRE TAREAS ---\n");

    // Usamos un archivo independiente para no modificar los datos reales.
    await rm(RUTA_PRUEBA, { force: true });

    const repositorio = new RepositorioTareas(RUTA_PRUEBA);
    const gestor = new GestorTareas(repositorio);

    try {
        await gestor.inicializar();

        // Crear tareas de prueba.
        const tarea1 = new Tarea(
            "Estudiar TypeScript",
            "Repasar clases y objetos"
        );

        const tarea2 = new Tarea(
            "Practicar programación funcional",
            "Resolver ejercicios con map y filter"
        );

        const tarea3 = new Tarea(
            "Preparar examen",
            "Repasar todos los contenidos"
        );

        await gestor.agregarTarea(tarea1);
        await gestor.agregarTarea(tarea2);
        await gestor.agregarTarea(tarea3);

        const id1 = tarea1.obtenerId();
        const id2 = tarea2.obtenerId();
        const id3 = tarea3.obtenerId();

        // 1. Relacionar dos tareas existentes.
        const resultadoRelacion = await gestor.relacionarTareas(id1, id2);

        comprobar(
            resultadoRelacion,
            "Se pueden relacionar dos tareas existentes."
        );

        // 2. Comprobar que la relación sea mutua.
        const relacionadas1 = gestor.obtenerTareasRelacionadas(id1);
        const relacionadas2 = gestor.obtenerTareasRelacionadas(id2);

        comprobar(
            relacionadas1.some(t => t.obtenerId() === id2) &&
            relacionadas2.some(t => t.obtenerId() === id1),
            "La relación se guarda en ambas tareas."
        );

        // 3. Evitar relacionar una tarea consigo misma.
        const relacionConsigoMisma = await gestor.relacionarTareas(id1, id1);

        comprobar(
            !relacionConsigoMisma,
            "No se permite relacionar una tarea consigo misma."
        );

        // 4. No permitir relaciones con tareas inexistentes.
        const relacionInexistente = await gestor.relacionarTareas(
            id1,
            "id-inexistente"
        );

        comprobar(
            !relacionInexistente,
            "No se pueden relacionar tareas inexistentes."
        );

        // 5. Evitar relaciones duplicadas.
        const relacionDuplicada = await gestor.relacionarTareas(id1, id2);

        comprobar(
            relacionDuplicada &&
            gestor.obtenerTareasRelacionadas(id1).filter(
                t => t.obtenerId() === id2
            ).length === 1,
            "No se generan relaciones duplicadas."
        );

        // 6. Relacionar una tarea con una tercera tarea.
        const segundaRelacion = await gestor.relacionarTareas(id1, id3);

        comprobar(
            segundaRelacion &&
            gestor.obtenerTareasRelacionadas(id1).length === 2,
            "Una tarea puede tener varias tareas relacionadas."
        );

        // 7. Desrelacionar dos tareas.
        const resultadoDesrelacion = await gestor.desrelacionarTareas(
            id1,
            id2
        );

        comprobar(
            resultadoDesrelacion,
            "Se pueden desrelacionar dos tareas."
        );

        // 8. Comprobar que se eliminó la relación en ambos sentidos.
        const despuesDesrelacion1 = gestor.obtenerTareasRelacionadas(id1);
        const despuesDesrelacion2 = gestor.obtenerTareasRelacionadas(id2);

        comprobar(
            !despuesDesrelacion1.some(t => t.obtenerId() === id2) &&
            !despuesDesrelacion2.some(t => t.obtenerId() === id1),
            "Al desrelacionar, se elimina la relación de ambas tareas."
        );

        // 9. No permitir desrelacionar una relación inexistente.
        const desrelacionInexistente = await gestor.desrelacionarTareas(
            id1,
            id2
        );

        comprobar(
            !desrelacionInexistente,
            "No se puede eliminar una relación que no existe."
        );

        // 10. Comprobar que las relaciones se mantienen al recargar.
        const gestorRecargado = new GestorTareas(repositorio);
        await gestorRecargado.inicializar();

        comprobar(
            gestorRecargado
                .obtenerTareasRelacionadas(id1)
                .some(t => t.obtenerId() === id3) &&
            gestorRecargado
                .obtenerTareasRelacionadas(id3)
                .some(t => t.obtenerId() === id1),
            "Las relaciones se conservan después de cargar los datos."
        );

        // 11. Eliminar una tarea relacionada.
        const eliminacion = await gestorRecargado.eliminarTarea(id3);

        comprobar(
            eliminacion,
            "Se puede eliminar una tarea que tiene relaciones."
        );

        comprobar(
            gestorRecargado.obtenerTareasRelacionadas(id1).length === 0,
            "Al eliminar una tarea, se quitan sus relaciones de las demás."
        );

    } finally {
        // Eliminar el archivo de prueba al finalizar.
        await rm(RUTA_PRUEBA, { force: true });
    }

    console.log("\n--- RESULTADO ---");
    console.log(`Pruebas aprobadas: ${pruebasAprobadas}/${pruebasTotales}`);

    if (pruebasAprobadas === pruebasTotales) {
        console.log("¡Todas las pruebas finalizaron correctamente!");
    } else {
        throw new Error("Algunas pruebas no fueron superadas.");
    }
}

ejecutarPruebas().catch(error => {
    console.error("\nError durante las pruebas:", error);
    process.exitCode = 1;
});
