import { Router } from "express";
import { db } from "../store";
import { requireAuth } from "../auth";
import { hoy, nuevoId, str } from "../util";
import type { Opinion, SolicitudDB } from "../types";

const r = Router();

const paraPropietario = (s: SolicitudDB) => ({
  id: s.id, fecha: s.fecha, hora: s.hora, proveedor: s.proveedorNombre, servicio: s.servicioNombre,
  estado: s.estado, proveedorId: s.proveedorId, calificada: s.calificada,
});

// GET /solicitudes  (propietario: las suyas)
r.get("/", requireAuth("propietario"), (req, res) => {
  res.json(db.solicitudes.filter((s) => s.propietarioId === req.user!.sub).map(paraPropietario));
});

// POST /solicitudes
r.post("/", requireAuth("propietario"), (req, res) => {
  const { proveedorId, servicioId } = req.body ?? {};
  const fecha = str(req.body?.fecha), hora = str(req.body?.hora), mascota = str(req.body?.mascota), mensaje = str(req.body?.mensaje);
  const prov = db.proveedores.find((p) => p.id === proveedorId);
  const serv = prov?.servicios.find((s) => s.id === servicioId);
  if (!prov || !serv) return void res.status(404).json({ error: "Proveedor o servicio no encontrado" });
  if (!fecha || !hora || !mascota) return void res.status(400).json({ error: "Fecha, hora y nombre de la mascota son obligatorios" });
  if (mensaje.length > 250) return void res.status(400).json({ error: "El mensaje no puede superar 250 caracteres" });

  const yo = db.usuarios.find((u) => u.id === req.user!.sub);
  const s: SolicitudDB = {
    id: nuevoId(), propietarioId: req.user!.sub, clienteNombre: yo?.nombre ?? "Cliente",
    proveedorId: prov.id, proveedorNombre: prov.nombre, servicioId: serv.id, servicioNombre: serv.nombre,
    fecha, hora, mascota, mensaje: mensaje || undefined, estado: "Pendiente", calificada: false,
  };
  db.solicitudes.unshift(s);
  res.status(201).json(paraPropietario(s));
});

// POST /solicitudes/:id/calificacion  { estrellas: 1-5, comentario? }
r.post("/:id/calificacion", requireAuth("propietario"), (req, res) => {
  const s = db.solicitudes.find((x) => x.id === req.params.id && x.propietarioId === req.user!.sub);
  if (!s) return void res.status(404).json({ error: "Solicitud no encontrada" });
  if (s.estado !== "Aceptada") return void res.status(409).json({ error: "Solo puedes calificar solicitudes aceptadas" });
  if (s.calificada) return void res.status(409).json({ error: "Esta solicitud ya fue calificada" });
  const estrellas = Number(req.body?.estrellas);
  const comentario = str(req.body?.comentario);
  if (!Number.isInteger(estrellas) || estrellas < 1 || estrellas > 5) return void res.status(400).json({ error: "La calificación debe ser de 1 a 5 estrellas" });
  if (comentario.length > 250) return void res.status(400).json({ error: "El comentario no puede superar 250 caracteres" });

  const prov = db.proveedores.find((p) => p.id === s.proveedorId);
  if (prov) {
    const [nombre, apellido] = s.clienteNombre.split(" ");
    const op: Opinion = { id: nuevoId(), autor: apellido ? `${nombre} ${apellido[0]}.` : nombre, estrellas, fecha: hoy(), texto: comentario };
    prov.opiniones.unshift(op);
    prov.rating = Math.round(((prov.rating * prov.totalOpiniones + estrellas) / (prov.totalOpiniones + 1)) * 10) / 10;
    prov.totalOpiniones += 1;
  }
  s.calificada = true;
  res.status(201).json({ ok: true });
});

// PATCH /solicitudes/:id  { estado: "Aceptada" | "Rechazada" }  (proveedor dueño)
r.patch("/:id", requireAuth("proveedor"), (req, res) => {
  const s = db.solicitudes.find((x) => x.id === req.params.id && x.proveedorId === req.user!.proveedorId);
  if (!s) return void res.status(404).json({ error: "Solicitud no encontrada" });
  const estado = req.body?.estado;
  if (estado !== "Aceptada" && estado !== "Rechazada") return void res.status(400).json({ error: "Estado no válido" });
  if (s.estado !== "Pendiente") return void res.status(409).json({ error: "La solicitud ya fue respondida" });
  s.estado = estado;
  res.json({ ok: true, estado });
});

export default r;
