// Función serverless (Vercel): catálogo de productos de la ferretería
// GET /api/productos            -> lista completa
// GET /api/productos?q=cemento  -> búsqueda por nombre o categoría

const productos = [
  { id: 1,  nombre: "Cemento Holcim Fuerte (saco 50 kg)", categoria: "Construcción", unidad: "saco",   precio: 8.25 },
  { id: 2,  nombre: "Varilla corrugada 12 mm x 12 m",     categoria: "Construcción", unidad: "unidad", precio: 11.90 },
  { id: 3,  nombre: "Bloque de pómez 15 cm",              categoria: "Construcción", unidad: "unidad", precio: 0.42 },
  { id: 4,  nombre: "Arena fina (m³)",                    categoria: "Construcción", unidad: "m³",     precio: 18.00 },
  { id: 5,  nombre: "Plancha de zinc 3,60 m",             categoria: "Techos",       unidad: "unidad", precio: 9.75 },
  { id: 6,  nombre: "Tubo PVC 1/2\" x 6 m",               categoria: "Plomería",     unidad: "unidad", precio: 3.10 },
  { id: 7,  nombre: "Codo PVC 1/2\"",                     categoria: "Plomería",     unidad: "unidad", precio: 0.35 },
  { id: 8,  nombre: "Llave de paso 1/2\"",                categoria: "Plomería",     unidad: "unidad", precio: 4.60 },
  { id: 9,  nombre: "Cable sólido #12 (rollo 100 m)",     categoria: "Eléctrico",    unidad: "rollo",  precio: 46.50 },
  { id: 10, nombre: "Tomacorriente doble",                categoria: "Eléctrico",    unidad: "unidad", precio: 2.80 },
  { id: 11, nombre: "Foco LED 12 W",                      categoria: "Eléctrico",    unidad: "unidad", precio: 1.95 },
  { id: 12, nombre: "Pintura látex blanca (galón)",       categoria: "Pinturas",     unidad: "galón",  precio: 14.20 },
  { id: 13, nombre: "Clavos 2\" (libra)",                 categoria: "Herramientas", unidad: "libra",  precio: 1.10 },
  { id: 14, nombre: "Martillo de uña 16 oz",              categoria: "Herramientas", unidad: "unidad", precio: 7.80 },
  { id: 15, nombre: "Carretilla reforzada",               categoria: "Herramientas", unidad: "unidad", precio: 58.00 }
];

module.exports = (req, res) => {
  const q = String((req.query && req.query.q) || "").toLowerCase().trim();
  const lista = q
    ? productos.filter(p =>
        p.nombre.toLowerCase().includes(q) || p.categoria.toLowerCase().includes(q))
    : productos;

  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({
    total: lista.length,
    generado: new Date().toISOString(),
    productos: lista
  });
};

module.exports.productos = productos;
