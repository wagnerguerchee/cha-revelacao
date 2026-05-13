// ===================== GAME ENGINE & LOGIC =====================
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
console.log("🎮 Chá Revelação v2.0 - Sistema de Times Carregado!");

// === PERSONALIZE AQUI ===
const TEXTO_INICIAL = 'CHÁ REVELAÇÃO'; 
const TEXTO_CASAL   = 'Vem aí um novo membro na família!'; 
// ========================

// Game State
let state = 'START'; // START, PLAY, REVEALING, REVEALED
let selectionStep = 'GENDER'; // GENDER, TEAM
let secretGender = null; // 'boy' or 'girl'
let frame = 0;
let score = 0;
let heartBeat = 0; // for pulsing heart

// Team Selection
const TEAMS = {
  palmeiras: { name: 'Palmeirense', colors: { shirt: '#006437', shorts: '#ffffff', hat: '#4caf50', socks: '#006437' } },
  flamengo:  { name: 'Flamenguista', colors: { shirt: '#c62828', shorts: '#111111', hat: '#b71c1c', socks: '#111111' } },
  atletico:  { name: 'Atleticano', colors: { shirt: '#d32f2f', shorts: '#000000', hat: '#000000', socks: '#d32f2f' } },
  coritiba:  { name: 'Coxa-Branca', colors: { shirt: '#1b5e20', shorts: '#ffffff', hat: '#2e7d32', socks: '#1b5e20' } },
  gremio:    { name: 'Gremista', colors: { shirt: '#1e88e5', shorts: '#000000', hat: '#1976d2', socks: '#1e88e5' } },
  inter:     { name: 'Colorado', colors: { shirt: '#e53935', shorts: '#ffffff', hat: '#c62828', socks: '#e53935' } },
  corinthians:{ name: 'Corinthiano', colors: { shirt: '#ffffff', shorts: '#000000', hat: '#111111', socks: '#ffffff' } },
  saopaulo:  { name: 'São Paulino', colors: { shirt: '#ffffff', shorts: '#ffffff', hat: '#c62828', socks: '#000000' } },
  santos:    { name: 'Santista', colors: { shirt: '#ffffff', shorts: '#ffffff', hat: '#000000', socks: '#ffffff' } },
  cruzeiro:  { name: 'Cruzeirense', colors: { shirt: '#1565c0', shorts: '#ffffff', hat: '#0d47a1', socks: '#1565c0' } },
  atleticomg:{ name: 'Atleticano (Galo)', colors: { shirt: '#111111', shorts: '#000000', hat: '#ffffff', socks: '#111111' } },
  vasco:     { name: 'Vascaíno', colors: { shirt: '#000000', shorts: '#ffffff', hat: '#d32f2f', socks: '#000000' } },
  botafogo:  { name: 'Botafoguense', colors: { shirt: '#111111', shorts: '#000000', hat: '#000000', socks: '#ffffff' } },
  bahia:     { name: 'Baiano', colors: { shirt: '#1565c0', shorts: '#ffffff', hat: '#d32f2f', socks: '#ffffff' } },
  fortaleza: { name: 'Fortalezense', colors: { shirt: '#d32f2f', shorts: '#ffffff', hat: '#1565c0', socks: '#ffffff' } }
};
const teamKeys = Object.keys(TEAMS);
let selectedTeamIndex = 0;
let selectedTeamKey = 'palmeiras';

// Camera
let camX = 0;

// Input
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  // Prevent scrolling
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
  
  // Fullscreen shortcut
  if(e.code === 'KeyG') window.toggleFullScreen();
});
window.addEventListener('keyup', e => keys[e.code] = false);

// Player
const player = {
  x: 100, y: GROUND_Y - 40, w: 26, h: 40,
  vx: 0, vy: 0, speed: 4, jumpForce: -13,
  grounded: false, dir: 1, timer: 0
};

// Particles (for coins, enemies, and reveal)
let particles = [];

// Level Data
let platforms = [];
let coins = [];
let boxes = [];
let enemies = [];
let balloons = [];
let stars = [];
let clouds = [];

function resetGame() {
  player.x = 100; player.y = GROUND_Y - 40;
  player.vx = 0; player.vy = 0;
  score = 0; camX = 0; frame = 0;
  particles = [];
  platforms = buildPlatforms();
  coins = buildCoins();
  boxes = buildBoxes();
  enemies = buildEnemies();
  balloons = buildBalloons();
  stars = buildStars();
  clouds = buildClouds();
  FLAG.triggered = false;
  state = 'PLAY';
  startMusic();
}

function spawnParticles(x, y, color, count, speedScale=1) {
  for(let i=0; i<count; i++) {
    particles.push({
      x, y,
      vx: (Math.random()-0.5)*10*speedScale,
      vy: (Math.random()-0.5)*10*speedScale - 2,
      r: Math.random()*4 + 2,
      color,
      life: 1.0, decay: 0.02 + Math.random()*0.02
    });
  }
}

// AABB Collision
function rectCollide(r1, r2) {
  return r1.x < r2.x+r2.w && r1.x+r1.w > r2.x &&
         r1.y < r2.y+r2.h && r1.y+r1.h > r2.y;
}

function update() {
  frame++;
  
  if (state === 'START') {
    if (selectionStep === 'GENDER') {
      if (keys['KeyM']) { secretGender = 'boy'; selectionStep = 'TEAM'; delete keys['KeyM']; }
      if (keys['KeyF']) { secretGender = 'girl'; selectionStep = 'TEAM'; delete keys['KeyF']; }
    } else if (selectionStep === 'TEAM') {
      if (keys['ArrowLeft'] || keys['KeyA']) {
        selectedTeamIndex = (selectedTeamIndex - 1 + teamKeys.length) % teamKeys.length;
        selectedTeamKey = teamKeys[selectedTeamIndex];
        delete keys['ArrowLeft']; delete keys['KeyA'];
      }
      if (keys['ArrowRight'] || keys['KeyD']) {
        selectedTeamIndex = (selectedTeamIndex + 1) % teamKeys.length;
        selectedTeamKey = teamKeys[selectedTeamIndex];
        delete keys['ArrowRight']; delete keys['KeyD'];
      }
      if (keys['Enter'] || keys['Space']) {
        resetGame();
        getAC().resume();
        delete keys['Enter']; delete keys['Space'];
      }
      if (keys['Escape']) { selectionStep = 'GENDER'; delete keys['Escape']; }
    }
    return;
  }
  
  if (state === 'REVEALED') return;

  if (state === 'REVEALING') {
    // Just update particles and balloons
    balloons.forEach(b => {
      b.y -= b.speed * 40;
      b.wobble += 0.05;
    });
    updateParticles();
    return;
  }

  // ==== PLAY STATE ====
  
  // Player horizontal movement
  if (keys['ArrowLeft'] || keys['KeyA']) { player.vx = -player.speed; player.dir = -1; player.timer++; }
  else if (keys['ArrowRight'] || keys['KeyD']) { player.vx = player.speed; player.dir = 1; player.timer++; }
  else { player.vx = 0; player.timer = 0; }

  // Jump
  if ((keys['ArrowUp'] || keys['Space'] || keys['KeyW']) && player.grounded) {
    player.vy = player.jumpForce;
    player.grounded = false;
    sfxJump();
  }

  // Gravity
  player.vy += 0.6;
  if (player.vy > 12) player.vy = 12;

  // Move X & Collide
  player.x += player.vx;
  // Block left edge
  if (player.x < 0) player.x = 0;
  
  for (let p of platforms) {
    if (rectCollide(player, p)) {
      if (player.vx > 0) player.x = p.x - player.w;
      else if (player.vx < 0) player.x = p.x + p.w;
    }
  }

  // Move Y & Collide
  player.y += player.vy;
  player.grounded = false;
  
  for (let p of platforms) {
    if (rectCollide(player, p)) {
      if (player.vy > 0) { // falling
        player.y = p.y - player.h;
        player.vy = 0;
        player.grounded = true;
      } else if (player.vy < 0) { // hitting head
        player.y = p.y + p.h;
        player.vy = 0;
      }
    }
  }
  
  // Boxes - trollagem: soltam azul OU rosa aleatório para confundir!
  for (let b of boxes) {
    let bx = {x: b.x, y: b.y, w: 32, h: 32};
    if (rectCollide(player, bx)) {
      if (player.vy < 0 && player.y > b.y + 16) { // hit from below
        player.y = b.y + 32; player.vy = 0;
        if (!b.hit) {
          b.hit = true;
          sfxBox();
          // Trollagem: cor ALEATÓRIA para confundir a plateia!
          const trickColor = (Math.random() > 0.5) ? '#4fc3f7' : '#f48fb1';
          spawnParticles(b.x+16, b.y, trickColor, 20, 1.5);
          spawnParticles(b.x+16, b.y, '#fff', 8);
          if (b.type === 'star') { score+=10; } else { score+=5; }
          sfxCoin();
        }
      } else if (player.vy > 0 && player.y < b.y) {
        player.y = b.y - player.h; player.vy = 0; player.grounded = true;
      } else if (player.vx > 0) {
        player.x = b.x - player.w;
      } else if (player.vx < 0) {
        player.x = b.x + 32;
      }
    }
  }

  // Collectibles (mamadeiras/chupetas)
  for (let c of coins) {
    if (!c.collected && rectCollide(player, {x: c.x, y: c.y, w: 22, h: 24})) {
      c.collected = true;
      score += 1;
      sfxCoin();
      spawnParticles(c.x+11, c.y+12, '#ce93d8', 6);
      spawnParticles(c.x+11, c.y+12, '#fff', 4);
    }
  }

  // Enemies
  for (let e of enemies) {
    if (!e.alive) continue;
    // Patrol
    e.x += e.vx;
    if (e.x < e.patrol[0]) { e.x = e.patrol[0]; e.vx *= -1; }
    if (e.x > e.patrol[1]) { e.x = e.patrol[1]; e.vx *= -1; }

    if (rectCollide(player, e)) {
      if (player.vy > 0 && player.y < e.y + 10) {
        // Stomp
        e.alive = false;
        player.vy = -7;
        score += 10;
        sfxStomp();
        spawnParticles(e.x+e.w/2, e.y+e.h/2, '#888', 10);
      } else {
        // Hurt
        sfxHurt();
        resetGame(); // Simple restart on death
        return;
      }
    }
  }

  // Pits
  if (player.y > H + 100) {
    sfxHurt();
    resetGame();
    return;
  }

  // Camera follow
  const targetCamX = player.x - W / 3;
  camX += (targetCamX - camX) * 0.1;
  if (camX < 0) camX = 0;
  if (camX > LEVEL_W - W) camX = LEVEL_W - W;

  // Flag & End
  if (!FLAG.triggered && rectCollide(player, FLAG)) {
    FLAG.triggered = true;
    startRevealSequence();
  }

  // Decorative updates
  clouds.forEach(c => {
    c.x -= c.speed;
    if(c.x < -200) c.x = LEVEL_W + 200;
  });
  balloons.forEach(b => b.wobble += b.speed);
  
  updateParticles();
}

function updateParticles() {
  for (let i=particles.length-1; i>=0; i--) {
    let p = particles[i];
    p.x += p.vx; p.y += p.vy;
    p.vy += 0.2; // gravity
    p.life -= p.decay;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

let revealTimer = 0;
function startRevealSequence() {
  state = 'REVEALING';
  revealTimer = 0;
  heartBeat = 0;
  startSuspenseMusic();
  player.vx = 0; player.vy = 0;

  setTimeout(() => {
    stopSuspenseMusic();
    state = 'REVEALED';
    frame = 0; // reset frame for animations
    const mainColor = secretGender === 'boy' ? '#4fc3f7' : '#f48fb1';
    const secColor  = secretGender === 'boy' ? '#0288d1' : '#e91e8c';
    sfxReveal(secretGender);
    // Massive explosion of the reveal color
    for(let i=0; i<14; i++) {
      setTimeout(() => {
        spawnParticles(camX + W/2 + (Math.random()-0.5)*500, H/2 + (Math.random()-0.5)*250, mainColor, 80, 2.5);
        spawnParticles(camX + W/2, H/2, secColor, 20, 3);
        spawnParticles(camX + W/2, H/2, '#fff', 15, 2);
      }, i * 180);
    }
  }, 6000); // 6 seconds of heart suspense
}


// ===================== DRAWING =====================

function draw() {
  ctx.fillStyle = '#6ab8f7'; // Sky
  ctx.fillRect(0, 0, W, H);

  // Darken if revealing
  if (state === 'REVEALING') {
    let alpha = Math.min((frame % 300) / 150, 0.8);
    ctx.fillStyle = `rgba(0,0,30,${alpha})`;
    ctx.fillRect(0,0,W,H);
  } else if (state === 'REVEALED') {
    ctx.fillStyle = `rgba(0,0,30,0.85)`;
    ctx.fillRect(0,0,W,H);
  }

  ctx.save();
  ctx.translate(-camX, 0);

  // Stars (parallax)
  ctx.fillStyle = '#fff';
  stars.forEach(s => {
    let px = s.x + camX * 0.8;
    ctx.globalAlpha = 0.5 + Math.sin(frame*0.05 + s.blink)*0.5;
    ctx.beginPath(); ctx.arc(px, s.y, s.r, 0, Math.PI*2); ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Clouds (parallax)
  ctx.fillStyle = '#fff';
  clouds.forEach(c => {
    let px = c.x + camX * 0.5;
    ctx.beginPath(); ctx.arc(px, c.y, c.w/2, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(px-c.w/3, c.y+10, c.w/3, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(px+c.w/3, c.y+10, c.w/3, 0, Math.PI*2); ctx.fill();
  });

  // Balloons
  balloons.forEach(b => {
    ctx.fillStyle = b.color;
    let bx = b.x + Math.sin(b.wobble)*20;
    ctx.beginPath(); ctx.ellipse(bx, b.y, 12, 16, 0, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(bx, b.y+16); ctx.lineTo(bx+Math.sin(b.wobble+2)*10, b.y+40); ctx.stroke();
  });

  // Platforms
  platforms.forEach(p => {
    if (p.x + p.w < camX || p.x > camX + W) return; // culling
    if (p.type === 'ground') {
      ctx.fillStyle = '#4caf50'; ctx.fillRect(p.x, p.y, p.w, 20); // grass
      ctx.fillStyle = '#795548'; ctx.fillRect(p.x, p.y+20, p.w, p.h-20); // dirt
    } else {
      ctx.fillStyle = '#ff9800'; ctx.fillRect(p.x, p.y, p.w, p.h); // floating
      ctx.fillStyle = '#f57c00'; ctx.fillRect(p.x, p.y+p.h-4, p.w, 4);
    }
  });

  // Boxes
  boxes.forEach(b => {
    if (b.x + 32 < camX || b.x > camX + W) return;
    ctx.fillStyle = b.hit ? '#8d6e63' : '#ffeb3b';
    ctx.fillRect(b.x, b.y, 32, 32);
    ctx.fillStyle = '#000';
    ctx.strokeRect(b.x, b.y, 32, 32);
    if (!b.hit) {
      ctx.fillStyle = '#f57f17';
      ctx.font = '20px "Press Start 2P"';
      ctx.fillText('?', b.x + 8, b.y + 26);
    }
  });

  // Collectibles: mamadeiras e chupetas alternadas
  coins.forEach((c, idx) => {
    if (c.collected || c.x + 24 < camX || c.x > camX + W) return;
    const cx = c.x, cy = c.y;
    const bob = Math.sin(frame * 0.08 + idx) * 3;
    if (idx % 2 === 0) {
      // Mamadeira
      ctx.fillStyle = '#fff'; ctx.fillRect(cx+4, cy+2+bob, 14, 18); // corpo
      ctx.fillStyle = '#ffb3c1'; ctx.fillRect(cx+4, cy+2+bob, 14, 6); // leite rosa
      ctx.fillStyle = '#b0bec5'; ctx.fillRect(cx+7, cy-4+bob, 8, 6); // gargalo
      ctx.fillStyle = '#f9a825'; ctx.fillRect(cx+9, cy-8+bob, 4, 4); // bico
      ctx.strokeStyle='#999'; ctx.lineWidth=1; ctx.strokeRect(cx+4, cy+2+bob, 14, 18);
    } else {
      // Chupeta (Melhorada)
      const color = '#f06292'; // Rosa
      // Nipple (Bico)
      ctx.fillStyle = 'rgba(255, 200, 0, 0.7)'; 
      ctx.beginPath(); ctx.ellipse(cx+12, cy+4+bob, 6, 8, 0, 0, Math.PI*2); ctx.fill();
      // Shield (Escudo)
      ctx.fillStyle = color;
      ctx.fillRect(cx+2, cy+8+bob, 20, 10);
      // Ring (Alça)
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx+12, cy+20+bob, 6, 0, Math.PI*2); ctx.stroke();
    }
  });

  // Enemies (Cute mushrooms/blobs)
  enemies.forEach(e => {
    if (!e.alive || e.x + e.w < camX || e.x > camX + W) return;
    ctx.fillStyle = '#e91e63';
    // Waddle animation
    let oy = Math.sin(frame*0.2 + e.x)*3;
    ctx.beginPath(); ctx.arc(e.x+e.w/2, e.y+e.h/2 + oy, e.w/2, Math.PI, 0); ctx.fill();
    ctx.fillRect(e.x, e.y+e.h/2 + oy, e.w, e.h/2 - oy);
    ctx.fillStyle = '#fff'; // eyes
    ctx.fillRect(e.x+(e.vx>0?16:8), e.y+6+oy, 4, 4);
    ctx.fillRect(e.x+(e.vx>0?22:14), e.y+6+oy, 4, 4);
  });

  // Flag
  ctx.fillStyle = '#eee'; ctx.fillRect(FLAG.x, FLAG.y, 4, FLAG.h);
  ctx.fillStyle = FLAG.triggered ? '#fff' : '#f44336';
  ctx.fillRect(FLAG.x+4, FLAG.triggered ? FLAG.y+FLAG.h-40 : FLAG.y, 40, 30);
  ctx.fillStyle = '#000'; ctx.font = '10px "Press Start 2P"';
  ctx.fillText('?', FLAG.x+18, (FLAG.triggered ? FLAG.y+FLAG.h-20 : FLAG.y+20));

  // Particles
  particles.forEach(p => {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
  });
  ctx.globalAlpha = 1;

  // Player
  if (state !== 'START' || (state === 'START')) {
    ctx.save();
    const drawX = state === 'START' ? W/2 : player.x + player.w/2;
    const drawY = state === 'START' ? H/2 + 70 : player.y + player.h/2;
    ctx.translate(drawX, drawY);
    ctx.scale(player.dir, 1);
    
    // Bobbing animation if moving
    let bob = (player.vx !== 0 && player.grounded) ? Math.sin(player.timer * 0.4) * 2 : 0;
    if (state === 'START') bob = Math.sin(frame * 0.1) * 2;

    const colors = TEAMS[selectedTeamKey].colors;
    
    // Shirt
    ctx.fillStyle = colors.shirt; ctx.fillRect(-10, -10 + bob, 20, 16);
    // White details on shirt
    ctx.fillStyle = colors.shirt === '#ffffff' ? '#ddd' : '#fff'; 
    ctx.fillRect(-10, -10 + bob, 4, 16); // sleeves outline
    ctx.fillRect(2, -4 + bob, 4, 4); // Fake badge
    // Shorts
    ctx.fillStyle = colors.shorts; ctx.fillRect(-8, 6 + bob, 16, 8);
    // Legs (Skin)
    ctx.fillStyle = '#ffcc80';
    let walkPhase = (player.vx !== 0 && player.grounded) ? Math.sin(player.timer * 0.4) * 8 : 0;
    if (state === 'START') walkPhase = Math.sin(frame * 0.1) * 4;
    if (!player.grounded && state !== 'START') walkPhase = 6;
    ctx.fillRect(-8 - walkPhase/2, 14 + bob, 6, 6); // back leg
    ctx.fillRect(2 + walkPhase/2, 14 + bob, 6, 6);  // front leg
    // Socks
    ctx.fillStyle = colors.socks;
    ctx.fillRect(-8 - walkPhase/2, 20 + bob, 6, 4);
    ctx.fillRect(2 + walkPhase/2, 20 + bob, 6, 4);
    // Shoes (Black)
    ctx.fillStyle = '#222222';
    ctx.fillRect(-10 - walkPhase/2, 24 + bob, 8, 4);
    ctx.fillRect(4 + walkPhase/2, 24 + bob, 8, 4);
    // Head (Skin)
    ctx.fillStyle = '#ffcc80'; ctx.fillRect(-8, -22 + bob, 16, 12);
    // Hat
    ctx.fillStyle = colors.hat; ctx.fillRect(-10, -26 + bob, 20, 6);
    ctx.fillRect(10, -24 + bob, 6, 4); // brim
    // Mustache
    ctx.fillStyle = '#3e2723'; ctx.fillRect(2, -14 + bob, 8, 4);
    // Eye
    ctx.fillStyle = '#000'; ctx.fillRect(4, -20 + bob, 2, 4);

    ctx.restore();
  }

  ctx.restore(); // End camera

  // HUD
  if (state === 'PLAY' || state === 'REVEALING') {
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Press Start 2P"';
    ctx.fillText(`MOEDAS: ${score}`, 20, 30);
  }

  // Overlays
  if (state === 'START') {
    ctx.fillStyle = 'rgba(0,0,0,0.88)'; ctx.fillRect(0,0,W,H);
    ctx.textAlign = 'center';

    // Title
    ctx.shadowColor='#f48fb1'; ctx.shadowBlur=18;
    ctx.fillStyle = '#fff'; ctx.font = '26px "Press Start 2P"';
    ctx.fillText(`🍼 ${TEXTO_INICIAL} 🍼`, W/2, 80);
    ctx.shadowBlur = 0;

    if (selectionStep === 'GENDER') {
      ctx.fillStyle = '#ffd700'; ctx.font = '11px "Press Start 2P"';
      ctx.fillText(TEXTO_CASAL, W/2, 115);

      ctx.fillStyle = '#aaa'; ctx.font = '10px "Press Start 2P"';
      ctx.fillText('Passo 1: Qual o segredo?', W/2, 180);

      // Boy button highlight
      ctx.fillStyle = '#1565c0'; ctx.fillRect(W/2-220, 210, 190, 48);
      ctx.fillStyle = '#4fc3f7'; ctx.fillRect(W/2-218, 212, 186, 44);
      ctx.fillStyle = '#fff'; ctx.font = '12px "Press Start 2P"';
      ctx.fillText('[M] = MENINO 💙', W/2-125, 239);

      // Girl button highlight
      ctx.fillStyle = '#880e4f'; ctx.fillRect(W/2+30, 210, 190, 48);
      ctx.fillStyle = '#f48fb1'; ctx.fillRect(W/2+32, 212, 186, 44);
      ctx.fillStyle = '#fff';
      ctx.fillText('[F] = MENINA 💖', W/2+125, 239);
    } else {
      ctx.fillStyle = '#aaa'; ctx.font = '10px "Press Start 2P"';
      ctx.fillText('Passo 2: Escolha o time de coração', W/2, 140);
      
      // Selection box
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(W/2-250, 160, 500, 60);
      
      ctx.fillStyle = '#fff'; ctx.font = '20px "Press Start 2P"';
      const teamName = TEAMS[selectedTeamKey].name.toUpperCase();
      ctx.fillText(`< ${teamName} >`, W/2, 200);
      
      ctx.fillStyle = '#ffd700'; ctx.font = '10px "Press Start 2P"';
      ctx.fillText('Setas < > para mudar | ENTER para começar', W/2, 420);
      ctx.fillStyle = '#888';
      ctx.fillText('ESC para voltar', W/2, 450);
    }

    ctx.fillStyle = '#555'; ctx.font = '9px "Press Start 2P"';
    ctx.fillText('Coletar mamadeiras e chupetas!', W/2, H - 40);
    ctx.textAlign = 'left';
  }

  if (state === 'REVEALING') {
    // Heartbeat pulsing heart
    heartBeat += 0.06;
    const hbScale = 1 + Math.abs(Math.sin(heartBeat * 3)) * 0.35;
    ctx.save();
    ctx.translate(W/2, H/2);
    ctx.scale(hbScale, hbScale);
    ctx.font = '100px serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e91e63';
    ctx.shadowColor = '#e91e63'; ctx.shadowBlur = 30;
    ctx.fillText('❤️', 0, 40);
    ctx.restore();
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.textAlign = 'center';
    ctx.font = '16px "Press Start 2P"';
    ctx.fillText('Chegou a hora da revelação...', W/2, H/2 + 80);
    ctx.textAlign = 'left';
  }

  if (state === 'REVEALED') {
    ctx.textAlign = 'center';
    const isBoy  = secretGender === 'boy';
    const cor    = isBoy ? '#4fc3f7' : '#f48fb1';
    const corSom = isBoy ? '#0288d1' : '#c2185b';
    const emoji  = isBoy ? '💙' : '💖';
    const linha1 = isBoy ? 'É MENINO!' : 'É MENINA!';
    const teamNameSuffix = isBoy ? TEAMS[selectedTeamKey].name : TEAMS[selectedTeamKey].name.replace('ense', 'ense').replace('ista', 'ista').replace('ano', 'ana').replace('ado', 'ada');
    // Simple gender adjustment for Portuguese names
    let finalTeamName = TEAMS[selectedTeamKey].name;
    if (!isBoy) {
      if (finalTeamName.endsWith('o')) finalTeamName = finalTeamName.slice(0, -1) + 'a';
      if (finalTeamName.endsWith('ano')) finalTeamName = finalTeamName.slice(0, -1) + 'a';
    }
    const linha2 = `Vem aí um${isBoy?'':'a'} nov${isBoy?'o':'a'} ${finalTeamName}! ${emoji}`;

    ctx.shadowColor = corSom; ctx.shadowBlur = 30;
    const scale = 1 + Math.sin(frame * 0.08) * 0.06;
    ctx.save();
    ctx.translate(W/2, H/2 - 30);
    ctx.scale(scale, scale);
    ctx.fillStyle = cor;
    ctx.font = '50px "Press Start 2P"';
    ctx.fillText(linha1, 0, 0);
    ctx.restore();

    ctx.shadowBlur = 10;
    ctx.fillStyle = '#fff';
    ctx.font = '16px "Press Start 2P"';
    ctx.fillText(linha2, W/2, H/2 + 40);
    ctx.shadowBlur = 0;

    if (frame % 60 < 30) {
      ctx.fillStyle = '#ddd';
      ctx.font = '9px "Press Start 2P"';
      ctx.fillText('Pressione ENTER para jogar novamente', W/2, H/2 + 90);
    }
    ctx.textAlign = 'left';
    if (keys['Enter']) { state = 'START'; selectionStep = 'GENDER'; secretGender = null; stopMusic(); }
  }
}

// ===================== GAME LOOP =====================
function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

// Start
loop();

