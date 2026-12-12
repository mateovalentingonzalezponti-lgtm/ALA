
import { mkdir, rm, writeFile, readdir } from "node:fs/promises";
import { Tarea } from "../modelos/Tarea.js";
import { RepositorioTareas } from "../repositorios/RepositorioTareas.js";

const carpetaPrueba = "./datos/pruebas-repositorio";
const rutaPrueba = `${carpetaPrueba}/subcarpeta/tareas.json`;
const rutaJsonCorrupto = `${carpetaPrueba}/corrupto.json`;
const rutaJsonIncorrecto = `${carpetaPrueba}/incorrecto.json`;

async function probarRepositorio(): Promise<void> {
    console.log("Iniciando pruebas del RepositorioTareas...\n");

    try {
        // Prueba 1: un archivo inexistente devuelve un arreglo vacío.
        const repositorio = new RepositorioTareas(rutaPrueba);
        const tareasIniciales = await repositorio.cargar();

        if (tareasIniciales.length !== 0) {
            throw new Error("Un archivo inexistente debería devolver un arreglo vacío.");
        }

        console.log("Prueba 1 superada: cargar archivo inexistente.");

        // Prueba 2: guardamos una tarea.
        const tareaOriginal = new Tarea(
            "Estudiar programación",
            "Comprobar que funciona la persistencia",
            2,
            1,
            new Date("2026-12-20T12:00:00.000Z")
        );

        await repositorio.guardar([tareaOriginal]);

        console.log("Prueba 2 superada: guardar una tarea.");

        // Prueba 3: comprobamos que se creó la carpeta automáticamente.
        const tareasEnCarpeta = await readdir(`${carpetaPrueba}/subcarpeta`);

        if (!tareasEnCarpeta.includes("tareas.json")) {
            throw new Error("No se creó correctamente el archivo JSON.");
        }

        console.log("Prueba 3 superada: creación automática de carpetas.");

        // Prueba 4: recuperamos la tarea y comprobamos sus datos.
        const tareasRecuperadas = await repositorio.cargar();
        const tareaRecuperada = tareasRecuperadas[0];

        if (!tareaRecuperada) {
            throw new Error("No se recuperó ninguna tarea.");
        }

        if (tareasRecuperadas.length !== 1) {
            throw new Error("La cantidad de tareas recuperadas es incorrecta.");
        }

        if (tareaOriginal.obtenerId() !== tareaRecuperada.obtenerId()) {
            throw new Error("El ID no se conservó.");
        }

        if (tareaOriginal.obtenerTitulo() !== tareaRecuperada.obtenerTitulo()) {
            throw new Error("El título no se conservó.");
        }

        if (!(tareaRecuperada instanceof Tarea)) {
            throw new Error("La tarea recuperada no es una instancia de Tarea.");
        }

        console.log("Prueba 4 superada: recuperar y conservar los datos.");

        // Prueba 5: comprobamos que no queden archivos temporales.
        if (tareasEnCarpeta.some(nombre => nombre.endsWith(".tmp"))) {
            throw new Error("Quedó un archivo temporal sin eliminar.");
        }

        console.log("Prueba 5 superada: limpieza de archivos temporales.");

        // Prueba 6: un JSON corrupto debe generar un error.
        await mkdir(carpetaPrueba, { recursive: true });
        await writeFile(rutaJsonCorrupto, "{ JSON incorrecto", "utf-8");

        const repositorioCorrupto = new RepositorioTareas(rutaJsonCorrupto);

        let detectoJsonCorrupto = false;

        try {
            await repositorioCorrupto.cargar();
        } catch {
            detectoJsonCorrupto = true;
        }

        if (!detectoJsonCorrupto) {
            throw new Error("No se detectó el JSON corrupto.");
        }

        console.log("Prueba 6 superada: detectar JSON corrupto.");

        // Prueba 7: el contenido JSON debe ser un arreglo.
        await writeFile(rutaJsonIncorrecto, '{"titulo":"Tarea"}', "utf-8");

        const repositorioIncorrecto = new RepositorioTareas(rutaJsonIncorrecto);

        let detectoFormatoIncorrecto = false;

        try {
            await repositorioIncorrecto.cargar();
        } catch {
            detectoFormatoIncorrecto = true;
        }

        if (!detectoFormatoIncorrecto) {
            throw new Error("No se detectó que el JSON no contiene un arreglo.");
        }

        console.log("Prueba 7 superada: detectar formato JSON incorrecto.");

        console.log("\n¡Todas las pruebas del repositorio finalizaron correctamente!");

    } finally {
        // Eliminamos todos los archivos y carpetas creados para las pruebas.
        await rm(carpetaPrueba, { recursive: true, force: true });
    }
}

probarRepositorio().catch(error => {
    console.error("Error durante las pruebas:", error);
    process.exitCode = 1;
});
