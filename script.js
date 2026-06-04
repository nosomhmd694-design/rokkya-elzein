// ============================================================
//  CANVAS SETUP
// ============================================================
const galaxyCanvas  = document.getElementById('galaxy');
const gCtx          = galaxyCanvas.getContext('2d');
const confettiCanvas= document.getElementById('confetti');
const cCtx          = confettiCanvas.getContext('2d');
const trailCanvas   = document.getElementById('cursor-trail');
const tCtx          = trailCanvas.getContext('2d');

function resizeAll() {
  [galaxyCanvas, confettiCanvas, trailCanvas].forEach(c => {
    c.width  = window.innerWidth;
    c.height = window.innerHeight;
  });
}
resizeAll();
window.addEventListener('resize', () => { resizeAll(); initStars(); });

// ============================================================
//  TOUCH / MOUSE DETECTION
// ============================================================
const isTouchDevice = () => window.matchMedia('(hover: none)').matches || navigator.maxTouchPoints > 0;

// ============================================================
//  CUSTOM CURSOR (desktop only)
// ============================================================
const cursor = document.createElement('div');
cursor.className = 'custom-cursor';
document.body.appendChild(cursor);

const trail = [];
let mouseX = 0, mouseY = 0;

if (!isTouchDevice()) {
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
    trail.push({ x: mouseX, y: mouseY, alpha: 1, r: Math.random() * 4 + 2 });
    if (trail.length > 25) trail.shift();
  });
}

function drawTrail() {
  tCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
  if (isTouchDevice()) return;
  trail.forEach((p, i) => {
    p.alpha -= 0.04;
    if (p.alpha <= 0) return;
    tCtx.save();
    tCtx.globalAlpha = p.alpha;
    tCtx.fillStyle = i % 2 === 0 ? '#ffd700' : '#ff69b4';
    tCtx.shadowBlur  = 8;
    tCtx.shadowColor = tCtx.fillStyle;
    tCtx.beginPath();
    tCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    tCtx.fill();
    tCtx.restore();
  });
}

// ============================================================
//  CLICK / TOUCH RIPPLE + MINI BURST
// ============================================================
const ripple = document.getElementById('clickRipple');

function triggerRippleAt(x, y) {
  ripple.style.left = x + 'px';
  ripple.style.top  = y + 'px';
  ripple.classList.remove('active');
  void ripple.offsetWidth;
  ripple.classList.add('active');
  miniBurst(x, y, 18);
}

document.addEventListener('click', e => triggerRippleAt(e.clientX, e.clientY));

// Touch support — fire on touchend
document.addEventListener('touchend', e => {
  const t = e.changedTouches[0];
  if (t) triggerRippleAt(t.clientX, t.clientY);
}, { passive: true });

// ============================================================
//  GALAXY — stars, nebula, shooting stars
// ============================================================
const STAR_COUNT = 250;
const stars = [];

function initStars() {
  stars.length = 0;
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * galaxyCanvas.width,
      y: Math.random() * galaxyCanvas.height,
      r: Math.random() * 1.8 + 0.2,
      alpha: Math.random(),
      dA: (Math.random() * 0.009 + 0.002) * (Math.random() < 0.5 ? 1 : -1),
      color: ['#ffffff','#ffd7ff','#d7f0ff','#fffbd7','#ffd700'][Math.floor(Math.random()*5)]
    });
  }
}
initStars();

const shooters = [];
function spawnShooter() {
  shooters.push({
    x: Math.random() * galaxyCanvas.width,
    y: Math.random() * galaxyCanvas.height * 0.4,
    len: Math.random() * 130 + 60,
    speed: Math.random() * 9 + 6,
    angle: Math.PI/4 + (Math.random()-0.5)*0.5,
    alpha: 1, life: 0
  });
}
setInterval(spawnShooter, 2000);

const nebulas = [
  { x:0.12, y:0.18, r:0.28, c:'rgba(110,0,180,0.14)' },
  { x:0.78, y:0.3,  r:0.24, c:'rgba(255,0,100,0.10)' },
  { x:0.42, y:0.7,  r:0.32, c:'rgba(0,180,255,0.09)' },
  { x:0.88, y:0.72, r:0.20, c:'rgba(255,200,0,0.08)' },
  { x:0.3,  y:0.5,  r:0.18, c:'rgba(200,0,255,0.07)' },
];

function drawGalaxy() {
  const W = galaxyCanvas.width, H = galaxyCanvas.height;
  gCtx.clearRect(0,0,W,H);

  // Deep space BG
  const bg = gCtx.createRadialGradient(W/2,H/2,0, W/2,H/2, Math.max(W,H)*0.9);
  bg.addColorStop(0,   '#08001a');
  bg.addColorStop(0.5, '#04000e');
  bg.addColorStop(1,   '#000000');
  gCtx.fillStyle = bg;
  gCtx.fillRect(0,0,W,H);

  // Nebulas
  nebulas.forEach(n => {
    const g = gCtx.createRadialGradient(n.x*W,n.y*H,0, n.x*W,n.y*H, n.r*Math.max(W,H));
    g.addColorStop(0, n.c);
    g.addColorStop(1, 'transparent');
    gCtx.fillStyle = g;
    gCtx.fillRect(0,0,W,H);
  });

  // Stars
  stars.forEach(s => {
    s.alpha += s.dA;
    if (s.alpha>=1)   { s.alpha=1;   s.dA*=-1; }
    if (s.alpha<=0.1) { s.alpha=0.1; s.dA*=-1; }
    gCtx.save();
    gCtx.globalAlpha = s.alpha;
    gCtx.fillStyle   = s.color;
    gCtx.shadowBlur  = 5;
    gCtx.shadowColor = s.color;
    gCtx.beginPath();
    gCtx.arc(s.x, s.y, s.r, 0, Math.PI*2);
    gCtx.fill();
    gCtx.restore();
  });

  // Shooting stars
  for (let i = shooters.length-1; i>=0; i--) {
    const s = shooters[i];
    s.life++;
    s.x += Math.cos(s.angle) * s.speed;
    s.y += Math.sin(s.angle) * s.speed;
    s.alpha = Math.max(0, 1 - s.life/28);

    const tail = gCtx.createLinearGradient(
      s.x, s.y,
      s.x - Math.cos(s.angle)*s.len,
      s.y - Math.sin(s.angle)*s.len
    );
    tail.addColorStop(0, `rgba(255,255,240,${s.alpha})`);
    tail.addColorStop(0.4, `rgba(255,220,180,${s.alpha*0.5})`);
    tail.addColorStop(1, 'transparent');

    gCtx.save();
    gCtx.strokeStyle = tail;
    gCtx.lineWidth = 2.5;
    gCtx.lineCap = 'round';
    gCtx.beginPath();
    gCtx.moveTo(s.x, s.y);
    gCtx.lineTo(s.x - Math.cos(s.angle)*s.len, s.y - Math.sin(s.angle)*s.len);
    gCtx.stroke();
    gCtx.restore();

    if (s.alpha<=0) shooters.splice(i,1);
  }
}

// ============================================================
//  CONFETTI PARTICLES
// ============================================================
const COLORS = ['#ffd700','#ff69b4','#c77dff','#00e5ff','#ff006e','#69ff47','#ffea00','#ea80fc','#18ffff','#fff'];
const SHAPES = ['circle','rect','star','heart','diamond'];

class Particle {
  constructor(x, y, burst=false, firework=false) {
    this.x = x ?? Math.random()*confettiCanvas.width;
    this.y = y ?? -12;
    this.color = COLORS[Math.floor(Math.random()*COLORS.length)];
    this.shape = SHAPES[Math.floor(Math.random()*SHAPES.length)];
    this.size  = Math.random()*12 + 4;
    this.vx    = burst ? (Math.random()-0.5)*20 : (Math.random()-0.5)*2.5;
    this.vy    = burst ? (Math.random()-0.5)*20-5 : Math.random()*3.5+1;
    if (firework) { this.vy = (Math.random()-0.5)*22; this.vx = (Math.random()-0.5)*22; }
    this.gravity = firework ? 0.08 : 0.13;
    this.rot  = Math.random()*360;
    this.rotV = (Math.random()-0.5)*10;
    this.alpha= 1;
    this.fade = firework ? 0.016 : burst ? 0.012 : 0.005;
    this.glow = burst || firework;
  }
  update() {
    this.x += this.vx; this.y += this.vy;
    this.vy += this.gravity;
    this.vx *= 0.99;
    this.rot += this.rotV;
    this.alpha = Math.max(0, this.alpha-this.fade);
  }
  draw() {
    cCtx.save();
    cCtx.globalAlpha = this.alpha;
    cCtx.fillStyle   = this.color;
    if (this.glow) { cCtx.shadowBlur=10; cCtx.shadowColor=this.color; }
    cCtx.translate(this.x, this.y);
    cCtx.rotate(this.rot*Math.PI/180);

    switch(this.shape) {
      case 'circle':
        cCtx.beginPath(); cCtx.arc(0,0,this.size/2,0,Math.PI*2); cCtx.fill(); break;
      case 'rect':
        cCtx.fillRect(-this.size/2,-this.size*0.3,this.size,this.size*0.6); break;
      case 'star':
        drawStar(cCtx,0,0,5,this.size/2,this.size/4); cCtx.fill(); break;
      case 'heart':
        drawHeart(cCtx,this.size*0.5); cCtx.fill(); break;
      case 'diamond':
        cCtx.beginPath();
        cCtx.moveTo(0,-this.size/2); cCtx.lineTo(this.size/3,0);
        cCtx.lineTo(0,this.size/2);  cCtx.lineTo(-this.size/3,0);
        cCtx.closePath(); cCtx.fill(); break;
    }
    cCtx.restore();
  }
  isDead() { return this.alpha<=0 || this.y>confettiCanvas.height+30; }
}

function drawStar(ctx,cx,cy,n,outer,inner) {
  let a=-Math.PI/2; const step=Math.PI/n;
  ctx.beginPath();
  for(let i=0;i<n*2;i++){
    const r=i%2===0?outer:inner;
    ctx.lineTo(cx+Math.cos(a)*r, cy+Math.sin(a)*r);
    a+=step;
  }
  ctx.closePath();
}
function drawHeart(ctx,s) {
  ctx.beginPath();
  ctx.moveTo(0,-s*0.3);
  ctx.bezierCurveTo(s*0.8,-s, s*1.2,s*0.3, 0,s);
  ctx.bezierCurveTo(-s*1.2,s*0.3,-s*0.8,-s, 0,-s*0.3);
  ctx.closePath();
}

let particles = [];
let raining = false;
function startRain() { raining=true; }
function spawnRain() {
  if (raining && particles.length < 200)
    particles.push(new Particle());
}
function burst(x,y,count=140) {
  for(let i=0;i<count;i++) particles.push(new Particle(x,y,true));
}
function miniBurst(x,y,count=18) {
  for(let i=0;i<count;i++) particles.push(new Particle(x,y,true));
}

// ============================================================
//  FIREWORKS
// ============================================================
function launchFirework() {
  const x = Math.random()*confettiCanvas.width;
  const y = Math.random()*confettiCanvas.height*0.5;
  const count = 80 + Math.floor(Math.random()*60);
  for(let i=0;i<count;i++) particles.push(new Particle(x,y,false,true));
}

// ============================================================
//  TYPING EFFECT for name
// ============================================================
const name = 'Rokkya';
let typedIndex = 0;
const typedEl  = document.getElementById('typedName');
const blinkEl  = document.querySelector('.cursor-blink');

function typeName() {
  if (typedIndex <= name.length) {
    typedEl.textContent = name.substring(0, typedIndex);
    typedIndex++;
    setTimeout(typeName, 120);
  } else {
    blinkEl.style.display = 'none';
  }
}
setTimeout(typeName, 400);

// ============================================================
//  PHOTO SPARKLES
// ============================================================
function initPhotoSparkles() {
  const container = document.getElementById('photoSparkles');
  if (!container) return;
  container.innerHTML = '';
  for (let i=0; i<12; i++) {
    const dot = document.createElement('div');
    dot.className = 'sparkle-dot';
    dot.style.left  = Math.random()*90 + '%';
    dot.style.top   = Math.random()*90 + '%';
    dot.style.width = dot.style.height = (Math.random()*5+3)+'px';
    dot.style.animationDelay = Math.random()*2+'s';
    dot.style.animationDuration = (Math.random()*1+1)+'s';
    dot.style.background = ['#fff','#ffd700','#ff69b4','#c77dff'][Math.floor(Math.random()*4)];
    container.appendChild(dot);
  }
}
initPhotoSparkles();

// ============================================================
//  POPUP CONFETTI (CSS dots inside popup)
// ============================================================
function fillPopupConfetti() {
  const c = document.getElementById('popupConfetti');
  if (!c) return;
  c.innerHTML = '';
  for (let i=0; i<20; i++) {
    const d = document.createElement('div');
    d.style.cssText = `
      position:absolute;
      width:${Math.random()*8+4}px;
      height:${Math.random()*8+4}px;
      border-radius:50%;
      background:${COLORS[Math.floor(Math.random()*COLORS.length)]};
      left:${Math.random()*100}%;
      top:${Math.random()*100}%;
      animation: sparklePop ${(Math.random()*1+0.8).toFixed(1)}s ease-in-out ${(Math.random()*1).toFixed(1)}s infinite;
      opacity:0;
    `;
    c.appendChild(d);
  }
}

// ============================================================
//  WEB AUDIO — Birthday tune
// ============================================================
let audioCtx = null;
let musicPlaying = false;
let musicNodes = [];

function playBirthdayMusic() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  // Happy Birthday notes (frequency, duration in beats)
  const notes = [
    [261.63,0.5],[261.63,0.5],[293.66,1],[261.63,1],[349.23,1],[329.63,2],
    [261.63,0.5],[261.63,0.5],[293.66,1],[261.63,1],[392.00,1],[349.23,2],
    [261.63,0.5],[261.63,0.5],[523.25,1],[440.00,1],[349.23,1],[329.63,1],[293.66,2],
    [466.16,0.5],[466.16,0.5],[440.00,1],[349.23,1],[392.00,1],[349.23,2]
  ];

  let time = audioCtx.currentTime + 0.1;
  const bpm = 200;
  const beat = 60/bpm;

  musicNodes = [];
  notes.forEach(([freq, dur]) => {
    const osc   = audioCtx.createOscillator();
    const gain  = audioCtx.createGain();
    const osc2  = audioCtx.createOscillator();
    const gain2 = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.3, time+0.04);
    gain.gain.setValueAtTime(0.3, time + dur*beat - 0.06);
    gain.gain.linearRampToValueAtTime(0, time + dur*beat);

    // Harmony
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq*1.5, time);
    gain2.gain.setValueAtTime(0, time);
    gain2.gain.linearRampToValueAtTime(0.1, time+0.04);
    gain2.gain.linearRampToValueAtTime(0, time + dur*beat);

    osc.connect(gain);   gain.connect(audioCtx.destination);
    osc2.connect(gain2); gain2.connect(audioCtx.destination);
    osc.start(time);  osc.stop(time + dur*beat);
    osc2.start(time); osc2.stop(time + dur*beat);
    musicNodes.push(osc, osc2);
    time += dur * beat;
  });
  musicPlaying = true;
  document.getElementById('soundBtn').classList.add('playing');

  // Auto-stop after song ends
  setTimeout(() => {
    musicPlaying = false;
    document.getElementById('soundBtn').classList.remove('playing');
    document.getElementById('soundBtn').textContent = '🎵';
  }, (time - audioCtx.currentTime) * 1000 + 200);
}

function stopMusic() {
  musicNodes.forEach(n => { try { n.stop(); } catch(e){} });
  musicNodes = [];
  musicPlaying = false;
  document.getElementById('soundBtn').classList.remove('playing');
}

document.getElementById('soundBtn').addEventListener('click', () => {
  if (musicPlaying) {
    stopMusic();
    document.getElementById('soundBtn').textContent = '🎵';
  } else {
    document.getElementById('soundBtn').textContent = '🔊';
    playBirthdayMusic();
    // small burst on music play
    burst(confettiCanvas.width/2, confettiCanvas.height/2, 60);
  }
});

// ============================================================
//  WISH BUTTON
// ============================================================
document.getElementById('wishBtn').addEventListener('click', function() {
  const r = this.getBoundingClientRect();
  const cx = r.left + r.width/2;
  const cy = r.top  + r.height/2;

  // Big bursts
  burst(cx, cy, 180);
  setTimeout(()=>burst(confettiCanvas.width*0.05, confettiCanvas.height*0.5, 80), 150);
  setTimeout(()=>burst(confettiCanvas.width*0.95, confettiCanvas.height*0.5, 80), 300);
  setTimeout(()=>burst(confettiCanvas.width*0.5,  confettiCanvas.height*0.05, 100), 450);
  setTimeout(()=>burst(confettiCanvas.width*0.25, confettiCanvas.height*0.95, 70), 600);
  setTimeout(()=>burst(confettiCanvas.width*0.75, confettiCanvas.height*0.95, 70), 750);

  // Fireworks sequence
  [800,1100,1400,1700,2000,2300,2600].forEach(t =>
    setTimeout(launchFirework, t)
  );

  // Play music on wish
  if (!musicPlaying) {
    setTimeout(playBirthdayMusic, 200);
    document.getElementById('soundBtn').textContent = '🔊';
  }

  // Show popup
  setTimeout(()=>{
    fillPopupConfetti();
    document.getElementById('wishOverlay').classList.add('active');
  }, 800);

  // Shake
  document.querySelector('.scene').classList.add('shake');
  setTimeout(()=>document.querySelector('.scene').classList.remove('shake'), 600);
});

function closeWish() {
  document.getElementById('wishOverlay').classList.remove('active');
  burst(confettiCanvas.width/2, confettiCanvas.height/2, 220);
  setTimeout(launchFirework, 200);
  setTimeout(launchFirework, 500);
}

// ============================================================
//  CAKE click — extra surprise
// ============================================================
document.getElementById('cake').addEventListener('click', () => {
  const cake = document.getElementById('cake');
  const r = cake.getBoundingClientRect();
  burst(r.left+r.width/2, r.top+r.height/2, 80);
  launchFirework();
});

// ============================================================
//  MAIN LOOP
// ============================================================
function loop() {
  gCtx.clearRect(0,0,galaxyCanvas.width,galaxyCanvas.height);
  cCtx.clearRect(0,0,confettiCanvas.width,confettiCanvas.height);

  drawGalaxy();
  drawTrail();
  spawnRain();

  particles = particles.filter(p=>!p.isDead());
  particles.forEach(p=>{p.update();p.draw();});

  requestAnimationFrame(loop);
}

// ============================================================
//  BOOT
// ============================================================
startRain();
loop();

window.addEventListener('load', ()=>{
  setTimeout(()=>{
    burst(confettiCanvas.width*0.5, confettiCanvas.height*0.35, 100);
    burst(confettiCanvas.width*0.15,confettiCanvas.height*0.5, 50);
    burst(confettiCanvas.width*0.85,confettiCanvas.height*0.5, 50);
    launchFirework();
    setTimeout(launchFirework, 600);
  }, 800);
});
