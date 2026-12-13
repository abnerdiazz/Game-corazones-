/* ═══════════════════════════════════════════════
   NIVELES Y MENSAJES  (aquí puede cambiar todo)
   meta        = corazones por atrapar en el nivel
   intervalo   = milisegundos entre corazón y corazón (más alto = más lento)
   duracion    = tiempo que tarda un corazón en cruzar (más alto = más lento)
═══════════════════════════════════════════════ */
const NIVELES = [
  { meta: 10, intervalo: 950, intervaloMin: 800, duracionMin: 3800, duracionExtra: 1000,
    gif: "carta1",
    titulo: "¡Nivel 1 superado! 💗",
    carta: [
      "Mi prinsheshita,",
      "¡Lo logró! Atrapó los primeros 10 corazones, y cada uno de ellos lleva un pedacito de lo mucho que la amo.",
      "Este es solo el comienzo de nuestra pequeña aventura. Gracias por tomarse el tiempo de jugar conmigo, aunque nos separen los kilómetros; hace que mi día sea mucho más bonito.",
      "Prepárese, que en el siguiente nivel habrá más corazones esperando por usted. 💕"
    ] },
  { meta: 20, intervalo: 800, intervaloMin: 650, duracionMin: 3400, duracionExtra: 900,
    gif: "carta2",
    titulo: "¡Nivel 2 superado! 💖",
    carta: [
      "Wao mami que pro esh,",
      "¡Qué bien lo hace! Ya lleva 20 corazones atrapados en este nivel, y eso me demuestra la paciencia y el cariño que usted pone en todo lo que hace.",
      "Cada vez que pienso en usted me da una sonrisa enorme. Es mi calma en los días difíciles, mi risa favorita y el mejor regalo que me ha dado la vida.",
      "Solo falta un nivel más para llegar a su sorpresa. ¡Ánimo, mi princesa! 🧸"
    ] },
  { meta: 30, intervalo: 700, intervaloMin: 560, duracionMin: 3100, duracionExtra: 800 }
];

const CARTA_FINAL = [
  "Mi muñequita hermosha,",
  "Si llegó hasta aquí es porque atrapó cada uno de los corazones que le envié, y quiero que sepa que todos llevan un pedacito de lo mucho que la amo y la adoro.",
  "Aunque hoy nos separen los kilómetros, no hay un solo día en que usted no esté en mis pensamientos. Es lo primero que recuerdo al despertar y lo último que imagino antes de dormir. Gracias por su paciencia, por su cariño y por amarme tal como soy.",
  "Usted es una personita muy linda y especial, y me hace inmensamente feliz tenerla en mi vida. Pronto la distancia será solo una historia que contaremos juntos, y mientras tanto le mando todo mi amor en cada uno de estos corazones.",
  "La amo con todo mi corazón mi bebita linda de papi. 💗"
];

class Game {
    constructor() {
        this.svg = document.getElementById('game');
        this.scoreEl = document.getElementById('score');
        this.livesContainer = document.getElementById('lives-container');
        this.winMessageEl = document.getElementById('win-message');
        this.winOverlay = document.getElementById('win-overlay');
        this.gameOverScreenEl = document.getElementById('game-over-screen');
        this.finalScoreInfoEl = document.getElementById('final-score-info');
        
        this.startScreen = document.getElementById('start-screen');
        this.startButton = document.getElementById('start-button');
        this.restartGameButton = document.getElementById('restart-game-button');

        this.heartSymbolId = '#heart';
        this.lifeHeartSymbolId = '#life-heart';

        this.hearts = [];
        this.confettiPieces = [];
        this.score = 0;
        this.level = 0;
        this.remainingLives = 3;
        this.gameOver = true;
        
        this.loop = this.loop.bind(this);
        this.startGame = this.startGame.bind(this);
        this.resetGame = this.resetGame.bind(this);
        
        this.startButton.addEventListener('click', this.startGame);
        this.restartGameButton.addEventListener('click', () => this.resetGame(true));
        document.getElementById('letter-replay').addEventListener('click', () => this.resetGame(false));
        document.getElementById('letter-next').addEventListener('click', () => this.siguienteNivel());
        document.getElementById('letter-close').addEventListener('click', () => this.volverAlInicio());
    }

    startGame() {
        this.startScreen.style.display = 'none';
        this.startNewGameRound();
    }

    
    
    resetGame(mantenerNivel) {
        if (mantenerNivel !== true) this.level = 0;
        
        this.hearts.forEach(heart => heart.el.remove());
        this.hearts = [];

        this.restartGameButton.style.display = 'none';
        this.gameOverScreenEl.setAttribute('visibility', 'hidden');
        this.winMessageEl.setAttribute('visibility', 'hidden');
        this.ocultarCarta();

        this.scoreEl.setAttribute('visibility', 'visible');
        this.livesContainer.setAttribute('visibility', 'visible');

        this.confettiPieces.forEach(p => p.el.remove());
        this.confettiPieces = [];

        this.score = 0;
        this.remainingLives = 3;
        
        this.startNewGameRound();
    }
    
    startNewGameRound() {
        this.gameOver = false;
        this.gameStartTime = performance.now();
        this.updateScore();
        this.updateLives();
        this.startSpawning();
        requestAnimationFrame(this.loop);
    }

    endGame(isWin) {
        this.gameOver = true;
        clearTimeout(this.spawnTimer);

        this.hearts.forEach(heart => heart.el.remove());
        this.hearts = [];

        if (isWin) {
            this.scoreEl.setAttribute('visibility', 'hidden');
            this.livesContainer.setAttribute('visibility', 'hidden');
            this.winMessageEl.setAttribute('visibility', 'visible');
            this.startConfettiAnimation();
            setTimeout(() => this.mostrarCarta(true), 1200);
        } else {
            this.restartGameButton.textContent = 'Reintentar nivel ' + (this.level + 1);
            this.gameOverScreenEl.setAttribute('visibility', 'visible');
            this.finalScoreInfoEl.textContent = `Puntuación: ${this.score}`;
        }
        
        this.restartGameButton.style.display = isWin ? 'none' : 'block';
    }

    nivelCompletado() {
        this.gameOver = true;
        clearTimeout(this.spawnTimer);
        this.hearts.forEach(heart => heart.el.remove());
        this.hearts = [];
        this.startConfettiAnimation();
        setTimeout(() => this.mostrarCarta(false), 900);
    }

    siguienteNivel() {
        this.ocultarCarta();
        this.confettiPieces.forEach(p => p.el.remove());
        this.confettiPieces = [];
        this.level++;
        this.score = 0;
        this.remainingLives = 3;
        this.startNewGameRound();
    }

    mostrarCarta(esFinal) {
        const N = NIVELES[this.level];
        document.getElementById('letter-title').textContent = esFinal ? 'Para usted 💌' : N.titulo;
        const parrafos = esFinal ? CARTA_FINAL : N.carta;
        const cont = document.getElementById('letter-text');
        cont.innerHTML = '';
        parrafos.forEach((t, i) => {
            const p = document.createElement('p');
            p.textContent = t;
            if (esFinal && i === parrafos.length - 1) { /* última línea */ }
            cont.appendChild(p);
        });
        if (esFinal) {
            const f = document.createElement('p');
            f.className = 'letter-sign';
            f.textContent = 'Con todo mi amor';
            cont.appendChild(f);
        }
        document.getElementById('letter-next').style.display = esFinal ? 'none' : '';
        document.getElementById('letter-replay').style.display = 'none';
        document.getElementById('letter-close').style.display = 'none';
        document.querySelector('.letter-actions').style.display = esFinal ? 'none' : 'flex';
        document.getElementById('scratch-section').style.display = esFinal ? 'block' : 'none';
        cargarGif(esFinal ? 'carta' : N.gif);
        armarMarco();
        this.winOverlay.classList.remove('show');
        void this.winOverlay.offsetWidth;
        this.winOverlay.classList.add('show');
        this.winOverlay.setAttribute('aria-hidden', 'false');
        document.getElementById('letter-body').scrollTop = 0;
        if (esFinal) iniciarRasca();
    }

    ocultarCarta() {
        this.winOverlay.classList.remove('show');
        this.winOverlay.setAttribute('aria-hidden', 'true');
    }

    volverAlInicio() {
        this.level = 0;
        this.ocultarCarta();
        this.hearts.forEach(heart => heart.el.remove());
        this.hearts = [];
        this.confettiPieces.forEach(p => p.el.remove());
        this.confettiPieces = [];
        this.winMessageEl.setAttribute('visibility', 'hidden');
        this.scoreEl.setAttribute('visibility', 'visible');
        this.livesContainer.setAttribute('visibility', 'visible');
        this.score = 0;
        this.remainingLives = 3;
        this.updateScore();
        this.updateLives();
        music.pause();
        music.currentTime = 0;
        this.startScreen.style.display = 'flex';
    }

    startSpawning() {
        if (this.gameOver) { if (this.spawnTimer) clearTimeout(this.spawnTimer); return; }
        const gameTimeSeconds = (performance.now() - this.gameStartTime) / 1000;
        const N = NIVELES[this.level];
        const currentInterval = Math.max(N.intervaloMin, N.intervalo - Math.floor(gameTimeSeconds / 8) * 50);
        this.spawnHeart();
        this.spawnTimer = setTimeout(() => this.startSpawning(), currentInterval);
    }

    spawnHeart() {
        if (this.gameOver) return;
        const startX = Math.random() * 350 + 25;
        const endX = Math.random() * 350 + 25;
        const peakY = 150 + Math.random() * 100;
        const heart = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        heart.setAttribute('href', this.heartSymbolId);
        heart.setAttribute('class', 'heart');
        heart.setAttribute('width', '100');
        heart.setAttribute('height', '70');
        heart.setAttribute('x', startX);
        heart.setAttribute('y', 680);
        this.svg.appendChild(heart);
        const heartObj = { el: heart, startX, endX, startY: 680, peakY, startTime: performance.now(), duration: NIVELES[this.level].duracionMin + Math.random() * NIVELES[this.level].duracionExtra, clicked: false, upwardSpeed: -10, reachedBottom: false };
        heart.addEventListener('pointerdown', () => {
            if (!this.gameOver && !heartObj.clicked) {
                this.score += 1;
                this.updateScore();
                heartObj.clicked = true;
                if (this.score >= NIVELES[this.level].meta) {
                    if (this.level < NIVELES.length - 1) this.nivelCompletado(); else this.endGame(true);
                }
            }
        });
        this.hearts.push(heartObj);
    }

    updateScore() { this.scoreEl.textContent = 'Nv' + (this.level + 1) + ' ' + this.score.toString().padStart(2, '0') + '/' + NIVELES[this.level].meta; }

    updateLives() {
        while (this.livesContainer.firstChild) { this.livesContainer.removeChild(this.livesContainer.firstChild); }
        for (let i = 0; i < this.remainingLives; i++) {
            const lifeHeart = document.createElementNS('http://www.w3.org/2000/svg', 'use');
            lifeHeart.setAttribute('href', this.lifeHeartSymbolId);
            lifeHeart.setAttribute('width', '30');
            lifeHeart.setAttribute('height', '30');
            lifeHeart.setAttribute('x', 410 - i * 35);
            lifeHeart.setAttribute('y', 22);
            this.livesContainer.appendChild(lifeHeart);
        }
    }

    startConfettiAnimation() {
        const colors = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#ffeb3b', '#ffc107', '#ff9800', '#4caf50', '#00bcd4', '#ff5722', '#795548'];
        const confettiCount = 150;
        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('span');
            const size = Math.random() * 10 + 5;
            const fallDuration = Math.random() * 3 + 2;
            const delay = Math.random() * 5;
            confetti.style.position = 'fixed';
            confetti.style.width = `${size}px`;
            confetti.style.height = `${size}px`;
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.borderRadius = '50%';
            confetti.style.zIndex = '100';
            confetti.style.opacity = '0';
            confetti.style.left = `${Math.random() * window.innerWidth}px`;
            confetti.style.top = `${-50}px`;
            confetti.style.transition = `top ${fallDuration}s ${delay}s linear, opacity 0.5s ${delay}s ease-in`;
            document.body.appendChild(confetti);
            this.confettiPieces.push({ el: confetti });
            setTimeout(() => {
                confetti.style.top = `${window.innerHeight + 50}px`;
                confetti.style.opacity = '1';
                setTimeout(() => { confetti.remove(); }, (fallDuration + delay + 1) * 1000);
            }, 50);
        }
    }

    loop(timestamp) {
        if (this.gameOver) return;
        this.hearts = this.hearts.filter(heart => {
            const t = (timestamp - heart.startTime) / heart.duration;
            if (heart.clicked) {
                const newY = parseFloat(heart.el.getAttribute('y')) + heart.upwardSpeed;
                heart.el.setAttribute('y', newY);
                heart.el.setAttribute('pointer-events', 'none');
                if (newY < -80) { heart.el.remove(); return false; }
            } else {
                if (t > 1) {
                    if (!heart.reachedBottom) {
                        this.remainingLives--;
                        this.updateLives();
                        if (this.remainingLives <= 0) { this.endGame(false); }
                        heart.reachedBottom = true;
                    }
                    heart.el.remove();
                    return false;
                }
                const x = heart.startX + (heart.endX - heart.startX) * t;
                const y = heart.startY - (4 * t * (1 - t)) * (heart.startY - heart.peakY);
                heart.el.setAttribute('x', x);
                heart.el.setAttribute('y', y);
            }
            return true;
        });
        requestAnimationFrame(this.loop);
    }
}


const music = document.getElementById("bg-music");
music.volume = 0.3;

const startBtn = document.getElementById("start-button");

startBtn.addEventListener("click", () => {
  music.play().catch(() => {});
});
document.getElementById("letter-replay").addEventListener("click", () => {
  music.play().catch(() => {});
});

/* marco de corazones de la carta */
function armarMarco() {
  const letter = document.getElementById("letter");
  const poner = (sel, largo) => {
    const tira = letter.querySelector(sel);
    tira.innerHTML = "";
    const n = Math.max(3, Math.floor((largo - 8) / 28));
    for (let i = 0; i < n; i++) { const h = document.createElement("b"); h.textContent = "💗"; tira.appendChild(h); }
  };
  const w = letter.clientWidth, h = letter.clientHeight;
  poner(".hf-t", w); poner(".hf-b", w); poner(".hf-l", h - 56); poner(".hf-r", h - 56);
}

/* GIF de cada carta: busca el archivo por nombre (gif, png, jpg, jpeg, webp, jfif)
   nivel 1 → carta1 · nivel 2 → carta2 · carta final (nivel 3) → carta        */
const cacheGif = {};
async function cargarGif(base) {
  const img = document.getElementById("letter-gif");
  img.classList.remove("missing");
  if (cacheGif[base] === undefined) {
    cacheGif[base] = null;
    for (const ext of ["gif", "png", "jpg", "jpeg", "webp", "jfif"]) {
      const url = base + "." + ext;
      const ok = await new Promise(r => { const t = new Image(); t.onload = () => r(true); t.onerror = () => r(false); t.src = url; });
      if (ok) { cacheGif[base] = url; break; }
    }
  }
  if (cacheGif[base]) img.src = cacheGif[base]; else { img.removeAttribute("src"); img.classList.add("missing"); }
}

/* ═══════════════════════════════════════════════
   RASCA Y DESCUBRE  (foto: nosotros.jpg / .png / .jpeg / .webp / .gif)
═══════════════════════════════════════════════ */
let fotoUrl = null;
async function cargarFoto() {
  if (fotoUrl) return fotoUrl;
  for (const ext of ["jpg", "jpeg", "png", "webp", "gif", "jfif"]) {
    const url = "nosotros." + ext;
    const ok = await new Promise(r => { const t = new Image(); t.onload = () => r(true); t.onerror = () => r(false); t.src = url; });
    if (ok) { fotoUrl = url; return url; }
  }
  /* provisional: se verá hasta que agregue nosotros.jpg */
  const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'><rect width='400' height='500' fill='#ffd3e8'/><text x='200' y='250' font-size='120' text-anchor='middle'>💗</text><text x='200' y='340' font-size='26' font-family='Arial' fill='#a0004f' text-anchor='middle'>Aquí irá nuestra foto</text><text x='200' y='376' font-size='20' font-family='Arial' fill='#a0004f' text-anchor='middle'>(nosotros.jpg)</text></svg>";
  fotoUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  return fotoUrl;
}

function dibujarCubierta(ctx, w, h) {
  /* oro base */
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#b8860b"); g.addColorStop(.25, "#ffd700"); g.addColorStop(.5, "#fff3a6");
  g.addColorStop(.75, "#d4a017"); g.addColorStop(1, "#a9770a");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  /* arrugas: triángulos claros y oscuros */
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * w, y = Math.random() * h, r = 18 + Math.random() * 60;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - .5) * r * 2, y + (Math.random() - .5) * r * 2);
    ctx.lineTo(x + (Math.random() - .5) * r * 2, y + (Math.random() - .5) * r * 2);
    ctx.closePath();
    ctx.fillStyle = Math.random() < .5 ? "rgba(255,255,255,.22)" : "rgba(110,70,0,.2)";
    ctx.fill();
  }
  ctx.lineCap = "round";
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * w, y = Math.random() * h, a = Math.random() * Math.PI * 2, l = 12 + Math.random() * 50;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    ctx.strokeStyle = Math.random() < .5 ? "rgba(255,255,255,.55)" : "rgba(90,55,0,.4)";
    ctx.lineWidth = .6 + Math.random() * 1.2; ctx.stroke();
  }
  /* brillos */
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = "rgba(255,255,255," + (.3 + Math.random() * .5) + ")";
    ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 2.2, 0, 7); ctx.fill();
  }
  /* texto */
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "700 " + Math.round(w * .09) + "px Georgia, serif";
  ctx.fillStyle = "rgba(90,55,0,.55)"; ctx.fillText("✨ Rasque aquí ✨", w / 2 + 1, h / 2 + 2);
  ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fillText("✨ Rasque aquí ✨", w / 2, h / 2);
  ctx.font = Math.round(w * .16) + "px serif"; ctx.fillText("💗", w / 2, h / 2 - w * .2);
}

async function iniciarRasca() {
  const wrap = document.getElementById("scratch-wrap");
  const canvas = document.getElementById("scratch-canvas");
  const flash = document.getElementById("scratch-flash");
  const url = await cargarFoto();
  document.getElementById("scratch-photo").src = url;
  document.getElementById("zoom-img").src = url;
  canvas.classList.remove("done");
  flash.classList.remove("go");
  document.getElementById("photo-zoom").classList.remove("show");

  const dpr = window.devicePixelRatio || 1;
  const w = wrap.clientWidth, h = wrap.clientHeight;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  dibujarCubierta(ctx, w, h);

  let rascando = false, ultimo = null, terminado = false, revisado = 0;
  const pos = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * (w / r.width), y: (e.clientY - r.top) * (h / r.height) }; };
  const rasca = p => {
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = Math.max(26, w * .1); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo((ultimo || p).x, (ultimo || p).y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ultimo = p;
    const ahora = Date.now();
    if (ahora - revisado > 180) { revisado = ahora; revisar(); }
  };
  const revisar = () => {
    if (terminado) return;
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let claros = 0, total = 0;
    for (let i = 3; i < d.length; i += 4 * 37) { total++; if (d[i] < 128) claros++; }
    if (claros / total > 0.5) descubrir();
  };
  const descubrir = () => {
    if (terminado) return;
    terminado = true;
    canvas.classList.add("done");
    flash.classList.add("go");
    setTimeout(() => {
      const z = document.getElementById("photo-zoom");
      z.classList.remove("show"); void z.offsetWidth;
      z.classList.add("show"); z.setAttribute("aria-hidden", "false");
    }, 900);
  };
  canvas.onpointerdown = e => { if (terminado) return; rascando = true; ultimo = null; canvas.setPointerCapture(e.pointerId); rasca(pos(e)); e.preventDefault(); };
  canvas.onpointermove = e => { if (rascando && !terminado) { rasca(pos(e)); e.preventDefault(); } };
  const fin = () => { rascando = false; ultimo = null; revisar(); };
  canvas.onpointerup = fin; canvas.onpointercancel = fin;
}

document.getElementById("zoom-close").addEventListener("click", () => {
  const z = document.getElementById("photo-zoom");
  z.classList.remove("show"); z.setAttribute("aria-hidden", "true");
  game.volverAlInicio();
});

const game = new Game();

/* ═══════════════════════════════════════════════
   SIN ZOOM: ni pellizco, ni doble toque, ni Ctrl + rueda
═══════════════════════════════════════════════ */
(function bloquearZoom() {
  const parar = e => e.preventDefault();
  ["gesturestart", "gesturechange", "gestureend"].forEach(n => document.addEventListener(n, parar, { passive: false }));
  document.addEventListener("touchmove", e => { if (e.touches.length > 1 || (e.scale && e.scale !== 1)) e.preventDefault(); }, { passive: false });
  document.addEventListener("touchstart", e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  let ultimoToque = 0;
  document.addEventListener("touchend", e => {
    const ahora = Date.now();
    if (ahora - ultimoToque < 350 && !e.target.closest("button, canvas, .heart")) e.preventDefault();
    ultimoToque = ahora;
  }, { passive: false });
  document.addEventListener("wheel", e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && ["+", "-", "=", "0"].includes(e.key)) e.preventDefault();
  });
})();
