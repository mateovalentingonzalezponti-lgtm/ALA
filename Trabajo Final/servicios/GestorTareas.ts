
import {
    Tarea,
    Estado,
    Dificultad,
    Prioridad
} from "../modelos/Tarea.js";

import { RepositorioTareas } from "../repositorios/RepositorioTareas.js";
import { validarTarea } from "../utilidades/validaciones.js";

export class GestorTareas {
    private tareas: Tarea[] = [];
    private repositorio: RepositorioTareas;

    constructor(repositorio: RepositorioTareas) {
        this.repositorio = repositorio;
    }

    // Inicializar el gestor

    async inicializar(): Promise<void> {
        const tareasCargadas = await this.repositorio.cargar();

        // Validar todas las tareas recuperadas.
        tareasCargadas.forEach(tarea => validarTarea(tarea));

        // Comprobar que no existan identificadores duplicados.
        const ids = tareasCargadas.map(
            tarea => tarea.obtenerId()
        );

        if (new Set(ids).size !== ids.length) {
            throw new Error(
                "El archivo contiene tareas con identificadores duplicados."
            );
        }

        this.tareas = tareasCargadas;
    }

    // Agregar tareas

    async agregarTarea(tarea: Tarea): Promise<boolean> {
        const existe = this.tareas.some(
            t => t.obtenerId() === tarea.obtenerId()
        );

        if (existe) {
            return false;
        }

        const copia = this.copiarTarea(tarea);

        validarTarea(copia);

        const nuevasTareas = [...this.tareas, copia];

        await this.repositorio.guardar(nuevasTareas);

        this.tareas = nuevasTareas;

        return true;
    }

    // Eliminar tareas

    async eliminarTarea(id: string): Promise<boolean> {
        const tarea = this.buscarTareaInterna(id);

        if (!tarea) {
            return false;
        }

        const nuevasTareas = this.tareas
            .filter(t => t.obtenerId() !== id)
            .map(t => this.copiarTarea(t));

        // Eliminar todas las referencias a la tarea eliminada.
        nuevasTareas.forEach(t => {
            t.quitarRelacion(id);
        });

        await this.repositorio.guardar(nuevasTareas);

        this.tareas = nuevasTareas;

        return true;
    }

    // Editar tareas

    async editarTarea(
        id: string,
        actualizar: (tarea: Tarea) => void
    ): Promise<boolean> {
        const indice = this.tareas.findIndex(
            tarea => tarea.obtenerId() === id
        );

        if (indice === -1) {
            return false;
        }

        const copia = this.copiarTarea(this.tareas[indice]);

        actualizar(copia);

        validarTarea(copia);

        const nuevasTareas = [...this.tareas];
        nuevasTareas[indice] = copia;

        await this.repositorio.guardar(nuevasTareas);

        this.tareas = nuevasTareas;

        return true;
    }

    // Consultas generales

    obtenerTareas(): Tarea[] {
        return this.tareas.map(
            tarea => this.copiarTarea(tarea)
        );
    }

    obtenerTareaPorId(id: string): Tarea | undefined {
        const tarea = this.buscarTareaInterna(id);

        return tarea ? this.copiarTarea(tarea) : undefined;
    }

    obtenerTareasPorEstado(estado: Estado): Tarea[] {
        return this.tareas
            .filter(tarea => tarea.obtenerEstado() === estado)
            .map(tarea => this.copiarTarea(tarea));
    }

    obtenerTareasPorDificultad(dificultad: Dificultad): Tarea[] {
        return this.tareas
            .filter(tarea => tarea.obtenerDificultad() === dificultad)
            .map(tarea => this.copiarTarea(tarea));
    }

    obtenerTareasPorPrioridad(prioridad: Prioridad): Tarea[] {
        return this.tareas
            .filter(tarea => tarea.obtenerPrioridad() === prioridad)
            .map(tarea => this.copiarTarea(tarea));
    }

    // Buscar tareas por título

    buscarTareasPorTitulo(texto: string): Tarea[] {
        const busqueda = this.normalizarTexto(texto.trim());

        if (busqueda.length === 0) {
            return [];
        }

        return this.tareas
            .filter(tarea =>
                this.normalizarTexto(tarea.obtenerTitulo()).includes(busqueda)
            )
            .map(tarea => this.copiarTarea(tarea));
    }

    // Consultas específicas

    obtenerTareasVencidas(): Tarea[] {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        return this.tareas
            .filter(tarea => {
                const vencimiento = tarea.obtenerVencimiento();

                if (vencimiento === null) {
                    return false;
                }

                vencimiento.setHours(0, 0, 0, 0);

                return vencimiento < hoy &&
                    tarea.obtenerEstado() !== 3 &&
                    tarea.obtenerEstado() !== 4;
            })
            .map(tarea => this.copiarTarea(tarea));
    }

    obtenerTareasPrioridadAlta(): Tarea[] {
        return this.obtenerTareasPorPrioridad(1);
    }

    obtenerTareasRelacionadas(id: string): Tarea[] {
        const tarea = this.buscarTareaInterna(id);

        if (!tarea) {
            return [];
        }

        const idsRelacionados = tarea.obtenerRelacionadas();

        return this.tareas
            .filter(tarea =>
                idsRelacionados.includes(tarea.obtenerId())
            )
            .map(tarea => this.copiarTarea(tarea));
    }

    // Gestionar relaciones entre tareas

    async relacionarTareas(id1: string, id2: string): Promise<boolean> {
        if (id1 === id2) return false;

        const tareaOriginal1 = this.buscarTareaInterna(id1);
        const tareaOriginal2 = this.buscarTareaInterna(id2);

        if (!tareaOriginal1 || !tareaOriginal2) return false;

        const yaRelacionada1 =
            tareaOriginal1.obtenerRelacionadas().includes(id2);

        const yaRelacionada2 =
            tareaOriginal2.obtenerRelacionadas().includes(id1);

    
        if (yaRelacionada1 && yaRelacionada2) return true;

        const nuevasTareas = this.tareas.map(
            tarea => this.copiarTarea(tarea)
        );

        const tarea1 = nuevasTareas.find(
            tarea => tarea.obtenerId() === id1
        );

        const tarea2 = nuevasTareas.find(
            tarea => tarea.obtenerId() === id2
        );

        if (!tarea1 || !tarea2) return false;

        tarea1.agregarRelacion(id2);
        tarea2.agregarRelacion(id1);

        await this.repositorio.guardar(nuevasTareas);

        this.tareas = nuevasTareas;

        return true;
    }

    async desrelacionarTareas(
        id1: string,
        id2: string
    ): Promise<boolean> {
        if (id1 === id2) {
            return false;
        }

        const nuevasTareas = this.tareas.map(
            tarea => this.copiarTarea(tarea)
        );

        const tarea1 = nuevasTareas.find(
            tarea => tarea.obtenerId() === id1
        );

        const tarea2 = nuevasTareas.find(
            tarea => tarea.obtenerId() === id2
        );

        if (!tarea1 || !tarea2) {
            return false;
        }

        const existeRelacion =
            tarea1.obtenerRelacionadas().includes(id2) ||
            tarea2.obtenerRelacionadas().includes(id1);

        if (!existeRelacion) {
            return false;
        }

        tarea1.quitarRelacion(id2);
        tarea2.quitarRelacion(id1);

        await this.repositorio.guardar(nuevasTareas);

        this.tareas = nuevasTareas;

        return true;
    }

    // Métodos privados auxiliares

    private copiarTarea(tarea: Tarea): Tarea {
        return Tarea.desdeDatos(tarea.aDatosPersistidos());
    }

    private buscarTareaInterna(id: string): Tarea | undefined {
        return this.tareas.find(
            tarea => tarea.obtenerId() === id
        );
    }

    private normalizarTexto(texto: string): string {
        return texto
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLocaleLowerCase("es");
    }
}

