import fs from "node:fs";
import path from "node:path";
import type { CategoriaInfo, Proveedor, SolicitudDB, Usuario } from "./types";

const DIR = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
const leer = <T>(archivo: string): T => JSON.parse(fs.readFileSync(path.join(DIR, archivo), "utf8")) as T;

/**
 * Los JSON se cargan UNA vez en memoria. Los cambios (registros, solicitudes, etc.)
 * solo existen mientras el servidor esté encendido: nunca se escribe en disco.
 * Al reiniciar, todo vuelve al estado original de los archivos.
 */
export const db = {
  categorias: leer<CategoriaInfo[]>("categorias.json"),
  usuarios: leer<Usuario[]>("usuarios.json"),
  proveedores: leer<Proveedor[]>("proveedores.json"),
  solicitudes: leer<SolicitudDB[]>("solicitudes.json"),
};
