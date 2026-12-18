# FerreCotiza · Actividad 9 (Nube básica)

Cotizador de materiales de ferretería desplegado en **Vercel** (PaaS).
Sistemas Distribuidos · UTM Online — Jampier Cedeño Galeas y Endris Sánchez Vernaza.

**App en línea:** https://ferrecotiza-utm.vercel.app

## Qué hace
- Muestra el catálogo de productos (consulta a la función serverless `GET /api/productos`).
- Permite buscar y filtrar por categoría.
- El usuario arma su cotización y la envía a `POST /api/cotizar`, que calcula subtotal,
  descuento (5 % si supera $200), IVA 15 % y total.
- Guarda un historial de cotizaciones en el navegador.

## Estructura
```
index.html, styles.css, app.js   → frontend estático (servido por la CDN de Vercel)
api/productos.js                 → función serverless: catálogo y búsqueda
api/cotizar.js                   → función serverless: cálculo de la cotización
```

## Despliegue
1. Subir el código a GitHub.
2. En vercel.com → *Add New → Project* → importar este repositorio.
3. Framework preset: *Other*. Sin comando de build. *Deploy*.
4. Cada `git push` a `main` genera un nuevo despliegue automático.
