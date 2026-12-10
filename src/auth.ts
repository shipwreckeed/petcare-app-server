import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import type { JwtPayload, Rol, Usuario } from "./types";

export const SECRET = process.env.JWT_SECRET ?? "dev-secret-cambiar";
if (!process.env.JWT_SECRET) console.warn("⚠ JWT_SECRET no definido: usando uno de desarrollo.");

export const firmar = (u: Usuario) =>
  jwt.sign({ sub: u.id, rol: u.rol, proveedorId: u.proveedorId } satisfies JwtPayload, SECRET, { expiresIn: "8h" });

export const publico = ({ passwordHash: _omit, ...resto }: Usuario) => resto;

export function requireAuth(...roles: Rol[]): RequestHandler {
  return (req, res, next) => {
    const h = req.headers.authorization;
    if (!h?.startsWith("Bearer ")) return void res.status(401).json({ error: "No autenticado" });
    try {
      const p = jwt.verify(h.slice(7), SECRET) as JwtPayload;
      if (roles.length && !roles.includes(p.rol)) return void res.status(403).json({ error: "No tienes permiso para esta acción" });
      req.user = p;
      next();
    } catch {
      res.status(401).json({ error: "Sesión inválida o vencida" });
    }
  };
}
