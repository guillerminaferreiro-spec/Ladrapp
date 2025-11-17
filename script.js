// === CAMBIO DE SECCIONES CON TRANSICIÓN ===
const navButtons = document.querySelectorAll('.nav-btn');
const secciones = document.querySelectorAll('.seccion');

navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.section;
    secciones.forEach(sec => {
      if (sec.classList.contains('visible')) {
        sec.classList.add('fade-out');
        setTimeout(() => {
          sec.classList.remove('visible', 'fade-out');
          document.getElementById(target).classList.add('visible', 'fade-in');
        }, 250);
      }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

// === FORMULARIO DE COMPRA ===
const btnContactar = document.getElementById('btn-contactar');
const formCompra = document.getElementById('formulario-compra');
const inputCantidad = document.getElementById('cantidad');
const precioTotal = document.getElementById('precio-total');
const selectPago = document.getElementById('pago');
const pagoDetalles = document.getElementById('pago-detalles');
const PRECIO_UNITARIO = 25000;
const selectEnvio = document.getElementById('envio');

// Crear el párrafo dinámico, pero sin ocupar espacio al inicio
const envioInfo = document.createElement('p');
envioInfo.id = 'envio-info';
envioInfo.style.display = 'none';
selectEnvio.insertAdjacentElement('afterend', envioInfo);

// Mostrar mensaje solo si elige "retiro"
selectEnvio.addEventListener('change', () => {
  if (selectEnvio.value === 'retiro') {
    envioInfo.textContent = '📧 Te enviaremos por correo la dirección del punto de retiro.';
    envioInfo.style.display = 'block';
  } else {
    envioInfo.textContent = '';
    envioInfo.style.display = 'none';
  }
});

// Mostrar el formulario directamente
btnContactar.addEventListener('click', () => {
  formCompra.classList.remove('oculto');
  window.scrollTo({ top: formCompra.offsetTop - 50, behavior: 'smooth' });
});

// Calcular total en tiempo real
inputCantidad.addEventListener('input', () => {
  const total = (parseInt(inputCantidad.value) || 0) * PRECIO_UNITARIO;
  precioTotal.textContent = total.toLocaleString('es-AR');
});

// Mostrar campos según método de pago
selectPago.addEventListener('change', () => {
  pagoDetalles.innerHTML = ''; // limpiar antes
  pagoDetalles.style.display = 'none'; // ocultar por defecto

  if (selectPago.value === 'tarjeta') {
    pagoDetalles.innerHTML = `
      <label for="tarjeta">Número de tarjeta:</label>
      <input type="text" id="tarjeta" maxlength="16" placeholder="1234 5678 9012 3456" required>

      <label for="vencimiento">Vencimiento:</label>
      <input type="month" id="vencimiento" required>

      <label for="cvv">CVV:</label>
      <input type="text" id="cvv" maxlength="3" placeholder="123" required>
    `;
    pagoDetalles.style.display = 'flex'; // mostrar solo si hay contenido
  } 
  else if (selectPago.value === 'transferencia') {
    pagoDetalles.innerHTML = `
      <div class="transfer-info">
        <h4>🏦 Datos para transferencia bancaria</h4>
        <p><strong>Titular:</strong> Ladrapp S.A.</p>
        <p><strong>Banco:</strong> Banco de la Nación Argentina</p>
        <p><strong>CVU:</strong> 0110000230000045678901</p>
        <p><strong>Alias:</strong> ladrapp.collar.gps</p>
        <p style="color:#666;font-size:15px;margin-top:8px;">
          📧 Recibirás un correo con la confirmación y los pasos a seguir luego de realizar la transferencia.
        </p>
      </div>
    `;
    pagoDetalles.style.display = 'flex';
  }
});

// Enviar el formulario
document.getElementById('form-compra').addEventListener('submit', e => {
  e.preventDefault();

  const nombre = document.getElementById('nombre').value.trim();
  const email = document.getElementById('email').value.trim();
  const direccion = document.getElementById('direccion').value.trim();
  const ciudad = document.getElementById('ciudad').value.trim();
  const pago = selectPago.value;
  const cantidad = parseInt(inputCantidad.value);

  if (!nombre || !email || !direccion || !ciudad || !pago) {
    alert("Por favor completá todos los campos obligatorios.");
    return;
  }

  if (pago === 'tarjeta') {
    const tarjeta = document.getElementById('tarjeta')?.value.trim();
    const venc = document.getElementById('vencimiento')?.value.trim();
    const cvv = document.getElementById('cvv')?.value.trim();

    if (!tarjeta || !venc || !cvv || tarjeta.length < 15 || cvv.length !== 3) {
      alert("Por favor ingresá los datos de la tarjeta correctamente.");
      return;
    }
  }

  const total = cantidad * PRECIO_UNITARIO;
  alert(`✅ ¡Gracias por tu compra, ${nombre}!\n\nTotal: $${total.toLocaleString()} ARS\nMétodo de pago: ${pago}\nTe contactaremos a ${email} para coordinar el envío.`);

  formCompra.classList.add('oculto');
  document.getElementById('form-compra').reset();
  pagoDetalles.innerHTML = '';
});


// === PUBLICACIONES ===
const listaPerdidos = document.getElementById('lista-perdidos');
const listaAdopcion = document.getElementById('lista-adopcion');

const perdidosEjemplo = [
  { nombrePersona: "Sofía", nombrePerro: "Max", descripcion: "Se perdió en Palermo, es marrón con una mancha blanca.", img: "https://placedog.net/400/300?id=1", respuestas: [] },
  { nombrePersona: "Luciano", nombrePerro: "Luna", descripcion: "Desapareció cerca de Caballito. Tiene collar rojo.", img: "https://placedog.net/400/300?id=2", respuestas: [] }
];

const adopcionEjemplo = [
  { nombrePersona: "Micaela", nombrePerro: "Toby", descripcion: "Cachorro juguetón busca familia.", img: "https://placedog.net/400/300?id=3", respuestas: [] },
  { nombrePersona: "Tomás", nombrePerro: "Maya", descripcion: "Rescatada, muy dulce y sociable.", img: "https://placedog.net/400/300?id=4", respuestas: [] }
];

// === LOCAL STORAGE ===
function obtenerPublicaciones(tipo) {
  const data = localStorage.getItem(tipo);
  return data ? JSON.parse(data) : [];
}

function guardarPublicaciones(tipo, publicaciones) {
  localStorage.setItem(tipo, JSON.stringify(publicaciones));
}

// === MOSTRAR PUBLICACIONES ===
function mostrarPublicaciones(lista, contenedor, tipo) {
  contenedor.innerHTML = '';

  if (lista.length === 0) {
    contenedor.innerHTML = '<p style="color:#888">No hay publicaciones todavía.</p>';
    return;
  }

  lista.forEach((perro, index) => {
    const div = document.createElement('div');
    div.classList.add('publicacion');
    div.innerHTML = `
      <h4>🐾 ${perro.nombrePerro || 'Perro sin nombre'}</h4>
      <p><strong>Publicado por:</strong> ${perro.nombrePersona}</p>
      <p>${perro.descripcion}</p>
      ${perro.img ? `<img src="${perro.img}" alt="${perro.nombrePerro}">` : ''}
      <button class="info-btn" data-tipo="${tipo}" data-index="${index}">Responder</button>
      ${perro.respuestas?.length ? `<div class="respuestas"><strong>Respuestas:</strong><ul>${perro.respuestas.map(r => `
        <li>
          ${r.img ? `<img src="${r.img}" style="width:80px;border-radius:10px;margin-right:10px;">` : ''}
          ${r.texto}
        </li>`).join('')}</ul></div>` : ""}
    `;
    contenedor.appendChild(div);
  });
}

function cargarPublicaciones() {
  const perdidosGuardados = obtenerPublicaciones('perdidos');
  const adopcionGuardadas = obtenerPublicaciones('adopcion');
  mostrarPublicaciones(perdidosGuardados.length ? perdidosGuardados : perdidosEjemplo, listaPerdidos, 'perdidos');
  mostrarPublicaciones(adopcionGuardadas.length ? adopcionGuardadas : adopcionEjemplo, listaAdopcion, 'adopcion');
}
cargarPublicaciones();

// === MODAL CREACIÓN ===
const modal = document.createElement('div');
modal.classList.add('modal');
modal.innerHTML = `
  <div class="modal-content">
    <button class="close-button">&times;</button>
    <h3 id="modal-titulo"></h3>
    <form id="modal-form">
      <input type="text" id="nombre" placeholder="Tu nombre" required>
      <input type="email" id="email" placeholder="Tu correo electrónico" required>
      <div id="nombre-perro-group" style="display:none;">
        <input type="text" id="nombrePerro" placeholder="Nombre del perro">
      </div>
      <textarea id="mensaje" placeholder="Mensaje..." required></textarea>
      <input type="file" id="foto" accept="image/*">
      <button type="submit">Publicar</button>
    </form>
  </div>
`;
document.body.appendChild(modal);
const modalForm = modal.querySelector('#modal-form');
const modalTitulo = modal.querySelector('#modal-titulo');
const closeBtn = modal.querySelector('.close-button');

let tipoPublicacion = null;
let tipoRespuesta = null;
let indexRespuesta = null;

function abrirModal(titulo, tipo, tipoResp = null, index = null) {
  modal.classList.add('active');
  modalTitulo.textContent = titulo;
  tipoPublicacion = tipo;
  tipoRespuesta = tipoResp;
  indexRespuesta = index;

  const nombrePerroGroup = document.getElementById('nombre-perro-group');
  nombrePerroGroup.style.display = (tipo === 'perdido' || tipo === 'adopcion') ? 'block' : 'none';
}

function cerrarModal() {
  modal.classList.remove('active');
  modalForm.reset();
}

closeBtn.addEventListener('click', cerrarModal);
window.addEventListener('click', e => { if (e.target === modal) cerrarModal(); });

// === FORMULARIO DEL MODAL ===
modalForm.addEventListener('submit', e => {
  e.preventDefault();

  const nombre = document.getElementById('nombre').value.trim();
  const email = document.getElementById('email').value.trim();
  const mensaje = document.getElementById('mensaje').value.trim();
  const fotoInput = document.getElementById('foto');
  const nombrePerro = document.getElementById('nombrePerro').value.trim();

  if (!nombre || !email || !mensaje) {
    alert("Por favor completá todos los campos obligatorios.");
    return;
  }

  if (tipoPublicacion === 'respuesta') {
    const publicaciones = obtenerPublicaciones(tipoRespuesta);
    const respuesta = { texto: `${nombre} (${email}): ${mensaje}`, img: "" };

    if (fotoInput.files.length > 0) {
      const reader = new FileReader();
      reader.onload = e2 => {
        respuesta.img = e2.target.result;
        publicaciones[indexRespuesta].respuestas.push(respuesta);
        guardarPublicaciones(tipoRespuesta, publicaciones);
        cargarPublicaciones();
      };
      reader.readAsDataURL(fotoInput.files[0]);
    } else {
      publicaciones[indexRespuesta].respuestas.push(respuesta);
      guardarPublicaciones(tipoRespuesta, publicaciones);
      cargarPublicaciones();
    }
  } else {
    const tipo = tipoPublicacion === 'perdido' ? 'perdidos' : 'adopcion';
    const publicaciones = obtenerPublicaciones(tipo);
    const nueva = {
      nombrePersona: nombre,
      nombrePerro,
      descripcion: mensaje,
      img: "",
      respuestas: []
    };

    if (fotoInput.files.length > 0) {
      const reader = new FileReader();
      reader.onload = e2 => {
        nueva.img = e2.target.result;
        publicaciones.push(nueva);
        guardarPublicaciones(tipo, publicaciones);
        cargarPublicaciones();
      };
      reader.readAsDataURL(fotoInput.files[0]);
    } else {
      publicaciones.push(nueva);
      guardarPublicaciones(tipo, publicaciones);
      cargarPublicaciones();
    }
  }

  cerrarModal();
});

// === EVENTOS DE BOTONES ===
document.getElementById('btn-publicar-perdido').addEventListener('click', () => abrirModal('📢 Publicar perro perdido', 'perdido'));
document.getElementById('btn-publicar-adopcion').addEventListener('click', () => abrirModal('🐕 Publicar perro en adopción', 'adopcion'));

document.addEventListener('click', e => {
  if (e.target.classList.contains('info-btn')) {
    const tipo = e.target.dataset.tipo;
    const index = e.target.dataset.index;
    abrirModal('💬 Responder publicación', 'respuesta', tipo, index);
  }
});

// === BOTÓN CONTACTAR EN INICIO ===
const btnIrContactar = document.getElementById('btn-ir-contactar');
if (btnIrContactar) {
  btnIrContactar.addEventListener('click', () => {
    document.querySelectorAll('.seccion').forEach(sec => sec.classList.remove('visible'));
    const collarSec = document.getElementById('collar');
    collarSec.classList.add('visible');
    window.scrollTo({ top: collarSec.offsetTop - 50, behavior: 'smooth' });
  });
}

// === BOTÓN CONTACTAR EN INICIO ===
const btnIrContacto = document.getElementById('btn-ir-contacto');
if (btnIrContacto) {
  btnIrContacto.addEventListener('click', () => {
    document.querySelectorAll('.seccion').forEach(sec => sec.classList.remove('visible'));
    const contactoSec = document.getElementById('contacto');
    contactoSec.classList.add('visible');
    window.scrollTo({ top: contactoSec.offsetTop - 50, behavior: 'smooth' });
  });
}

// === FORMULARIO DE CONTACTO ===
const formContacto = document.getElementById('form-contacto');
if (formContacto) {
  formContacto.addEventListener('submit', e => {
    e.preventDefault();
    const nombre = document.getElementById('nombre-contacto').value.trim();
    const email = document.getElementById('email-contacto').value.trim();
    const mensaje = document.getElementById('mensaje-contacto').value.trim();

    if (!nombre || !email || !mensaje) {
      alert("Por favor completá todos los campos.");
      return;
    }

    alert(`📨 ¡Gracias por tu mensaje, ${nombre}!\nNos contactaremos a ${email} pronto.`);
    formContacto.reset();
  });
}

