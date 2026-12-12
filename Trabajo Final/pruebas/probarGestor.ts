
import { strict as assert } from "node:assert";
import { Tarea } from "../modelos/Tarea.js";
import { RepositorioTareas } from "../repositorios/RepositorioTareas.js";
import { GestorTareas } from "../servicios/GestorTareas.js";

async function probarGestor(): Promise<void> {
    // Inicialización
    const repositorio = new RepositorioTareas("./datos/tareas.json");
    const gestor = new GestorTareas(repositorio);

    await gestor.inicializar();

    console.log("Iniciando pruebas del GestorTareas...\n");

    // 1. Agregar una tarea
    const tareaOriginal = new Tarea("Estudiar TypeScript");

    const agregada = await gestor.agregarTarea(tareaOriginal);

    assert.equal(agregada, true);
    assert.equal(
        gestor.obtenerTareaPorId(tareaOriginal.obtenerId())?.obtenerTitulo(),
        "Estudiar TypeScript"
    );

    console.log("Prueba 1 superada: agregar tarea.");

    // 2. Impedir IDs duplicados
    const duplicada = await gestor.agregarTarea(tareaOriginal);

    assert.equal(duplicada, false);

    console.log("Prueba 2 superada: impedir tareas duplicadas.");

    // 3. Proteger la referencia original
    tareaOriginal.actualizarTitulo("Título modificado desde afuera");

    const tareaGuardada = gestor.obtenerTareaPorId(
        tareaOriginal.obtenerId()
    );

    assert.equal(
        tareaGuardada?.obtenerTitulo(),
        "Estudiar TypeScript",
        "ERROR: se pudo modificar la tarea interna desde afuera."
    );

    console.log("Prueba 3 superada: proteger referencia original.");

    // 4. Proteger las copias devueltas por las consultas
    const copia = gestor.obtenerTareaPorId(tareaOriginal.obtenerId());

    copia?.actualizarTitulo("Otro título modificado");

    const tareaConsultada = gestor.obtenerTareaPorId(
        tareaOriginal.obtenerId()
    );

    assert.equal(
        tareaConsultada?.obtenerTitulo(),
        "Estudiar TypeScript"
    );

    console.log("Prueba 4 superada: proteger copias de consulta.");

    // 5. Editar una tarea mediante el gestor
    const editada = await gestor.editarTarea(
        tareaOriginal.obtenerId(),
        tarea => tarea.actualizarTitulo("Estudiar JavaScript")
    );

    assert.equal(editada, true);
    assert.equal(
        gestor.obtenerTareaPorId(tareaOriginal.obtenerId())?.obtenerTitulo(),
        "Estudiar JavaScript"
    );

    console.log("Prueba 5 superada: editar tarea.");

    // 6. Buscar una tarea inexistente
    const inexistente = gestor.obtenerTareaPorId("id-inexistente");

    assert.equal(inexistente, undefined);

    console.log("Prueba 6 superada: consultar tarea inexistente.");

    // 7. Eliminar una tarea
    const eliminada = await gestor.eliminarTarea(tareaOriginal.obtenerId());

    assert.equal(eliminada, true);
    assert.equal(
        gestor.obtenerTareaPorId(tareaOriginal.obtenerId()),
        undefined
    );

    console.log("Prueba 7 superada: eliminar tarea.");

    // 8. Intentar eliminar una tarea inexistente
    const eliminarInexistente = await gestor.eliminarTarea("id-inexistente");

    assert.equal(eliminarInexistente, false);

    console.log("Prueba 8 superada: impedir eliminación inexistente.");

    // 9. Comprobar persistencia
    const tareasPersistidas = await repositorio.cargar();

    assert.equal(
        tareasPersistidas.some(
            tarea => tarea.obtenerId() === tareaOriginal.obtenerId()
        ),
        false
    );

    console.log("Prueba 9 superada: persistencia de eliminación.");

    console.log("\n¡Todas las pruebas finalizaron correctamente!");
}

probarGestor().catch(error => {
    console.error("Error durante las pruebas:", error);
    process.exitCode = 1;
});
