export type Categoria = "Veterinaria" | "Peluquería" | "Paseo" | "Cuidado temporal";
export type Rol = "propietario" | "proveedor";
export type EstadoSolicitud = "Pendiente" | "Aceptada" | "Rechazada";

export interface CategoriaInfo { nombre: Categoria; descripcion: string }
export interface Usuario { id: string; nombre: string; email: string; passwordHash: string; rol: Rol; proveedorId?: string }
export interface Servicio { id: string; nombre: string; precio: number; duracion: string }
export interface Opinion { id: string; autor: string; estrellas: number; fecha: string; texto: string }
export interface Proveedor {
  id: string; nombre: string; categoria: Categoria; rating: number; totalOpiniones: number; registrado: string;
  descripcion: string; profesional: string; telefonos: string; direccion: string; barrio: string; horario: string; correo: string;
  servicios: Servicio[]; opiniones: Opinion[];
}
export interface SolicitudDB {
  id: string; propietarioId: string; clienteNombre: string;
  proveedorId: string; proveedorNombre: string; servicioId: string; servicioNombre: string;
  fecha: string; hora: string; mascota: string; mensaje?: string;
  estado: EstadoSolicitud; calificada: boolean;
}
export interface JwtPayload { sub: string; rol: Rol; proveedorId?: string }

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express { interface Request { user?: JwtPayload } }
}
