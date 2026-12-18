// Frontend de FerreCotiza: consume las funciones serverless /api/productos y /api/cotizar
const $ = s => document.querySelector(s);
const dinero = n => "$" + Number(n).toFixed(2);

let catalogo = [];
let categoriaActiva = "Todas";
const carrito = new Map(); // id -> { producto, cantidad }

function leerHistorial() {
  try { return JSON.parse(localStorage.getItem("ferrecotiza_hist") || "[]"); } catch { return []; }
}
function guardarHistorial(h) {
  try { localStorage.setItem("ferrecotiza_hist", JSON.stringify(h.slice(0, 10))); } catch { /* sin almacenamiento */ }
}

async function cargarCatalogo(q = "") {
  try {
    const r = await fetch("/api/productos" + (q ? "?q=" + encodeURIComponent(q) : ""));
    if (!r.ok) throw new Error("HTTP " + r.status);
    const data = await r.json();
    catalogo = data.productos;
    $("#estado").textContent = `API en línea · ${data.total} productos`;
    $("#estado").className = "estado ok";
    if (!q) pintarCategorias();
    pintarCatalogo();
  } catch (e) {
    $("#estado").textContent = "Sin conexión con la API";
    $("#estado").className = "estado err";
  }
}

function pintarCategorias() {
  const cats = ["Todas", ...new Set(catalogo.map(p => p.categoria))];
  $("#categorias").innerHTML = "";
  cats.forEach(c => {
    const b = document.createElement("span");
    b.className = "chip" + (c === categoriaActiva ? " activo" : "");
    b.textContent = c;
    b.onclick = () => { categoriaActiva = c; pintarCategorias(); pintarCatalogo(); };
    $("#categorias").appendChild(b);
  });
}

function pintarCatalogo() {
  const ul = $("#catalogo");
  ul.innerHTML = "";
  catalogo
    .filter(p => categoriaActiva === "Todas" || p.categoria === categoriaActiva)
    .forEach(p => {
      const li = document.createElement("li");
      li.innerHTML = `
        <div><div class="nom">${p.nombre}</div>
        <div class="meta">${p.categoria} · ${dinero(p.precio)} / ${p.unidad}</div></div>
        <input type="number" min="1" value="1" aria-label="Cantidad">
        <button>Agregar</button>`;
      li.querySelector("button").onclick = () => {
        const cant = Math.max(1, Number(li.querySelector("input").value) || 1);
        const actual = carrito.get(p.id);
        carrito.set(p.id, { producto: p, cantidad: (actual ? actual.cantidad : 0) + cant });
        pintarCarrito();
      };
      ul.appendChild(li);
    });
  if (!ul.children.length) ul.innerHTML = '<li class="meta">No se encontraron productos.</li>';
}

function pintarCarrito() {
  const tb = $("#carrito");
  tb.innerHTML = "";
  if (carrito.size === 0) {
    tb.innerHTML = '<tr class="vacio"><td colspan="4">Aún no agrega productos.</td></tr>';
    return;
  }
  for (const [id, { producto, cantidad }] of carrito) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${producto.nombre}</td><td>${cantidad}</td>
      <td>${dinero(producto.precio * cantidad)}</td><td><button class="x" title="Quitar">✕</button></td>`;
    tr.querySelector("button").onclick = () => { carrito.delete(id); pintarCarrito(); };
    tb.appendChild(tr);
  }
}

async function cotizar() {
  const caja = $("#resultado");
  caja.classList.remove("oculto", "error");
  caja.innerHTML = "Calculando en el servidor…";
  try {
    const r = await fetch("/api/cotizar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cliente: $("#cliente").value.trim() || "Consumidor final",
        items: [...carrito.values()].map(c => ({ id: c.producto.id, cantidad: c.cantidad }))
      })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "Error al cotizar");
    caja.innerHTML = `
      <h3>Cotización ${d.numero}</h3>
      <div class="meta">${d.cliente} · ${d.fecha}</div>
      <div class="fila"><span>Subtotal</span><span>${dinero(d.subtotal)}</span></div>
      <div class="fila"><span>Descuento</span><span>- ${dinero(d.descuento)}</span></div>
      <div class="fila"><span>IVA 15 %</span><span>${dinero(d.iva)}</span></div>
      <div class="fila total"><span>TOTAL</span><span>${dinero(d.total)}</span></div>
      <div class="nota">${d.nota}</div>`;
    const h = leerHistorial();
    h.unshift({ numero: d.numero, cliente: d.cliente, total: d.total, fecha: d.fecha });
    guardarHistorial(h);
    pintarHistorial();
  } catch (e) {
    caja.classList.add("error");
    caja.textContent = e.message;
  }
}

function pintarHistorial() {
  const h = leerHistorial();
  $("#historial").innerHTML = h.length
    ? h.map(x => `<li><b>${x.numero}</b> · ${x.cliente}<br>${dinero(x.total)} · ${x.fecha}</li>`).join("")
    : '<li class="meta">Sin cotizaciones todavía.</li>';
}

$("#btnBuscar").onclick = () => { categoriaActiva = "Todas"; cargarCatalogo($("#q").value.trim()); };
$("#q").addEventListener("keydown", e => { if (e.key === "Enter") $("#btnBuscar").click(); });
$("#btnVaciar").onclick = () => { carrito.clear(); pintarCarrito(); $("#resultado").classList.add("oculto"); };
$("#btnCotizar").onclick = cotizar;
$("#btnBorrarHist").onclick = () => { guardarHistorial([]); pintarHistorial(); };

cargarCatalogo();
pintarHistorial();
