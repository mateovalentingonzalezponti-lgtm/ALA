
import { strict as assert } from "node:assert";
import { unlink } from "node:fs/promises";

import { Tarea } from "../modelos/Tarea.js";
import { RepositorioTareas } from "../repositorios/RepositorioTareas.js";
import { GestorTareas } from "../servicios/GestorTareas.js";

async function probarValidacionesYBusqueda(): Promise<void> {
    const rutaPrueba = "./datos/pruebas-gestor.json";

    // Evitar utilizar o acumular datos de las pruebas anteriores.
    try {
        await unlink(rutaPrueba);
    } catch {
        // El archivo puede no existir todavía.
    }

    const repositorio = new RepositorioTareas(rutaPrueba);
    const gestor = new GestorTareas(repositorio);

    try {
        await gestor.inicializar();

        console.log("Iniciando pruebas de validaciones y búsqueda...\n");

        // 1. Agregar una tarea válida.
        const tarea1 = new Tarea("Preparar examen");
        assert.equal(await gestor.agregarTarea(tarea1), true);

        console.log("Prueba 1 superada: agregar tarea válida.");

        // 2. Rechazar título vacío.
        await assert.rejects(
            () => gestor.agregarTarea(new Tarea("   ")),
            /El título es obligatorio/
        );

        console.log("Prueba 2 superada: rechazar título vacío.");

        // 3. Rechazar título de más de 100 caracteres.
        await assert.rejects(
            () => gestor.agregarTarea(new Tarea("A".repeat(101))),
            /100 caracteres/
        );

        console.log("Prueba 3 superada: límite de título.");

        // 4. Rechazar descripción de más de 500 caracteres.
        await assert.rejects(
            () => gestor.agregarTarea(
                new Tarea("Tarea válida", "A".repeat(501))
            ),
            /500 caracteres/
        );

        console.log("Prueba 4 superada: límite de descripción.");

        // 5. Agregar tareas para probar la búsqueda.
        await gestor.agregarTarea(new Tarea("Comprar café"));
        await gestor.agregarTarea(new Tarea("Leer TypeScript"));

        // 6. Buscar sin distinguir mayúsculas.
        const resultadoMayusculas =
            gestor.buscarTareasPorTitulo("EXAMEN");

        assert.equal(resultadoMayusculas.length, 1);
        assert.equal(
            resultadoMayusculas[0].obtenerTitulo(),
            "Preparar examen"
        );

        console.log("Prueba 5 superada: búsqueda sin distinguir mayúsculas.");

        // 7. Buscar sin distinguir acentos.
        const resultadoAcentos =
            gestor.buscarTareasPorTitulo("cafe");

        assert.equal(resultadoAcentos.length, 1);
        assert.equal(
            resultadoAcentos[0].obtenerTitulo(),
            "Comprar café"
        );

        console.log("Prueba 6 superada: búsqueda sin distinguir acentos.");

        // 8. Buscar una coincidencia parcial.
        const resultadoParcial =
            gestor.buscarTareasPorTitulo("Type");

        assert.equal(resultadoParcial.length, 1);

        console.log("Prueba 7 superada: búsqueda parcial.");

        // 9. Buscar un texto sin coincidencias.
        const sinResultados =
            gestor.buscarTareasPorTitulo("Matemática");

        assert.equal(sinResultados.length, 0);

        console.log("Prueba 8 superada: búsqueda sin resultados.");

        // 10. Buscar con texto vacío.
        const busquedaVacia =
            gestor.buscarTareasPorTitulo("   ");

        assert.equal(busquedaVacia.length, 0);

        console.log("Prueba 9 superada: búsqueda vacía.");

        // 11. Intentar editar con un título inválido.
        await assert.rejects(
            () => gestor.editarTarea(
                tarea1.obtenerId(),
                tarea => tarea.actualizarTitulo("   ")
            ),
            /El título es obligatorio/
        );

        // Comprobar que la tarea original no se modificó.
        const tareaDespuesDelError =
            gestor.obtenerTareaPorId(tarea1.obtenerId());

        assert.equal(
            tareaDespuesDelError?.obtenerTitulo(),
            "Preparar examen"
        );

        console.log("Prueba 10 superada: edición inválida sin modificar datos.");

        // 12. Comprobar que los datos válidos se guardaron.
        const tareasPersistidas = await repositorio.cargar();

        assert.equal(tareasPersistidas.length, 3);

        console.log("Prueba 11 superada: persistencia de datos válidos.");

        console.log("\n¡Todas las pruebas finalizaron correctamente!");

    } finally {
        // Eliminar el archivo temporal, incluso si una prueba falla.
        await unlink(rutaPrueba).catch(() => undefined);
    }
}

probarValidacionesYBusqueda().catch(error => {
    console.error("Error durante las pruebas:", error);
    process.exitCode = 1;
});
