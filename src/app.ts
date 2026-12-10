import cors from "cors";
import express from "express";
import auth from "./routes/auth";
import catalogo from "./routes/catalogo";
import solicitudes from "./routes/solicitudes";
import proveedor from "./routes/proveedor";

export const app = express();
app.use(cors({ origin: (process.env.CORS_ORIGIN ?? "http://localhost:3000").split(",") }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/auth", auth);
app.use("/", catalogo);
app.use("/solicitudes", solicitudes);
app.use("/proveedor", proveedor);

app.use((_req, res) => res.status(404).json({ error: "Ruta no encontrada" }));
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
});
