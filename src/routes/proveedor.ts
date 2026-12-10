import { Router } from "express";
import { db } from "../store";
import { requireAuth } from "../auth";
import { nuevoId, str } from "../util";

const r = Router();
r.use(requireAuth("proveedor"));

const miProveedor = (id?: string) => db.proveedores.find((p) => p.id === id);

function leerServicio(body: any) {
  const nombre = str(body?.nombre), duracion = str(body?.duracion), precio = Number(body?.precio);
  if (!nombre || !duracion || !Number.isFinite(precio) || precio <= 0) return null;
  return { nombre, duracion, precio };
}

// GET /proveedor/panel
r.get("/panel", (req, res) => {
  const p = miProveedor(req.user!.proveedorId);
  if (!p) return void res.status(404).json({ error: "Perfil de proveedor no encontrado" });
  const mias = db.solicitudes.filter((s) => s.proveedorId === p.id);
  res.json({
    nombreNegocio: p.nombre,
    pendientes: mias.filter((s) => s.estado === "Pendiente").length,
    aceptadasMes: mias.filter((s) => s.estado === "Aceptada").length,
    valoracion: p.rating,
    solicitudes: mias.map((s) => ({ id: s.id, fecha: s.fecha, hora: s.hora, cliente: s.clienteNombre, mascota: s.mascota, servicio: s.servicioNombre, estado: s.estado })),
    servicios: p.servicios,
  });
});

// POST /proveedor/servicios
r.post("/servicios", (req, res) => {
  const p = miProveedor(req.user!.proveedorId);
  const datos = leerServicio(req.body);
  if (!p) return void res.status(404).json({ error: "Perfil de proveedor no encontrado" });
  if (!datos) return void res.status(400).json({ error: "Nombre, precio (mayor a 0) y tiempo estimado son obligatorios" });
  const s = { id: nuevoId(), ...datos };
  p.servicios.push(s);
  res.status(201).json(s);
});

// PUT /proveedor/servicios/:id
r.put("/servicios/:id", (req, res) => {
  const s = miProveedor(req.user!.proveedorId)?.servicios.find((x) => x.id === req.params.id);
  const datos = leerServicio(req.body);
  if (!s) return void res.status(404).json({ error: "Servicio no encontrado" });
  if (!datos) return void res.status(400).json({ error: "Nombre, precio (mayor a 0) y tiempo estimado son obligatorios" });
  Object.assign(s, datos);
  res.json(s);
});

// DELETE /proveedor/servicios/:id
r.delete("/servicios/:id", (req, res) => {
  const p = miProveedor(req.user!.proveedorId);
  const i = p?.servicios.findIndex((x) => x.id === req.params.id) ?? -1;
  if (!p || i < 0) return void res.status(404).json({ error: "Servicio no encontrado" });
  p.servicios.splice(i, 1);
  res.status(204).end();
});

export default r;
