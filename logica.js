let fuenteImagenes = [
  './imagen-inicio1.jfif',
  './imagen-inicio2.jfif',
];


let paresEncontrados = 0;
let intentos         = 0;
let urlActual1       = '';
let urlActual2       = '';
let esperando        = false;


function nuevaRonda() {
  if (esperando) return;

  const c1 = document.getElementById('carta-1');
  const c2 = document.getElementById('carta-2');


  c1.classList.remove('es-par', 'no-par', 'volteada');
  c2.classList.remove('es-par', 'no-par', 'volteada');

  const btnPar = document.getElementById('btn-par');
  btnPar.disabled = true;

  const fb = document.getElementById('feedback');
  fb.textContent = '';
  fb.className = '';


  const esPar = Math.random() < 0.5;
  const n = fuenteImagenes.length;

  if (esPar || n < 2) {
    const idx = Math.floor(Math.random() * n);
    urlActual1 = fuenteImagenes[idx];
    urlActual2 = fuenteImagenes[idx];
  } else {
    const idx1 = Math.floor(Math.random() * n);
    let idx2;
    do { idx2 = Math.floor(Math.random() * n); } while (idx2 === idx1);
    urlActual1 = fuenteImagenes[idx1];
    urlActual2 = fuenteImagenes[idx2];
  }

  document.getElementById('img-1').src = urlActual1;
  document.getElementById('img-2').src = urlActual2;

 
  esperando = true;
  setTimeout(() => {
    c1.classList.add('volteada');
    setTimeout(() => {
      c2.classList.add('volteada');
      setTimeout(() => {
        btnPar.disabled = false;
        esperando = false;
      }, 380);
    }, 140);
  }, 180);
}


document.getElementById('btn-par').addEventListener('click', () => {
  if (esperando) return;
  esperando = true;

  const sonIguales = (urlActual1 === urlActual2);
  intentos++;
  document.getElementById('contador-intentos').textContent = intentos;

  const c1     = document.getElementById('carta-1');
  const c2     = document.getElementById('carta-2');
  const fb     = document.getElementById('feedback');
  const btnPar = document.getElementById('btn-par');
  btnPar.disabled = true;

  if (sonIguales) {
    // ¡Par correcto!
    paresEncontrados++;
    document.getElementById('contador-pares').textContent = paresEncontrados;
    c1.classList.add('es-par');
    c2.classList.add('es-par');
    sonido('exito');
    fb.textContent = ' ¡Correcto! Son el mismo personaje';
    fb.className   = 'verde';
  } else {
    // No son par → shake + voltear de vuelta
    c1.classList.add('no-par');
    c2.classList.add('no-par');
    sonido('error');
    fb.textContent = ' No son iguales — se voltean de nuevo';
    fb.className   = 'rojo';

    setTimeout(() => {
      c1.classList.remove('volteada', 'no-par');
      c2.classList.remove('volteada', 'no-par');
    }, 860);
  }

  // Siguiente ronda
  setTimeout(() => {
    esperando = false;
    nuevaRonda();
  }, 1600);
});

/* ═══ CARGAR DESDE API ═══ */
document.getElementById('btn-api').addEventListener('click', async () => {
  const btn = document.getElementById('btn-api');
  btn.disabled = true;
  document.getElementById('spinner').style.display = 'block';

  try {
    const paginas = await Promise.all(
      [1, 2, 3, 4].map(p =>
        fetch(`https://www.demonslayer-api.com/api/v1/characters?page=${p}`).then(r => r.json())
      )
    );
    const personajes = paginas.flatMap(r => r.content || []);
    const conImg = personajes.filter(p => p.img && p.img.startsWith('http'));

    if (conImg.length === 0) throw new Error('Sin imágenes');

    // Sobreescribir fuente con URLs remotas
    fuenteImagenes = conImg.map(p => p.img);

    document.getElementById('spinner').style.display = 'none';
    btn.disabled = false;
    btn.textContent = 'Recargar desde API';

    nuevaRonda();
  } catch (e) {
    document.getElementById('spinner').style.display = 'none';
    btn.disabled = false;
    btn.textContent = ' Error — usando imágenes locales';
    setTimeout(() => { btn.textContent = 'Cargar imágenes desde API Demon Slayer'; }, 3000);
  }
});

/* ═══ AUTH ═══ */
function registrarse() {
  const u   = document.getElementById('reg-usuario').value.trim();
  const p   = document.getElementById('reg-contrasena').value.trim();
  const err = document.getElementById('error-registro');
  if (!u || !p) { err.textContent = 'Por favor llena todo'; return; }
  if (localStorage.getItem('usr_' + u)) { err.textContent = 'Ese usuario ya existe'; return; }
  localStorage.setItem('usr_' + u, p);
  err.className   = 'ok-msg';
  err.textContent = '¡Cuenta creada! Inicia sesión';
  setTimeout(mostrarLogin, 1400);
}

function iniciarSesion() {
  const u   = document.getElementById('input-usuario').value.trim();
  const p   = document.getElementById('input-contrasena').value.trim();
  const err = document.getElementById('error-login');
  if (!u || !p) { err.textContent = 'Por favor llena todo'; return; }
  const guardada = localStorage.getItem('usr_' + u);
  if (!guardada)      { err.textContent = 'Ese usuario no existe'; return; }
  if (p !== guardada) { err.textContent = 'Contraseña incorrecta'; return; }
  localStorage.setItem('sesion_activa', u);
  entrarAlJuego(u);
}

function cerrarSesion() {
  localStorage.removeItem('sesion_activa');
  document.getElementById('pantalla-juego').style.display = 'none';
  document.getElementById('pantalla-login').style.display = 'flex';
  mostrarLogin();
}

function mostrarLogin() {
  document.getElementById('formulario-login').style.display = 'block';
  document.getElementById('formulario-registro').style.display = 'none';
}
function mostrarRegistro() {
  document.getElementById('formulario-login').style.display = 'none';
  document.getElementById('formulario-registro').style.display = 'block';
}

function entrarAlJuego(usuario) {
  document.getElementById('pantalla-login').style.display = 'none';
  document.getElementById('pantalla-juego').style.display = 'block';
  document.getElementById('bienvenida').textContent = 'Bienvenido/a, ' + usuario;
  nuevaRonda();
}

/* ═══ GATO: cerrar ojos al escribir contraseña ═══ */
const gato = document.getElementById('gato-login');
['input-contrasena', 'reg-contrasena'].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('focus', () => gato.classList.add('cerrar'));
  el.addEventListener('blur',  () => gato.classList.remove('cerrar'));
});

/* ═══ SONIDOS ═══ */
function sonido(tipo) {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.connect(vol); vol.connect(ctx.destination);
    if (tipo === 'exito') { osc.frequency.value = 520; vol.gain.value = 0.14; }
    else                  { osc.frequency.value = 140; vol.gain.value = 0.14; }
    osc.start(); osc.stop(ctx.currentTime + 0.28);
  } catch(e) {}
}

/* ═══ EVENTOS ═══ */
document.getElementById('btn-login').addEventListener('click', iniciarSesion);
document.getElementById('btn-registro').addEventListener('click', registrarse);
document.getElementById('btn-cerrar-sesion').addEventListener('click', cerrarSesion);
document.getElementById('ir-registro').addEventListener('click', mostrarRegistro);
document.getElementById('ir-login').addEventListener('click', mostrarLogin);

// Sesión persistida
const sesionActiva = localStorage.getItem('sesion_activa');
if (sesionActiva) entrarAlJuego(sesionActiva);