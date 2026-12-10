# PetCare API (Express + TypeScript)

    npm install
    cp .env.example .env     # (en Windows: copy .env.example .env)
    npm run dev              # http://localhost:4000

Producción: `npm run build && npm start`.

## Datos
Los JSON de `data/` se cargan en memoria al arrancar. Registros, solicitudes, calificaciones y servicios
**solo viven mientras el servidor esté encendido**; nada se escribe en disco. Al reiniciar vuelve todo a los JSON originales.

## Usuarios de prueba (contraseña: `Petcare123`)
- Propietario: andrea@petcare.com (también julian@, sofia@, mateo@)
- Proveedor: margarita@petcare.com (Down Store)

## Endpoints
| Método | Ruta | Rol |
|---|---|---|
| POST | /auth/login, /auth/register | público |
| GET | /auth/me | autenticado |
| GET | /categorias | público |
| GET | /servicios?q=&cat=&barrio=&orden=precio-asc\|precio-desc\|calificacion | público |
| GET | /proveedores/:id | público |
| GET, POST | /solicitudes | propietario |
| POST | /solicitudes/:id/calificacion | propietario |
| PATCH | /solicitudes/:id  `{estado}` | proveedor |
| GET | /proveedor/panel | proveedor |
| POST, PUT, DELETE | /proveedor/servicios[/:id] | proveedor |

Autenticación: header `Authorization: Bearer <token>` (lo devuelven login y register).
Errores: `{ "error": "mensaje" }` con el código HTTP correspondiente.
