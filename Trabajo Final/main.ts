
import { createInterface } from "node:readline/promises";
import { stdin as entrada, stdout as salida } from "node:process";

import { Tarea, type Estado, type Dificultad, type Prioridad } from "./modelos/Tarea.js";
import { RepositorioTareas } from "./repositorios/RepositorioTareas.js";
import { GestorTareas } from "./servicios/GestorTareas.js";

import {
  ordenarPorTitulo,
  ordenarPorVencimiento,
  ordenarPorCreacion,
  ordenarPorDificultad
} from "./funciones/ordenamientos.js";

import { calcularEstadisticas } from "./funciones/estadisticas.js";

const rl = createInterface({
  input: entrada,
  output: salida
});

const repositorio = new RepositorioTareas("./datos/tareas.json");
const gestor = new GestorTareas(repositorio);

type FiltroTareas = "todas" | "pendientes" | "encurso" | "terminadas";
type OrdenTareas = "titulo" | "vencimiento" | "creacion" | "dificultad";

type TipoConsulta = "prioridad" | "vencidas";

function limpiarPantalla(): void {
  console.clear();
}

function separador(): void {
  console.log("==================================================");
}

function centrarTexto(texto: string, ancho: number = 50): string {
  const espacios = Math.max(0, ancho - texto.length);
  const izquierda = Math.floor(espacios / 2);

  return " ".repeat(izquierda) + texto;
}

function encabezado(titulo: string): void {
  limpiarPantalla();
  separador();
  console.log(centrarTexto(titulo.toUpperCase()));
  separador();
  console.log();
}

async function pausar(): Promise<void> {
  await rl.question("\nPresioná ENTER para continuar...");
}

function mostrarAviso(mensaje: string): void {
  console.log();
  separador();
  console.log(mensaje);
  separador();
}

async function leerOpcion(mensaje: string): Promise<string> {
  return (await rl.question(mensaje)).trim();
}

async function leerOpcionNumerica(
  mensaje: string,
  minimo: number,
  maximo: number
): Promise<number | null> {
  const entrada = await leerOpcion(mensaje);
  const numero = Number(entrada);

  if (
    entrada === "" ||
    !Number.isInteger(numero) ||
    numero < minimo ||
    numero > maximo
  ) {
    mostrarAviso("ERROR: ingresá una opción válida.");
    await pausar();
    return null;
  }

  return numero;
}

function nombreEstado(estado: Estado): string {
  const estados: Record<Estado, string> = {
    1: "Pendiente",
    2: "En Curso",
    3: "Terminada",
    4: "Cancelada"
  };

  return estados[estado];
}

function nombrePrioridad(prioridad: Prioridad): string {
  const prioridades: Record<Prioridad, string> = {
    1: "Alta",
    2: "Media",
    3: "Baja"
  };

  return prioridades[prioridad];
}

function nombreDificultad(dificultad: Dificultad): string {
  const dificultades: Record<Dificultad, string> = {
    1: "Fácil",
    2: "Medio",
    3: "Difícil"
  };

  return dificultades[dificultad];
}

function estrellas(dificultad: Dificultad): string {
  return "★".repeat(dificultad) + "☆".repeat(3 - dificultad);
}

function formatoFecha(fecha: Date | null): string {
  if (!fecha) return "Sin Datos";

  return fecha.toLocaleDateString("es-AR");
}

function obtenerTareasFiltradas(filtro: FiltroTareas): Tarea[] {
  const tareas = gestor.obtenerTareas();

  switch (filtro) {
    case "pendientes":
      return tareas.filter(tarea => tarea.obtenerEstado() === 1);

    case "encurso":
      return tareas.filter(tarea => tarea.obtenerEstado() === 2);

    case "terminadas":
      return tareas.filter(tarea => tarea.obtenerEstado() === 3);

    default:
      return tareas;
  }
}

function obtenerTareasOrdenadas(
  tareas: Tarea[],
  orden: OrdenTareas
): Tarea[] {
  switch (orden) {
    case "titulo":
      return ordenarPorTitulo(tareas);

    case "vencimiento":
      return ordenarPorVencimiento(tareas);

    case "creacion":
      return ordenarPorCreacion(tareas);

    case "dificultad":
      return ordenarPorDificultad(tareas);
  }
}

async function menuPrincipal(): Promise<void> {
  let opcion = "";

  while (opcion !== "0") {
    encabezado("¡HOLA! ¿QUÉ DESEAS HACER HOY?");

    console.log("[1] Ver Mis Tareas.");
    console.log("[2] Buscar una Tarea.");
    console.log("[3] Agregar una Tarea.");
    console.log("[4] Ver Estadísticas.");
    console.log("[5] Consultas especiales.");
    console.log("[0] Salir.");
    console.log();

    separador();
    opcion = await leerOpcion("> ");

    switch (opcion) {
      case "1":
        await verTareas();
        break;

      case "2":
        await buscarTarea();
        break;

      case "3":
        await agregarTarea();
        break;

      case "4":
        await mostrarEstadisticas();
        break;

      case "5":
        await menuConsultas();
        break;

      case "0":
        console.log("\n¡Hasta luego!");
        break;

      default:
        mostrarAviso("ERROR: opción inválida.");
        await pausar();
    }
  }
}

/**
 * Muestra las cantidades y porcentajes de tareas
 * clasificadas por estado y dificultad.
 */
async function mostrarEstadisticas(): Promise<void> {
  const estadisticas = calcularEstadisticas(
    gestor.obtenerTareas()
  );

  encabezado("ESTADÍSTICAS DE TAREAS");

  console.log(`TOTAL DE TAREAS: ${estadisticas.total}`);
  console.log();

  console.log("POR ESTADO");

  console.log(
    `Pendientes: ${estadisticas.porEstado[1]} (${estadisticas.porcentajePorEstado[1]}%)`
  );

  console.log(
    `En curso: ${estadisticas.porEstado[2]} (${estadisticas.porcentajePorEstado[2]}%)`
  );

  console.log(
    `Terminadas: ${estadisticas.porEstado[3]} (${estadisticas.porcentajePorEstado[3]}%)`
  );

  console.log(
    `Canceladas: ${estadisticas.porEstado[4]} (${estadisticas.porcentajePorEstado[4]}%)`
  );

  console.log();
  console.log("POR DIFICULTAD");

  console.log(
    `Fácil: ${estadisticas.porDificultad[1]} (${estadisticas.porcentajePorDificultad[1]}%)`
  );

  console.log(
    `Media: ${estadisticas.porDificultad[2]} (${estadisticas.porcentajePorDificultad[2]}%)`
  );

  console.log(
    `Difícil: ${estadisticas.porDificultad[3]} (${estadisticas.porcentajePorDificultad[3]}%)`
  );

  console.log();
  separador();

  await pausar();
}

async function menuConsultas(): Promise<void> {
  let opcion = "";

  while (opcion !== "0") {
    encabezado("CONSULTAS ESPECIALES");
    console.log("[1] Ver tareas de prioridad alta.");
    console.log("[2] Ver tareas vencidas.");
    console.log("[0] Volver.");
    console.log();
    separador();

    opcion = await leerOpcion("> ");

    switch (opcion) {
      case "1":
        await mostrarListadoConsulta(
          "TAREAS DE PRIORIDAD ALTA",
          gestor.obtenerTareasPrioridadAlta()
        );
        break;
      case "2":
        await mostrarListadoConsulta(
          "TAREAS VENCIDAS",
          gestor.obtenerTareasVencidas()
        );
        break;
      case "0":
        break;
      default:
        mostrarAviso("ERROR: opción inválida.");
        await pausar();
    }
  }
}

async function mostrarListadoConsulta(titulo: string, tareas: Tarea[]): Promise<void> {
  encabezado(titulo);

  if (tareas.length === 0) {
    console.log("No se encontraron tareas.");
  } else {
    tareas.forEach((tarea, indice) => {
      console.log(`[${indice + 1}] ${tarea.obtenerTitulo()}`);
      console.log(`    Prioridad: ${nombrePrioridad(tarea.obtenerPrioridad())}`);
      console.log(`    Vencimiento: ${formatoFecha(tarea.obtenerVencimiento())}`);
    });
  }

  console.log();
  separador();
  await pausar();
}

async function mostrarTareasRelacionadas(id: string): Promise<void> {
  const relacionadas = gestor.obtenerTareasRelacionadas(id);
  await mostrarListadoConsulta("TAREAS RELACIONADAS", relacionadas);
}

async function verTareas(): Promise<void> {
  let opcion = "";

  while (opcion !== "0") {
    encabezado("¿QUÉ TAREAS DESEAS VER?");

    console.log("[1] Todas las Tareas.");
    console.log("[2] Tareas Pendientes.");
    console.log("[3] Tareas En Curso.");
    console.log("[4] Tareas Terminadas.");
    console.log("[0] Volver.");
    console.log();

    separador();
    opcion = await leerOpcion("> ");

    switch (opcion) {
      case "1":
        await mostrarListado("todas");
        break;

      case "2":
        await mostrarListado("pendientes");
        break;

      case "3":
        await mostrarListado("encurso");
        break;

      case "4":
        await mostrarListado("terminadas");
        break;

      case "0":
        break;

      default:
        mostrarAviso("ERROR: opción inválida.");
        await pausar();
    }
  }
}

async function menuOrdenamiento(
  ordenActual: OrdenTareas
): Promise<OrdenTareas> {
  encabezado("ORDENAR TAREAS");

  console.log("[1] Alfabéticamente (A-Z).");
  console.log("[2] Por fecha de vencimiento.");
  console.log("[3] Por fecha de creación.");
  console.log("[4] Por dificultad.");
  console.log("[0] Mantener orden actual.");
  console.log();

  separador();

  const opcion = await leerOpcionNumerica("> ", 0, 4);

  if (opcion === null || opcion === 0) {
    return ordenActual;
  }

  switch (opcion) {
    case 1:
      return "titulo";

    case 2:
      return "vencimiento";

    case 3:
      return "creacion";

    case 4:
      return "dificultad";

    default:
      return ordenActual;
  }
}

async function mostrarListado(filtro: FiltroTareas): Promise<void> {
  let ordenActual: OrdenTareas = "titulo";

  while (true) {
    const tareas = obtenerTareasOrdenadas(
      obtenerTareasFiltradas(filtro),
      ordenActual
    );

    encabezado("MIS TAREAS");

    if (tareas.length === 0) {
      mostrarAviso("No hay tareas para mostrar.");
      await pausar();
      return;
    }

    tareas.forEach((tarea, indice) => {
      console.log(
        `[${indice + 1}] ${tarea.obtenerTitulo()}`
      );
      console.log(
        `    Estado: ${nombreEstado(tarea.obtenerEstado())}`
      );
      console.log(
        `    Dificultad: ${estrellas(tarea.obtenerDificultad())}`
      );
      console.log();
    });

    separador();
    console.log("[1 a " + tareas.length + "] Ver detalle de una tarea.");
    console.log("[S] Cambiar ordenamiento.");
    console.log("[0] Volver.");
    separador();

    const opcion = await leerOpcion("> ");

    if (opcion === "0") return;

    if (opcion.toLowerCase() === "s") {
      ordenActual = await menuOrdenamiento(ordenActual);
      continue;
    }

    const numero = Number(opcion);

    if (
      !Number.isInteger(numero) ||
      numero < 1 ||
      numero > tareas.length
    ) {
      mostrarAviso("ERROR: opción inválida.");
      await pausar();
      continue;
    }

    const tareaSeleccionada = tareas[numero - 1];

    await detalleTarea(tareaSeleccionada.obtenerId());
  }
}

async function detalleTarea(id: string): Promise<void> {
  while (true) {
    const tarea = gestor.obtenerTareaPorId(id);

    if (!tarea) {
      mostrarAviso("La tarea ya no existe.");
      await pausar();
      return;
    }

    encabezado("DETALLE DE LA TAREA");

    console.log(` TÍTULO:       ${tarea.obtenerTitulo()}`);
    console.log(
      ` DESCRIPCIÓN:  ${tarea.obtenerDescripcion() || "Sin Descripción"}`
    );
    console.log();
    console.log(` ESTADO:       ${nombreEstado(tarea.obtenerEstado())}`);
    console.log(
      ` DIFICULTAD:   ${estrellas(tarea.obtenerDificultad())} (${nombreDificultad(tarea.obtenerDificultad())})`
    );
    console.log(` CREACIÓN:     ${formatoFecha(tarea.obtenerCreacion())}`);
    console.log(
      ` ÚLT. EDICIÓN: ${formatoFecha(tarea.obtenerUltimaEdicion())}`
    );
    console.log(
      ` VENCIMIENTO:  ${formatoFecha(tarea.obtenerVencimiento())}`
    );

    separador();
    console.log("[1] Editar | [2] Eliminar | [3] Ver relacionadas | [0] Volver");
    separador();

    const opcion = await leerOpcion("> ");

    switch (opcion) {
      case "1":
        await editarTarea(id);
        break;

      case "2":
        await eliminarTarea(id);
        if (!gestor.obtenerTareaPorId(id)) return;
        break;

      case "3":
        await mostrarTareasRelacionadas(id);
        break;

      case "0":
        return;

      default:
        mostrarAviso("ERROR: opción inválida.");
        await pausar();
    }
  }
}

async function agregarTarea(): Promise<void> {
  encabezado("ESTÁS CREANDO UNA NUEVA TAREA");

  const titulo = await leerOpcion("Ingresá el título: ");

  if (!titulo || titulo.length > 100) {
    mostrarAviso("El título es obligatorio y debe tener hasta 100 caracteres.");
    await pausar();
    return;
  }

  encabezado("DESCRIPCIÓN DE LA TAREA");

  const descripcion = await leerOpcion(
    "Ingresá una descripción (ENTER para omitir): "
  );

  if (descripcion.length > 500) {
    mostrarAviso("La descripción no puede superar los 500 caracteres.");
    await pausar();
    return;
  }

  encabezado("ESTADO DE LA TAREA");

  console.log("[1] Pendiente.");
  console.log("[2] En Curso.");
  console.log("[3] Terminada.");
  console.log("[4] Cancelada.");
  console.log();

  separador();
  const estado = await leerOpcionNumerica("> ", 1, 4);

  if (estado === null) return;

  encabezado("DIFICULTAD DE LA TAREA");

  console.log("[1] Fácil.");
  console.log("[2] Medio.");
  console.log("[3] Difícil.");
  console.log();

  const dificultad = await leerOpcionNumerica("> ", 1, 3);

  if (dificultad === null) return;

  encabezado("PRIORIDAD DE LA TAREA");

  console.log("[1] Alta.");
  console.log("[2] Media.");
  console.log("[3] Baja.");
  console.log();

  const prioridad = await leerOpcionNumerica("> ", 1, 3);

  if (prioridad === null) return;

  encabezado("FECHA DE VENCIMIENTO");

  const vencimientoTexto = await leerOpcion(
    "Ingresá la fecha (AAAA-MM-DD), (ENTER para omitir): "
  );

  let vencimiento: Date | null = null;

  if (vencimientoTexto !== "") {
    const fecha = new Date(`${vencimientoTexto}T00:00:00`);

    if (
      Number.isNaN(fecha.getTime()) ||
      fecha.toISOString().slice(0, 10) !== vencimientoTexto
    ) {
      mostrarAviso("La fecha ingresada no es válida.");
      await pausar();
      return;
    }

    vencimiento = fecha;
  }

  try {
    const tarea = new Tarea(
      titulo,
      descripcion,
      dificultad as Dificultad,
      prioridad as Prioridad,
      vencimiento
    );

    if (estado !== 1) {
      tarea.cambiarEstado(estado as Estado);
    }

    await gestor.agregarTarea(tarea);

    mostrarAviso("¡La tarea se guardó correctamente!");
  } catch (error) {
    mostrarAviso(
      error instanceof Error ? error.message : "No se pudo guardar la tarea."
    );
  }

  await pausar();
}

async function buscarTarea(): Promise<void> {
  encabezado("BUSCADOR DE TAREAS");

  if (gestor.obtenerTareas().length === 0) {
    mostrarAviso("Todavía no hay tareas registradas.");
    await pausar();
    return;
  }

  const criterio = await leerOpcion(
    "Ingresá una palabra o parte del título: "
  );

  if (!criterio) {
    mostrarAviso("Debés ingresar un criterio de búsqueda.");
    await pausar();
    return;
  }

  const resultados = gestor.buscarTareasPorTitulo(criterio);

  if (resultados.length === 0) {
    mostrarAviso("No se encontraron tareas con ese título.");
    await pausar();
    return;
  }

  encabezado(`RESULTADOS DE BÚSQUEDA: "${criterio}"`);

  resultados.forEach((tarea, indice) => {
    console.log(`[${indice + 1}] ${tarea.obtenerTitulo()}`);
    console.log(
      `    Estado: ${nombreEstado(tarea.obtenerEstado())}`
    );
    console.log();
  });

  separador();
  console.log("[1 a " + resultados.length + "] Ver detalle.");
  console.log("[0] Volver.");
  separador();

  separador();
  const opcion = await leerOpcion("> ");

  if (opcion === "0") return;

  const numero = Number(opcion);

  if (
    !Number.isInteger(numero) ||
    numero < 1 ||
    numero > resultados.length
  ) {
    mostrarAviso("ERROR: opción inválida.");
    await pausar();
    return;
  }

  await detalleTarea(resultados[numero - 1].obtenerId());
}

async function editarTarea(id: string): Promise<void> {
  let opcion = "";

  while (opcion !== "0") {
    encabezado("EDITAR TAREA");

    console.log("[1] TÍTULO.");
    console.log("[2] DESCRIPCIÓN.");
    console.log("[3] ESTADO.");
    console.log("[4] DIFICULTAD.");
    console.log("[5] FECHA DE VENCIMIENTO.");
    console.log("[6] PRIORIDAD.");
    console.log("[0] VOLVER AL DETALLE.");
    console.log();

    separador();
    opcion = await leerOpcion("> ");

    switch (opcion) {
      case "1":
        await editarTitulo(id);
        break;

      case "2":
        await editarDescripcion(id);
        break;

      case "3":
        await editarEstado(id);
        break;

      case "4":
        await editarDificultad(id);
        break;

      case "5":
        await editarVencimiento(id);
        break;

      case "6":
        await editarPrioridad(id);
        break;

      case "0":
        break;

      default:
        mostrarAviso("ERROR: opción inválida.");
        await pausar();
    }
  }
}

async function editarTitulo(id: string): Promise<void> {
  const tarea = gestor.obtenerTareaPorId(id);
  if (!tarea) return;

  encabezado("MODIFICAR TÍTULO");

  console.log(`Título actual: ${tarea.obtenerTitulo()}`);
  console.log("ENTER: mantener título actual.");
  console.log("0: cancelar.");
  console.log();

  const nuevoTitulo = await leerOpcion("Nuevo título: ");

  if (nuevoTitulo === "" || nuevoTitulo === "0") return;

  try {
    await gestor.editarTarea(id, tarea => {
      tarea.actualizarTitulo(nuevoTitulo);
    });

    mostrarAviso("Título actualizado correctamente.");
  } catch (error) {
    mostrarAviso(
      error instanceof Error ? error.message : "No se pudo modificar el título."
    );
  }

  await pausar();
}

async function editarDescripcion(id: string): Promise<void> {
  const tarea = gestor.obtenerTareaPorId(id);
  if (!tarea) return;

  encabezado("MODIFICAR DESCRIPCIÓN");

  console.log(`Descripción actual: ${tarea.obtenerDescripcion() || "Sin Descripción"}`);
  console.log("ENTER: mantener descripción actual.");
  console.log("1: eliminar descripción.");
  console.log("0: cancelar.");
  console.log();

  const nuevaDescripcion = await leerOpcion("Nueva descripción: ");

  if (nuevaDescripcion === "" || nuevaDescripcion === "0") return;

  try {
    await gestor.editarTarea(id, tarea => {
      tarea.actualizarDescripcion(
        nuevaDescripcion === "1" ? "" : nuevaDescripcion
      );
    });

    mostrarAviso("Descripción actualizada correctamente.");
  } catch (error) {
    mostrarAviso(
      error instanceof Error ? error.message : "No se pudo modificar la descripción."
    );
  }

  await pausar();
}

async function editarEstado(id: string): Promise<void> {
  const tarea = gestor.obtenerTareaPorId(id);
  if (!tarea) return;

  encabezado("MODIFICAR ESTADO");

  console.log(`Estado actual: ${nombreEstado(tarea.obtenerEstado())}`);
  console.log();
  console.log("[1] Pendiente.");
  console.log("[2] En Curso.");
  console.log("[3] Terminada.");
  console.log("[4] Cancelada.");
  console.log("[0] Cancelar.");
  console.log();

  separador();
  const nuevoEstado = await leerOpcionNumerica("> ", 0, 4);

  if (nuevoEstado === null || nuevoEstado === 0) return;

  try {
    await gestor.editarTarea(id, tarea => {
      tarea.cambiarEstado(nuevoEstado as Estado);
    });

    mostrarAviso("Estado actualizado correctamente.");
  } catch (error) {
    mostrarAviso(
      error instanceof Error ? error.message : "No se pudo modificar el estado."
    );
  }

  await pausar();
}

async function editarDificultad(id: string): Promise<void> {
  const tarea = gestor.obtenerTareaPorId(id);
  if (!tarea) return;

  encabezado("MODIFICAR DIFICULTAD");

  console.log(`Dificultad actual: ${nombreDificultad(tarea.obtenerDificultad())}`);
  console.log();
  console.log("[1] Fácil.");
  console.log("[2] Medio.");
  console.log("[3] Difícil.");
  console.log("[0] Cancelar.");
  console.log();

  separador();
  const nuevaDificultad = await leerOpcionNumerica("> ", 0, 3);

  if (nuevaDificultad === null || nuevaDificultad === 0) return;

  try {
    await gestor.editarTarea(id, tarea => {
      tarea.cambiarDificultad(nuevaDificultad as Dificultad);
    });

    mostrarAviso("Dificultad actualizada correctamente.");
  } catch (error) {
    mostrarAviso(
      error instanceof Error ? error.message : "No se pudo modificar la dificultad."
    );
  }

  await pausar();
}

async function editarPrioridad(id: string): Promise<void> {
  const tarea = gestor.obtenerTareaPorId(id);
  if (!tarea) return;

  encabezado("MODIFICAR PRIORIDAD");

  console.log(`Prioridad actual: ${nombrePrioridad(tarea.obtenerPrioridad())}`);
  console.log();
  console.log("[1] Alta.");
  console.log("[2] Media.");
  console.log("[3] Baja.");
  console.log("[0] Cancelar.");
  console.log();

  separador();
  const nuevaPrioridad = await leerOpcionNumerica("> ", 0, 3);

  if (nuevaPrioridad === null || nuevaPrioridad === 0) return;

  try {
    await gestor.editarTarea(id, tarea => {
      tarea.cambiarPrioridad(nuevaPrioridad as Prioridad);
    });

    mostrarAviso("Prioridad actualizada correctamente.");
  } catch (error) {
    mostrarAviso(
      error instanceof Error ? error.message : "No se pudo modificar la prioridad."
    );
  }

  await pausar();
}

async function editarVencimiento(id: string): Promise<void> {
  const tarea = gestor.obtenerTareaPorId(id);
  if (!tarea) return;

  encabezado("MODIFICAR FECHA DE VENCIMIENTO");

  console.log(`Vencimiento actual: ${formatoFecha(tarea.obtenerVencimiento())}`);
  console.log("ENTER: mantener fecha actual.");
  console.log("1: eliminar fecha de vencimiento.");
  console.log("0: cancelar.");
  console.log();

  const nuevaFecha = await leerOpcion("Nueva fecha (AAAA-MM-DD): ");

  if (nuevaFecha === "" || nuevaFecha === "0") return;

  let fecha: Date | null = null;

  if (nuevaFecha !== "1") {
    fecha = new Date(`${nuevaFecha}T00:00:00`);

    if (
      Number.isNaN(fecha.getTime()) ||
      fecha.toISOString().slice(0, 10) !== nuevaFecha
    ) {
      mostrarAviso("La fecha ingresada no es válida.");
      await pausar();
      return;
    }
  }

  try {
    await gestor.editarTarea(id, tarea => {
      tarea.cambiarVencimiento(fecha);
    });

    mostrarAviso("Fecha de vencimiento actualizada correctamente.");
  } catch (error) {
    mostrarAviso(
      error instanceof Error ? error.message : "No se pudo modificar la fecha."
    );
  }

  await pausar();
}

async function eliminarTarea(id: string): Promise<void> {
  encabezado("ELIMINAR TAREA");

  console.log("¿Estás seguro de que deseas eliminar esta tarea?");
  console.log();
  console.log("[1] Sí.");
  console.log("[0] No.");
  console.log();

  separador();
  const opcion = await leerOpcion("> ");

  if (opcion === "0") return;

  if (opcion !== "1") {
    mostrarAviso("ERROR: opción inválida.");
    await pausar();
    return;
  }

  try {
    const eliminada = await gestor.eliminarTarea(id);

    mostrarAviso(
      eliminada
        ? "La tarea se eliminó correctamente."
        : "No se pudo eliminar la tarea."
    );
  } catch (error) {
    mostrarAviso(
      error instanceof Error ? error.message : "Ocurrió un error al eliminar."
    );
  }

  await pausar();
}

async function iniciar(): Promise<void> {
  try {
    await gestor.inicializar();
    await menuPrincipal();
  } catch (error) {
    console.error(
      "No se pudo iniciar el gestor de tareas:",
      error instanceof Error ? error.message : error
    );
  } finally {
    rl.close();
  }
}

iniciar();
