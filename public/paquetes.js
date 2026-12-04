// =============================================================
//  paquetes.js - Catálogo público (página "Paquetes")
// =============================================================
// Pide los paquetes al servidor con Fetch API (GET /paquetes) y
// crea las tarjetas agrupadas por categoría. Así, lo que se registra,
// edita o elimina en "Administrar" se refleja aquí automáticamente.

const CATEGORIAS = ['Playa', 'Pueblos mágicos y naturaleza', 'Internacional'];
const IMAGEN_DEFAULT = 'https://images.unsplash.com/photo-1582514627939-b527e3797e8d?w=900&q=80&auto=format&fit=crop';

async function cargarCatalogo() {
  const catalogo = document.getElementById('catalogo');
  try {
    const respuesta = await fetch('/paquetes');
    if (!respuesta.ok) throw new Error('Respuesta ' + respuesta.status);
    const paquetes = await respuesta.json();

    catalogo.innerHTML = '';
    for (const categoria of CATEGORIAS) {
      const deCategoria = paquetes.filter(p => p.categoria === categoria);
      if (deCategoria.length === 0) continue; // no mostramos secciones vacías

      const seccion = document.createElement('section');
      seccion.innerHTML = `<h2>${categoria}</h2><div class="tarjetas"></div>`;
      const contenedor = seccion.querySelector('.tarjetas');

      for (const p of deCategoria) {
        const tarjeta = document.createElement('article');
        tarjeta.className = 'tarjeta';
        tarjeta.innerHTML = `
          <img src="${escaparHTML(p.imagen || IMAGEN_DEFAULT)}" alt="${escaparHTML(p.destino)}">
          <div class="tarjeta-info">
            <h3>${escaparHTML(p.destino)}</h3>
            <p>${escaparHTML(p.descripcion.trim().replace(/\.?$/, '.'))} ${p.duracion_dias} días.</p>
            <p class="precio">${formatoPrecio(p.precio)}</p>
            ${p.lugares > 0
              ? `<p class="lugares">Quedan ${p.lugares} lugares</p>
                 <a href="contacto.html" class="boton">Cotizar</a>`
              : `<p class="lugares agotado">Agotado</p>`}
          </div>`;
        contenedor.appendChild(tarjeta);
      }
      catalogo.appendChild(seccion);
    }

    if (catalogo.innerHTML === '') {
      catalogo.innerHTML = '<section class="centrado"><p>Por ahora no hay paquetes disponibles.</p></section>';
    }
  } catch (error) {
    catalogo.innerHTML =
      '<section class="centrado"><p>No se pudieron cargar los paquetes. Intenta más tarde.</p></section>';
  }
}

function escaparHTML(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML.replace(/"/g, '&quot;'); // también escapa comillas para atributos
}

function formatoPrecio(valor) {
  return Number(valor).toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
}

cargarCatalogo();
