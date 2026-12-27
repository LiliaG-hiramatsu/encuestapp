# EncuestApp

Aplicación web para crear encuestas, compartirlas con un enlace y ver los resultados. Quienes responden no necesitan una cuenta.

Proyecto universitario desarrollado en equipo.

## Tecnologías

- **Frontend:** React, Vite y Tailwind CSS
- **Backend:** Node.js, Express y MongoDB (Mongoose)
- **Infraestructura:** una sola imagen Docker en la que Express sirve la API y el frontend, con manifiestos de Kubernetes en `k8s/`

Durante la materia, la imagen se construía y desplegaba con Jenkins, Harbor y Argo CD desde los repositorios del equipo.

## Desarrollo

Requiere Node.js 20.19 o superior y una base MongoDB.

```bash
cd backend
cp .env.example .env   # completar MONGO_URI y SECRET_KEY
npm install
npm run dev
```

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

## Pruebas

```bash
cd backend
npm test
```

Usan una base temporal en memoria. La primera vez se descarga MongoDB (unos 400 MB).

## Variables de entorno

| Variable | Uso |
|---|---|
| `MONGO_URI` | Conexión a MongoDB |
| `SECRET_KEY` | Clave para firmar las sesiones |
| `PORT` | Puerto del servidor (8080 por defecto) |

## Publicación

- **Render:** `render.yaml` define el servicio. Al crearlo, Render pide `MONGO_URI` y genera `SECRET_KEY`.
- **Kubernetes:** copiar `k8s/secret.example.yaml` como `k8s/secret.yaml`, completarlo y ejecutar `kubectl apply -f k8s/secret.yaml -f k8s/deployment.yaml -f k8s/service.yaml -f k8s/ingress.yaml`.
