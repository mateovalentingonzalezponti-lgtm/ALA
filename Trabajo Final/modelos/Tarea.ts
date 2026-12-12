import { randomUUID } from "node:crypto";

export type Estado = 1 | 2 | 3 | 4;
export type Dificultad = 1 | 2 | 3;
export type Prioridad = 1 | 2 | 3;

export interface DatosTareaPersistida {
    id: string;
    titulo: string;
    descripcion: string;
    estado: Estado;
    dificultad: Dificultad;
    prioridad: Prioridad;
    creacion: string;
    ultimaEdicion: string;
    vencimiento: string | null;
    relacionadasCon: string[];
}

export class Tarea {
    private readonly id: string;
    private titulo: string;
    private descripcion: string;
    private estado: Estado;
    private dificultad: Dificultad;
    private prioridad: Prioridad;
    private readonly creacion: Date;
    private ultimaEdicion: Date;
    private vencimiento: Date | null;
    private relacionadasCon: string[];

    constructor(
        titulo: string,
        descripcion: string = "",
        dificultad: Dificultad = 1,
        prioridad: Prioridad = 2,
        vencimiento: Date | null = null,
        datosPersistidos?: DatosTareaPersistida
    ) {
        this.id = datosPersistidos?.id ?? randomUUID();
        this.titulo = titulo;
        this.descripcion = descripcion;
        this.estado = datosPersistidos?.estado ?? 1;
        this.dificultad = dificultad;
        this.prioridad = prioridad;

        this.creacion = datosPersistidos
            ? new Date(datosPersistidos.creacion)
            : new Date();

        this.ultimaEdicion = datosPersistidos
            ? new Date(datosPersistidos.ultimaEdicion)
            : new Date();

        this.vencimiento = vencimiento !== null
            ? new Date(vencimiento)
            : null;

        this.relacionadasCon = datosPersistidos
            ? [...datosPersistidos.relacionadasCon]
            : [];
    }

    // Consultar los datos de la tarea

    obtenerId(): string {
        return this.id;
    }

    obtenerTitulo(): string {
        return this.titulo;
    }

    obtenerDescripcion(): string {
        return this.descripcion;
    }

    obtenerEstado(): Estado {
        return this.estado;
    }

    obtenerDificultad(): Dificultad {
        return this.dificultad;
    }

    obtenerPrioridad(): Prioridad {
        return this.prioridad;
    }

    obtenerCreacion(): Date {
        return new Date(this.creacion);
    }

    obtenerUltimaEdicion(): Date {
        return new Date(this.ultimaEdicion);
    }

    obtenerVencimiento(): Date | null {
        return this.vencimiento !== null
            ? new Date(this.vencimiento)
            : null;
    }

    obtenerRelacionadas(): string[] {
        return [...this.relacionadasCon];
    }

    // Modificar los datos de la tarea

    actualizarTitulo(nuevoTitulo: string): void {
        this.titulo = nuevoTitulo;
        this.marcarComoEditada();
    }

    actualizarDescripcion(nuevaDescripcion: string): void {
        this.descripcion = nuevaDescripcion;
        this.marcarComoEditada();
    }

    cambiarEstado(nuevoEstado: Estado): void {
        this.estado = nuevoEstado;
        this.marcarComoEditada();
    }

    cambiarDificultad(nuevaDificultad: Dificultad): void {
        this.dificultad = nuevaDificultad;
        this.marcarComoEditada();
    }

    cambiarPrioridad(nuevaPrioridad: Prioridad): void {
        this.prioridad = nuevaPrioridad;
        this.marcarComoEditada();
    }

    cambiarVencimiento(nuevoVencimiento: Date | null): void {
        this.vencimiento = nuevoVencimiento !== null
            ? new Date(nuevoVencimiento)
            : null;

        this.marcarComoEditada();
    }

    agregarRelacion(idTarea: string): void {
        if (!this.relacionadasCon.includes(idTarea)) {
            this.relacionadasCon.push(idTarea);
            this.marcarComoEditada();
        }
    }

    quitarRelacion(idTarea: string): void {
        if (this.relacionadasCon.includes(idTarea)) {
            this.relacionadasCon = this.relacionadasCon.filter(
                id => id !== idTarea
            );

            this.marcarComoEditada();
        }
    }

    private marcarComoEditada(): void {
        this.ultimaEdicion = new Date();
    }

    // Reconstruir una tarea desde los datos persistidos

    static desdeDatos(datos: DatosTareaPersistida): Tarea {
        const vencimiento = datos.vencimiento !== null
            ? new Date(datos.vencimiento)
            : null;

        return new Tarea(
            datos.titulo,
            datos.descripcion,
            datos.dificultad,
            datos.prioridad,
            vencimiento,
            datos
        );
    }

    // Preparar los datos para guardarlos en JSON

    aDatosPersistidos(): DatosTareaPersistida {
        return {
            id: this.id,
            titulo: this.titulo,
            descripcion: this.descripcion,
            estado: this.estado,
            dificultad: this.dificultad,
            prioridad: this.prioridad,
            creacion: this.creacion.toISOString(),
            ultimaEdicion: this.ultimaEdicion.toISOString(),
            vencimiento: this.vencimiento !== null
                ? this.vencimiento.toISOString()
                : null,
            relacionadasCon: [...this.relacionadasCon]
        };
    }
}
