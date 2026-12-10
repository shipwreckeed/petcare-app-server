import { Router } from "express";
import { db } from "../store";
import { norm, str } from "../util";

const r = Router();

// GET /categorias
r.get("/categorias", (_req, res) => res.json(db.categorias));

// GET /servicios?q=&cat=&barrio=&orden=precio-asc|precio-desc|calificacion
r.get("/servicios", (req, res) => {
  const tokens = norm(str(req.query.q)).split(/\s+/).filter((t) => t.length > 2);
  const cat = norm(str(req.query.cat));
  const barrio = norm(str(req.query.barrio));
  const orden = str(req.query.orden) || "precio-asc";

  let lista = db.proveedores.flatMap((p) =>
    p.servicios.map((s) => ({ id: s.id, proveedorId: p.id, proveedor: p.nombre, rating: p.rating, servicio: s.nombre, barrio: p.barrio, precio: s.precio, _cat: norm(p.categoria) })),
  );
  if (cat && cat !== "categoria") lista = lista.filter((x) => x._cat === cat);
  if (barrio) lista = lista.filter((x) => norm(x.barrio) === barrio);
  if (tokens.length) lista = lista.filter((x) => tokens.some((t) => norm(x.servicio).includes(t) || norm(x.proveedor).includes(t)));

  lista.sort((a, b) => (orden === "precio-desc" ? b.precio - a.precio : orden === "calificacion" ? b.rating - a.rating : a.precio - b.precio));
  res.json(lista.map(({ _cat, ...x }) => x));
});

// GET /proveedores/:id
r.get("/proveedores/:id", (req, res) => {
  const p = db.proveedores.find((x) => x.id === req.params.id);
  if (!p) return void res.status(404).json({ error: "Proveedor no encontrado" });
  res.json(p);
});

export default r;
