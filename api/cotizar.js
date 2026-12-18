// Función serverless (Vercel): calcula una cotización
// POST /api/cotizar
// body: { cliente: "Nombre", items: [{ id: 1, cantidad: 10 }, ...] }
// Aplica IVA del 15 % (Ecuador) y 5 % de descuento si el subtotal supera $200.

const { productos } = require("./productos");

const IVA = 0.15;
const UMBRAL_DESCUENTO = 200;
const DESCUENTO = 0.05;

const r2 = n => Math.round(n * 100) / 100;

module.exports = (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use el método POST" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const cliente = String((body && body.cliente) || "Consumidor final").slice(0, 80);
  const items = Array.isArray(body && body.items) ? body.items : [];

  if (items.length === 0) {
    return res.status(400).json({ error: "Agregue al menos un producto a la cotización" });
  }

  const detalle = [];
  for (const it of items) {
    const prod = productos.find(p => p.id === Number(it.id));
    const cantidad = Number(it.cantidad);
    if (!prod || !Number.isFinite(cantidad) || cantidad <= 0) {
      return res.status(400).json({ error: `Ítem no válido: ${JSON.stringify(it)}` });
    }
    detalle.push({
      id: prod.id,
      nombre: prod.nombre,
      unidad: prod.unidad,
      precio: prod.precio,
      cantidad,
      total: r2(prod.precio * cantidad)
    });
  }

  const subtotal = r2(detalle.reduce((s, d) => s + d.total, 0));
  const descuento = subtotal > UMBRAL_DESCUENTO ? r2(subtotal * DESCUENTO) : 0;
  const base = r2(subtotal - descuento);
  const iva = r2(base * IVA);
  const total = r2(base + iva);

  res.status(200).json({
    numero: "COT-" + Date.now().toString().slice(-6),
    fecha: new Date().toLocaleString("es-EC", { timeZone: "America/Guayaquil" }),
    cliente,
    detalle,
    subtotal,
    descuento,
    base,
    iva,
    total,
    nota: descuento > 0
      ? "Se aplicó 5 % de descuento por compra mayor a $200."
      : "Compras mayores a $200 reciben 5 % de descuento."
  });
};
