// =============================================================
//  public/app.js - FRONTEND de la página "Administrar"
// =============================================================
// Se ejecuta en el NAVEGADOR. Usa Fetch API para hablar con el
// servidor Express (backend) enviando y recibiendo JSON.

const API = '/paquetes';

// ---------- Referencias a elementos del HTML ----------
const form = document.getElementById('formPaquete');
const campoId = document.getElementById('id');
const tituloFormulario = document.getElementById('tituloFormulario');
const btnGuardar = document.getElementById('btnGuardar');
const tabla = document.getElementById('tablaPaquetes');
const cajaMensaje = document.getElementById('mensaje');
const buscarTexto = document.getElementById('buscarTexto');
const soloDisponibles = document.getElementById('soloDisponibles');

const CAMPOS = ['destino', 'categoria', 'descripcion', 'duracion_dias', 'precio', 'lugares', 'reservados', 'imagen'];

// =============================================================
//  1) consultarPaquetes()  ->  GET /paquetes
// =============================================================
async function consultarPaquetes() {
  try {
    // Filtros opcionales (reto adicional)
    const params = new URLSearchParams();
    if (buscarTexto.value.trim() !== '') params.append('buscar', buscarTexto.value.trim());
    if (soloDisponibles.checked) params.append('disponibles', '1');
    const url = params.toString() ? `${API}?${params}` : API;

    const respuesta = await fetch(url);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      mostrarMensaje(datos.mensaje || 'No se pudieron consultar los paquetes.', 'error');
      return;
    }
    pintarTabla(datos);
  } catch (error) {
    mostrarMensaje('No hay conexión con el servidor.', 'error');
  }
}

// Consultar UNO por su ID  ->  GET /paquetes/:id
async function buscarPorId() {
  const id = document.getElementById('buscarId').value.trim();
  if (id === '' || !Number.isInteger(Number(id)) || Number(id) <= 0) {
    mostrarMensaje('Escribe un ID válido (número entero positivo).', 'error');
    return;
  }
  try {
    const respuesta = await fetch(`${API}/${id}`);
    const datos = await respuesta.json();

    if (respuesta.status === 404) {
      // El servidor indica que ese paquete no existe
      mostrarMensaje(datos.mensaje, 'error');
      pintarTabla([]);
      return;
    }
    if (!respuesta.ok) {
      mostrarMensaje(datos.mensaje, 'error');
      return;
    }
    pintarTabla([datos]);
    mostrarMensaje(`Paquete con ID ${id} encontrado.`, 'exito');
  } catch (error) {
    mostrarMensaje('No hay conexión con el servidor.', 'error');
  }
}

// Dibuja las filas de la tabla y actualiza los totales
function pintarTabla(paquetes) {
  tabla.innerHTML = '';

  if (paquetes.length === 0) {
    tabla.innerHTML = '<tr><td colspan="9" class="sin-datos">No hay paquetes para mostrar.</td></tr>';
  }

  for (const p of paquetes) {
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${p.id}</td>
      <td>${escaparHTML(p.destino)}</td>
      <td>${escaparHTML(p.categoria)}</td>
      <td>${escaparHTML(p.descripcion)}</td>
      <td>${p.duracion_dias}</td>
      <td>${formatoPrecio(p.precio)}</td>
      <td class="${p.lugares === 0 ? 'agotado' : ''}">${p.lugares === 0 ? 'Agotado' : p.lugares}</td>
      <td>${p.reservados}</td>
      <td class="acciones">
        <button class="btn-editar" onclick="seleccionarPaquete(${p.id})">Editar</button>
        <button class="btn-eliminar" onclick="eliminarPaquete(${p.id})">Eliminar</button>
      </td>`;
    tabla.appendChild(fila);
  }

  // Totales (reto adicional)
  document.getElementById('totalPaquetes').textContent = paquetes.length;
  document.getElementById('totalLugares').textContent =
    paquetes.reduce((suma, p) => suma + Number(p.lugares), 0);
}

// =============================================================
//  2) guardarPaquete()  ->  POST /paquetes
// =============================================================
async function guardarPaquete() {
  const paquete = obtenerDatosFormulario();
  if (!validarFormulario(paquete)) return; // si hay errores no se envía nada

  try {
    const respuesta = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paquete)
    });
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      mostrarMensaje(datos.mensaje, 'error', datos.errores);
      return;
    }
    mostrarMensaje(`${datos.mensaje} (ID ${datos.id})`, 'exito');
    limpiarFormulario();
    consultarPaquetes();
  } catch (error) {
    mostrarMensaje('No hay conexión con el servidor.', 'error');
  }
}

// =============================================================
//  3) seleccionarPaquete(id)  ->  GET /paquetes/:id  (para editar)
// =============================================================
async function seleccionarPaquete(id) {
  try {
    const respuesta = await fetch(`${API}/${id}`);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      mostrarMensaje(datos.mensaje, 'error');
      return;
    }
    // Llenamos el formulario con los datos actuales
    campoId.value = datos.id;
    for (const campo of CAMPOS) {
      document.getElementById(campo).value = datos[campo] ?? '';
    }
    tituloFormulario.textContent = `Modificar paquete #${datos.id}`;
    btnGuardar.textContent = 'Actualizar paquete';
    quitarMarcas();
    tituloFormulario.scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    mostrarMensaje('No hay conexión con el servidor.', 'error');
  }
}

// =============================================================
//  4) actualizarPaquete()  ->  PUT /paquetes/:id
// =============================================================
async function actualizarPaquete() {
  const id = campoId.value;
  const paquete = obtenerDatosFormulario();
  if (!validarFormulario(paquete)) return;

  try {
    const respuesta = await fetch(`${API}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paquete)
    });
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      mostrarMensaje(datos.mensaje, 'error', datos.errores);
      return;
    }
    mostrarMensaje(datos.mensaje, 'exito');
    limpiarFormulario();
    consultarPaquetes();
  } catch (error) {
    mostrarMensaje('No hay conexión con el servidor.', 'error');
  }
}

// =============================================================
//  5) eliminarPaquete(id)  ->  DELETE /paquetes/:id
// =============================================================
async function eliminarPaquete(id) {
  // Regla: pedir confirmación antes de eliminar
  const confirmado = confirm(`¿Seguro que deseas eliminar el paquete con ID ${id}?`);
  if (!confirmado) return;

  try {
    const respuesta = await fetch(`${API}/${id}`, { method: 'DELETE' });
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      mostrarMensaje(datos.mensaje, 'error'); // 404 o 409 (tiene reservaciones)
      return;
    }
    mostrarMensaje(datos.mensaje, 'exito');
    if (campoId.value === String(id)) limpiarFormulario();
    consultarPaquetes();
  } catch (error) {
    mostrarMensaje('No hay conexión con el servidor.', 'error');
  }
}

// =============================================================
//  6) limpiarFormulario()
// =============================================================
function limpiarFormulario() {
  form.reset();
  campoId.value = '';
  document.getElementById('reservados').value = 0;
  tituloFormulario.textContent = 'Registrar paquete';
  btnGuardar.textContent = 'Guardar paquete';
  quitarMarcas();
}

// =============================================================
//  7) mostrarMensaje(texto, tipo, lista)
// =============================================================
function mostrarMensaje(texto, tipo = 'exito', lista = []) {
  cajaMensaje.className = `mensaje ${tipo}`;
  cajaMensaje.innerHTML = escaparHTML(texto);
  if (lista && lista.length > 0) {
    cajaMensaje.innerHTML += '<ul>' + lista.map(e => `<li>${escaparHTML(e)}</li>`).join('') + '</ul>';
  }
  cajaMensaje.scrollIntoView({ behavior: 'smooth', block: 'center' });
  clearTimeout(mostrarMensaje.temporizador);
  mostrarMensaje.temporizador = setTimeout(() => cajaMensaje.classList.add('oculto'), 7000);
}

// =============================================================
//  VALIDACIONES DEL LADO DEL CLIENTE
// =============================================================
function obtenerDatosFormulario() {
  const datos = {};
  for (const campo of CAMPOS) {
    datos[campo] = document.getElementById(campo).value;
  }
  return datos;
}

function validarFormulario(p) {
  quitarMarcas();
  const errores = [];
  const marcar = (campo, msg) => {
    document.getElementById(campo).classList.add('invalido');
    errores.push(msg);
  };

  // Obligatorios y sin "solo espacios"
  if (p.destino.trim() === '') marcar('destino', 'El destino es obligatorio.');
  if (p.categoria === '') marcar('categoria', 'Selecciona una categoría.');
  if (p.descripcion.trim() === '') marcar('descripcion', 'Escribe qué incluye el paquete.');

  // Duración: entero de 1 a 60
  if (p.duracion_dias === '' || !Number.isInteger(Number(p.duracion_dias))) {
    marcar('duracion_dias', 'La duración debe ser un número entero de días.');
  } else if (Number(p.duracion_dias) < 1 || Number(p.duracion_dias) > 60) {
    marcar('duracion_dias', 'La duración debe estar entre 1 y 60 días.');
  }

  // Precio > 0
  if (p.precio === '' || isNaN(Number(p.precio))) {
    marcar('precio', 'El precio es obligatorio y debe ser numérico.');
  } else if (Number(p.precio) <= 0) {
    marcar('precio', 'El precio debe ser mayor que cero.');
  }

  // Lugares: entero >= 0
  if (p.lugares === '' || !Number.isInteger(Number(p.lugares))) {
    marcar('lugares', 'Los lugares disponibles deben ser un número entero.');
  } else if (Number(p.lugares) < 0) {
    marcar('lugares', 'Los lugares disponibles no pueden ser negativos.');
  }

  // Reservados: entero >= 0
  if (p.reservados === '') p.reservados = 0;
  if (!Number.isInteger(Number(p.reservados)) || Number(p.reservados) < 0) {
    marcar('reservados', 'Los lugares reservados deben ser un entero mayor o igual a cero.');
  }

  // Imagen opcional, pero si se escribe debe ser URL
  if (p.imagen.trim() !== '' && !/^https?:\/\/\S+$/i.test(p.imagen.trim())) {
    marcar('imagen', 'La foto debe ser una URL que empiece con http:// o https://');
  }

  if (errores.length > 0) {
    mostrarMensaje('Revisa el formulario:', 'error', errores);
    return false;
  }
  return true;
}

function quitarMarcas() {
  document.querySelectorAll('.invalido').forEach(el => el.classList.remove('invalido'));
}

// ---------- Utilidades ----------
function escaparHTML(texto) {
  const div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

function formatoPrecio(valor) {
  return Number(valor).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

// =============================================================
//  EVENTOS
// =============================================================
form.addEventListener('submit', (e) => {
  e.preventDefault(); // evita que la página se recargue
  // Con id -> estamos editando (PUT); sin id -> registrando (POST)
  if (campoId.value) {
    actualizarPaquete();
  } else {
    guardarPaquete();
  }
});

document.getElementById('btnCancelar').addEventListener('click', limpiarFormulario);
document.getElementById('btnBuscarId').addEventListener('click', buscarPorId);
document.getElementById('btnTodos').addEventListener('click', () => {
  buscarTexto.value = '';
  soloDisponibles.checked = false;
  document.getElementById('buscarId').value = '';
  consultarPaquetes();
});
buscarTexto.addEventListener('input', consultarPaquetes);
soloDisponibles.addEventListener('change', consultarPaquetes);

// Al abrir la página se carga el catálogo
consultarPaquetes();
