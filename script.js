/**
 * CONECTA SALUD - Lógica completa de las 3 pantallas + Validación + Modales
 */

let modoAuthActual = 'login';
let iaHabilitada = false;
let notificacionesActivas = false;

/* ==========================================================================
   1. NAVEGACIÓN ENTRE PANTALLAS
========================================================================== */
function navegarA(idPantalla) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  const destino = document.getElementById(idPantalla);
  if (destino) {
    destino.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Actualizar pestaña activa en el menú superior
  document.querySelectorAll('.nav-pill').forEach((btn) => btn.classList.remove('active'));
  if (idPantalla === 'pantalla-1') document.getElementById('nav-p1').classList.add('active');
  if (idPantalla === 'pantalla-2') document.getElementById('nav-p2').classList.add('active');
  if (idPantalla === 'pantalla-3') document.getElementById('nav-p3').classList.add('active');
}

/* ==========================================================================
   2. PANTALLA 3: CALENDARIO SEMANAL, CHAT DE VOZ Y NOTIFICACIONES
========================================================================== */
// Hacer clic en una celda vacía del calendario permite agendar ahí directamente
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.slot-cell').forEach((celda) => {
    celda.addEventListener('click', function (e) {
      if (e.target !== this) return; // Evita disparar si se hizo clic en un evento existente
      const dia = this.dataset.dia;
      const hora = this.dataset.hora;
      abrirModalNuevaCitaCalendario(dia, hora);
    });
  });
});

function verDetalleEvento(titulo, dia, horario) {
  abrirModal(
    `📅 Detalle de ${titulo}`,
    `
      <p>Esta actividad ya está confirmada en tu agenda semanal:</p>
      <div class="modal-summary">
        <p><strong>Actividad:</strong> ${titulo}</p>
        <p><strong>Día:</strong> ${dia}</p>
        <p><strong>Bloque horario:</strong> ${horario}</p>
        <p><strong>Estado:</strong> Confirmado ✓</p>
      </div>
    `
  );
}

// Modal para el botón "REGISTRAR CITA" de Pantalla 3 (con validación)
function abrirModalNuevaCitaCalendario(diaPreseleccionado = 'Viernes', horaPreseleccionada = '6:00 - 12:00') {
  abrirModal(
    'Registrar Cita en Calendario',
    `
      <div class="form-group">
        <label for="cal-tipo">Tipo de actividad médica</label>
        <select id="cal-tipo">
          <option value="CITA MÉDICA">CITA MÉDICA</option>
          <option value="ANÁLISIS">ANÁLISIS</option>
          <option value="CIRUGÍA">CIRUGÍA</option>
        </select>
      </div>
      <div class="form-group">
        <label for="cal-dia">Día de la semana</label>
        <select id="cal-dia">
          ${['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']
            .map((d) => `<option value="${d}" ${d === diaPreseleccionado ? 'selected' : ''}>${d}</option>`)
            .join('')}
        </select>
      </div>
      <div class="form-group">
        <label for="cal-hora">Bloque horario</label>
        <select id="cal-hora">
          ${['00:00 - 6:00', '6:00 - 12:00', '12:00 - 18:00', '18:00 - 24:00']
            .map((h) => `<option value="${h}" ${h === horaPreseleccionada ? 'selected' : ''}>${h}</option>`)
            .join('')}
        </select>
      </div>
      <small class="error-msg" id="error-cal-modal"></small>
    `,
    `
      <button type="button" class="btn btn-back" onclick="cerrarModal()">Cancelar</button>
      <button type="button" class="btn btn-primary" onclick="guardarCitaEnCalendario()">Confirmar Cita</button>
    `
  );
}

function guardarCitaEnCalendario() {
  const tipo = document.getElementById('cal-tipo').value;
  const dia = document.getElementById('cal-dia').value;
  const hora = document.getElementById('cal-hora').value;

  const celda = document.querySelector(`.slot-cell[data-dia="${dia}"][data-hora="${hora}"]`);
  if (!celda) return;

  if (celda.children.length > 0) {
    document.getElementById('error-cal-modal').textContent = 'Ya existe una actividad en ese horario. Elige otro bloque.';
    return;
  }

  let claseColor = 'event-cita';
  if (tipo === 'CIRUGÍA') claseColor = 'event-cirugia';
  if (tipo === 'ANÁLISIS') claseColor = 'event-analisis';

  const btnEvento = document.createElement('button');
  btnEvento.type = 'button';
  btnEvento.className = `event-pill ${claseColor}`;
  btnEvento.textContent = tipo;
  btnEvento.onclick = () => verDetalleEvento(tipo, dia, hora);
  celda.appendChild(btnEvento);

  abrirModal(
    '✅ Cita registrada en tu calendario',
    `
      <p>Tu horario ha sido actualizado correctamente.</p>
      <div class="modal-summary">
        <p><strong>Servicio:</strong> ${tipo}</p>
        <p><strong>Día:</strong> ${dia}</p>
        <p><strong>Horario:</strong> ${hora}</p>
      </div>
    `
  );
}

// Simulación interactiva del botón "CHAT DE VOZ" (Segmento con poco tiempo laboral)
function activarChatVoz() {
  abrirModal(
    '🎙️ Asistente de Voz Rápido',
    `
      <p style="margin-bottom:0.75rem;">Habla o elige un comando rápido para agendar sin perder tiempo:</p>
      <div style="display:flex; flex-direction:column; gap:0.6rem;">
        <button type="button" class="btn btn-outline" onclick="ejecutarComandoVoz('CITA MÉDICA', 'Viernes', '18:00 - 24:00')">
          🗣️ "Agendar cita médica el Viernes por la noche"
        </button>
        <button type="button" class="btn btn-outline" onclick="ejecutarComandoVoz('ANÁLISIS', 'Sábado', '6:00 - 12:00')">
          🗣️ "Programar análisis el Sábado en la mañana"
        </button>
      </div>
    `
  );
}

function ejecutarComandoVoz(tipo, dia, hora) {
  const celda = document.querySelector(`.slot-cell[data-dia="${dia}"][data-hora="${hora}"]`);
  if (celda && celda.children.length === 0) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'event-pill event-cita';
    btn.textContent = tipo;
    btn.onclick = () => verDetalleEvento(tipo, dia, hora);
    celda.appendChild(btn);
  }

  abrirModal(
    '✅ Comando de voz procesado',
    `
      <p>Se agregó automáticamente al calendario:</p>
      <div class="modal-summary">
        <p><strong>Actividad:</strong> ${tipo}</p>
        <p><strong>Día y hora:</strong> ${dia} (${hora})</p>
      </div>
    `
  );
}

// Botón "HABILITAR NOTIFICACIONES"
function toggleNotificaciones() {
  notificacionesActivas = !notificacionesActivas;
  const btn = document.getElementById('btn-notificaciones');

  if (notificacionesActivas) {
    btn.classList.add('enabled');
    btn.innerHTML = '🔔 NOTIFICACIONES HABILITADAS ✓';
    abrirModal(
      '🔔 Recordatorios activados',
      '<p>Te enviaremos alertas <strong>24 horas y 2 horas antes</strong> de cada cita médica para que no olvides tus compromisos entre tus responsabilidades laborales.</p>'
    );
  } else {
    btn.classList.remove('enabled');
    btn.innerHTML = '🔔 HABILITAR NOTIFICACIONES';
  }
}

/* ==========================================================================
   3. PANTALLA 2: GESTIÓN DE GRUPO FAMILIAR
========================================================================== */
function toggleIA() {
  iaHabilitada = !iaHabilitada;
  const btnIa = document.getElementById('btn-ia');
  const bannerIa = document.getElementById('banner-ia');

  btnIa.classList.toggle('active', iaHabilitada);
  btnIa.textContent = iaHabilitada ? 'IA Habilitada ✓' : 'Habilitar IA ✨';
  bannerIa.classList.toggle('hidden', !iaHabilitada);
  actualizarVistaPrevia();
}

function actualizarVistaPrevia() {
  const actividades = Array.from(document.querySelectorAll('input[name="actividad"]:checked')).map((cb) => cb.value);
  const miembro = document.getElementById('select-miembro').value;
  const boxVacio = document.getElementById('preview-vacio');
  const boxLleno = document.getElementById('preview-lleno');

  if (actividades.length === 0 && !miembro) {
    boxVacio.classList.remove('hidden');
    boxLleno.classList.add('hidden');
    return;
  }

  boxVacio.classList.add('hidden');
  boxLleno.classList.remove('hidden');

  const tagsHTML = actividades.length > 0
    ? actividades.map((act) => `<span class="preview-tag">${act}</span>`).join('')
    : '<span style="color:#486581;">Ninguna seleccionada aún</span>';

  boxLleno.innerHTML = `
    <h4 style="color:#086788; margin-bottom:0.5rem;">Resumen en tiempo real</h4>
    <p style="margin-bottom:0.5rem;"><strong>Paciente asignado:</strong> ${miembro || 'Por seleccionar'}</p>
    <p style="margin-bottom:0.4rem;"><strong>Servicios marcados:</strong></p>
    <div>${tagsHTML}</div>
  `;
}

function validarYRegistrarGrupo() {
  const errorAct = document.getElementById('error-actividad');
  const errorMiembro = document.getElementById('error-miembro');
  const selectMiembro = document.getElementById('select-miembro');

  errorAct.textContent = '';
  errorMiembro.textContent = '';
  selectMiembro.classList.remove('input-error');

  const actividades = Array.from(document.querySelectorAll('input[name="actividad"]:checked')).map((cb) => cb.value);
  const miembro = selectMiembro.value;
  let esValido = true;

  if (actividades.length === 0) {
    errorAct.textContent = 'Marca al menos una actividad (Cita Médica, Análisis o Cirugía).';
    esValido = false;
  }
  if (!miembro) {
    errorMiembro.textContent = 'Selecciona a qué miembro del grupo corresponde.';
    selectMiembro.classList.add('input-error');
    esValido = false;
  }
  if (!esValido) return;

  abrirModal(
    '✅ ¡Actividad registrada para el grupo!',
    `
      <p>La solicitud quedó guardada sin necesidad de repetir la operación.</p>
      <div class="modal-summary">
        <p><strong>Miembro:</strong> ${miembro}</p>
        <p><strong>Actividades:</strong> ${actividades.join(', ')}</p>
      </div>
    `
  );
}

function abrirModalAgregar() {
  abrirModal(
    'Agregar Administrador',
    `
      <div class="form-group">
        <label for="nuevo-admin">Nombre del familiar</label>
        <input type="text" id="nuevo-admin" placeholder="Ej. Elena">
        <small class="error-msg" id="error-nuevo-admin"></small>
      </div>
    `,
    `
      <button type="button" class="btn btn-back" onclick="cerrarModal()">Cancelar</button>
      <button type="button" class="btn btn-primary" onclick="guardarAdmin()">Agregar</button>
    `
  );
}

function guardarAdmin() {
  const nombre = document.getElementById('nuevo-admin').value.trim();
  if (nombre.length < 2) {
    document.getElementById('error-nuevo-admin').textContent = 'Ingresa un nombre válido.';
    return;
  }
  const span = document.createElement('span');
  span.className = 'person-chip admin-chip';
  span.textContent = `✚ ${nombre}`;
  const lista = document.getElementById('lista-admins');
  lista.insertBefore(span, lista.lastElementChild);

  const opt = document.createElement('option');
  opt.value = `${nombre} (Admin)`;
  opt.textContent = `${nombre} (Admin)`;
  document.getElementById('select-miembro').appendChild(opt);
  cerrarModal();
}

function abrirModalAyuda() {
  abrirModal(
    'Ayuda · Gestión de Grupo',
    '<p>Selecciona una o varias actividades, elige al familiar en el desplegable <strong>Miembro</strong> y pulsa <strong>REGISTRAR</strong>.</p>'
  );
}

/* ==========================================================================
   4. PANTALLA DE ACCESO (VALIDACIÓN DE FORMULARIO)
========================================================================== */
function abrirAuth(modo) {
  modoAuthActual = modo;
  actualizarVistaAuth();
  limpiarErroresAuth();
  navegarA('pantalla-auth');
}

function alternarModoAuth() {
  modoAuthActual = modoAuthActual === 'login' ? 'registro' : 'login';
  actualizarVistaAuth();
  limpiarErroresAuth();
}

function actualizarVistaAuth() {
  const esReg = modoAuthActual === 'registro';
  document.getElementById('titulo-auth').textContent = esReg ? 'Registrarse en Conecta Salud' : 'Iniciar sesión';
  document.getElementById('grupo-nombre').classList.toggle('hidden', !esReg);
  document.getElementById('texto-switch').textContent = esReg ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?';
  document.getElementById('btn-switch-auth').textContent = esReg ? 'Inicia sesión' : 'Regístrate aquí';
}

function limpiarErroresAuth() {
  document.getElementById('auth-alert').classList.add('hidden');
  document.querySelectorAll('#form-auth .error-msg').forEach((el) => (el.textContent = ''));
  document.querySelectorAll('#form-auth input').forEach((el) => el.classList.remove('input-error'));
}

document.getElementById('form-auth').addEventListener('submit', function (e) {
  e.preventDefault();
  limpiarErroresAuth();

  const nombreInput = document.getElementById('input-nombre');
  const correoInput = document.getElementById('input-correo');
  const passInput = document.getElementById('input-password');
  let esValido = true;

  if (modoAuthActual === 'registro' && nombreInput.value.trim().length < 3) {
    nombreInput.classList.add('input-error');
    document.getElementById('error-nombre').textContent = 'Escribe tu nombre completo (mínimo 3 letras).';
    esValido = false;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoInput.value.trim())) {
    correoInput.classList.add('input-error');
    document.getElementById('error-correo').textContent = 'Ingresa un correo electrónico válido.';
    esValido = false;
  }

  if (passInput.value.trim().length < 6) {
    passInput.classList.add('input-error');
    document.getElementById('error-password').textContent = 'La contraseña debe tener al menos 6 caracteres.';
    esValido = false;
  }

  if (!esValido) {
    const alerta = document.getElementById('auth-alert');
    alerta.textContent = 'Por favor corrige los campos marcados en rojo.';
    alerta.classList.remove('hidden');
    return;
  }

  const destino = document.getElementById('select-destino').value;
  navegarA(destino);
});

/* ==========================================================================
   5. MODAL DE CONFIRMACIÓN
========================================================================== */
function abrirModal(titulo, contenidoHTML, botonesHTML = null) {
  document.getElementById('modal-titulo').textContent = titulo;
  document.getElementById('modal-cuerpo').innerHTML = contenidoHTML;
  document.getElementById('modal-footer').innerHTML = botonesHTML ||
    `<button type="button" class="btn btn-primary" onclick="cerrarModal()">Cerrar</button>`;
  document.getElementById('modal-overlay').classList.remove('hidden');
}

function cerrarModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

document.getElementById('modal-overlay').addEventListener('click', function (e) {
  if (e.target === this) cerrarModal();
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') cerrarModal();
});