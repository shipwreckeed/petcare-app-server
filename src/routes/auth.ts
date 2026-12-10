import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../store";
import { firmar, publico, requireAuth } from "../auth";
import { hoy, norm, nuevoId, slug, str } from "../util";
import type { Categoria, Proveedor, Usuario } from "../types";

const r = Router();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /auth/login  → valida contra la lista de usuarios cargada del JSON
r.post("/login", (req, res) => {
  const email = str(req.body?.email).toLowerCase();
  const password = str(req.body?.password);
  const u = db.usuarios.find((x) => x.email === email);
  if (!u || !bcrypt.compareSync(password, u.passwordHash)) return void res.status(401).json({ error: "Correo o contraseña incorrectos" });
  res.json({ token: firmar(u), usuario: publico(u) });
});

// POST /auth/register  → agrega el usuario a la lista en memoria (solo dura mientras el servidor corre)
r.post("/register", (req, res) => {
  const nombre = str(req.body?.nombre);
  const email = str(req.body?.email).toLowerCase();
  const password = str(req.body?.password);
  const rol = req.body?.rol;
  if (nombre.length < 2) return void res.status(400).json({ error: "Escribe tu nombre completo" });
  if (!EMAIL.test(email)) return void res.status(400).json({ error: "Correo electrónico no válido" });
  if (password.length < 8) return void res.status(400).json({ error: "La contraseña debe tener mínimo 8 caracteres" });
  if (rol !== "propietario" && rol !== "proveedor") return void res.status(400).json({ error: "Tipo de cuenta no válido" });
  if (db.usuarios.some((x) => x.email === email)) return void res.status(409).json({ error: "Ya existe una cuenta con ese correo" });

  const usuario: Usuario = { id: nuevoId(), nombre, email, passwordHash: bcrypt.hashSync(password, 10), rol };

  if (rol === "proveedor") {
    let id = slug(nombre) || "proveedor";
    if (db.proveedores.some((p) => p.id === id)) id += "-" + usuario.id.slice(0, 4);
    const cat = db.categorias.find((c) => norm(c.nombre) === norm(str(req.body?.categoria)));
    const prov: Proveedor = {
      id, nombre, categoria: (cat?.nombre ?? "Peluquería") as Categoria, rating: 0, totalOpiniones: 0, registrado: hoy(),
      descripcion: "", profesional: nombre, telefonos: "", direccion: "", barrio: "", horario: "", correo: email,
      servicios: [], opiniones: [],
    };
    db.proveedores.push(prov);
    usuario.proveedorId = id;
  }

  db.usuarios.push(usuario);
  res.status(201).json({ token: firmar(usuario), usuario: publico(usuario) });
});

// GET /auth/me
r.get("/me", requireAuth(), (req, res) => {
  const u = db.usuarios.find((x) => x.id === req.user!.sub);
  if (!u) return void res.status(401).json({ error: "Usuario no encontrado (el servidor pudo haberse reiniciado)" });
  res.json(publico(u));
});

export default r;
