"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = 800, H = 600;

const C = ["#4CAF50", "#8B0000", "#87CEEB", "#1A0033", "#666", "#050505"];
let dim = 0;
let mobs = [];

let x1 = 80, y1 = 260, dx1 = 1, dy1 = 0, hp1 = 100, atk1 = 25, pod1 = 0;
let tx1 = -50, ty1 = 0, vx1 = 0, vy1 = 0;

let p2 = 0, x2 = 80, y2 = 340, dx2 = 1, dy2 = 0, hp2 = 100, atk2 = 25, pod2 = 0;
let tx2 = -50, ty2 = 0, vx2 = 0, vy2 = 0;

let ix = 400, iy = 300, it = 1, ion = 1;
let b1x = -50, b1y = 0, b1vx = 0, b1vy = 0;
let ox = -50, ogap = 250, bon = 0, by = 0, bt = 0;
let bx = 600, byy = 260, bvx = 3.5, bvy = 3.5, bhp = 2000, boss = 0;
let tz = 0, ttp = 0, ta = 0, trof = 0, fim = 0;
let w1 = 0, s1 = 0, a1 = 0, d1 = 0, w2 = 0, s2 = 0, a2 = 0, d2 = 0;

const keys = {};
const pointers = new Map();

function clamp(v, low, high) { return Math.max(low, Math.min(high, v)); }
function abs(v) { return Math.abs(v); }
function random(a, b) {
  if (Array.isArray(a)) return a[Math.floor(Math.random() * a.length)];
  if (b === undefined) return Math.random() * a;
  return a + Math.random() * (b - a);
}
function int(v) { return Math.floor(v); }

function rect(x, y, w, h) { ctx.fillRect(x, y, w, h); }
function fill(color) { ctx.fillStyle = color; }
function textAlign(alignment) { ctx.textAlign = alignment; }
function textSize(size) { ctx.font = `${size}px Arial`; }
function text(str, x, y) { ctx.fillText(str, x, y); }

function screenPoint(e) {
  const r = canvas.getBoundingRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}

function hit(x, y, w, h) {
  for (const p of pointers.values()) {
    if (p.x > x && p.x < x + w && p.y > y && p.y < y + h) return true;
  }
  return false;
}

function tiro1() {
  if (tx1 < 0 && hp1 > 0) {
    const sp = pod1 == 3 ? 26 : (pod1 == 1 ? 20 : 15);
    tx1 = x1 + 10; ty1 = y1 + 10; vx1 = dx1 * sp; vy1 = dy1 * sp;
  }
}
function tiro2() {
  if (p2 && tx2 < 0 && hp2 > 0) {
    const sp = pod2 == 3 ? 26 : (pod2 == 1 ? 20 : 15);
    tx2 = x2 + 10; ty2 = y2 + 10; vx2 = dx2 * sp; vy2 = dy2 * sp;
  }
}

function dpad(id, bxU, txU, c) {
  const btn = 55, atk = 75, yBase = 490;
  fill("rgba(255,255,255,0.18)");
  rect(bxU + 65, yBase - 65, btn, btn); rect(bxU + 65, yBase + 45, btn, btn);
  rect(bxU, yBase, btn, btn); rect(bxU + 130, yBase, btn, btn);
  fill(`rgba(${c[0]},${c[1]},${c[2]},0.35)`);
  rect(txU, yBase, atk, btn);

  const sp = 6;
  if (hit(bxU + 65, yBase - 65, btn, btn)) { id == 1 ? (y1 -= sp, dx1 = 0, dy1 = -1) : (y2 -= sp, dx2 = 0, dy2 = -1); }
  if (hit(bxU + 65, yBase + 45, btn, btn)) { id == 1 ? (y1 += sp, dx1 = 0, dy1 = 1) : (y2 += sp, dx2 = 0, dy2 = 1); }
  if (hit(bxU, yBase, btn, btn)) { id == 1 ? (x1 -= sp, dx1 = -1, dy1 = 0) : (x2 -= sp, dx2 = -1, dy2 = 0); }
  if (hit(bxU + 130, yBase, btn, btn)) { id == 1 ? (x1 += sp, dx1 = 1, dy1 = 0) : (x2 += sp, dx2 = 1, dy2 = 0); }
  if (hit(txU, yBase, atk, btn)) id == 1 ? tiro1() : tiro2();
}

function zumbis() {
  for (let z = 0; z < 3; z++) mobs.push({ x: clamp(bx + (z - 1) * 40, 40, 740), y: clamp(byy + 40, 40, 540), hp: 60, e: 0 });
}

function irDim(d) {
  dim = d; x1 = 80; y1 = 260; tx1 = -50;
  if (hp1 <= 0) hp1 = 100;
  if (p2) { x2 = 80; y2 = 340; tx2 = -50; if (hp2 <= 0) hp2 = 100; }
  b1x = ox = -50; bon = 0;
  ix = random(220, 620); iy = random(100, 500); it = int(random(1, 4)); ion = 1;
  mobs = []; trof = 0; boss = dim == 5;
  if (boss) { bx = 600; byy = 260; bhp = 2000; tz = ttp = ta = 0; zumbis(); }
  else for (let i = 0; i < 3; i++) mobs.push({ x: random(350, 700), y: random(80, 520), hp: 30 + dim * 10, e: i == 1 });
}

addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
  keys[e.code] = true;
  if (e.key == "1" && !p2) { p2 = 1; x2 = x1; y2 = y1 + 40; hp2 = 100; }
  if ((e.key == "r" || e.key == "R") && fim) { fim = trof = 0; hp1 = 100; atk1 = 25; pod1 = 0; if (p2) { hp2 = 100; atk2 = 25; pod2 = 0; } irDim(0); }
  if (e.key == "w" || e.key == "W") w1 = 1; if (e.key == "s" || e.key == "S") s1 = 1;
  if (e.key == "a" || e.key == "A") a1 = 1; if (e.key == "d" || e.key == "D") d1 = 1;
  if (e.code == "Space") tiro1();
  if (e.key == "ArrowUp") w2 = 1; if (e.key == "ArrowDown") s2 = 1;
  if (e.key == "ArrowLeft") a2 = 1; if (e.key == "ArrowRight") d2 = 1;
  if (e.key == "Enter") tiro2();
  if (e.key == "c" || e.key == "C") {
    w1 = s1 = a1 = d1 = w2 = s2 = a2 = d2 = 0;
    const c = prompt("VIDA | ARMA | FOGO | GIGANTE | BOSS");
    if (c) {
      const v = c.toUpperCase();
      if (v == "VIDA") { hp1 = 120; if (p2) hp2 = 120; }
      if (v == "ARMA") { atk1 = 250; if (p2) atk2 = 250; }
      if (v == "FOGO") { pod1 = 1; if (p2) pod2 = 1; }
      if (v == "GIGANTE") { pod1 = 2; if (p2) pod2 = 2; }
      if (v == "BOSS") irDim(5);
    }
  }
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.key)) e.preventDefault();
});

addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false; keys[e.code] = false;
  if (e.key == "w" || e.key == "W") w1 = 0; if (e.key == "s" || e.key == "S") s1 = 0;
  if (e.key == "a" || e.key == "A") a1 = 0; if (e.key == "d" || e.key == "D") d1 = 0;
  if (e.key == "ArrowUp") w2 = 0; if (e.key == "ArrowDown") s2 = 0;
  if (e.key == "ArrowLeft") a2 = 0; if (e.key == "ArrowRight") d2 = 0;
});

canvas.addEventListener("pointerdown", e => { e.preventDefault(); pointers.set(e.pointerId, screenPoint(e)); });
canvas.addEventListener("pointermove", e => { if (pointers.has(e.pointerId)) pointers.set(e.pointerId, screenPoint(e)); });
canvas.addEventListener("pointerup", e => pointers.delete(e.pointerId));
canvas.addEventListener("pointercancel", e => pointers.delete(e.pointerId));

irDim(0);

function update() {
  ctx.clearRect(0, 0, W, H);
  fill(C[dim]); rect(0, 0, W, H);

  if (dim < 5) {
    fill("#9C27B0"); rect(740, 220, 40, 160);
    if ((hp1 > 0 && x1 > 715 && y1 > 195 && y1 < 380) || (p2 && hp2 > 0 && x2 > 715 && y2 > 195 && y2 < 380)) { irDim(dim + 1); }
  }

  if (hp1 > 0) {
    if (a1) { x1 -= 6; dx1 = -1; dy1 = 0; } if (d1) { x1 += 6; dx1 = 1; dy1 = 0; }
    if (w1) { y1 -= 6; dx1 = 0; dy1 = -1; } if (s1) { y1 += 6; dx1 = 0; dy1 = 1; }
    x1 = clamp(x1, 20, 755); y1 = clamp(y1, 35, 558); fill("#00BCD4"); rect(x1, y1, 24, 24);
  }
  if (p2 && hp2 > 0) {
    if (a2) { x2 -= 6; dx2 = -1; dy2 = 0; } if (d2) { x2 += 6; dx2 = 1; dy2 = 0; }
    if (w2) { y2 -= 6; dx2 = 0; dy2 = -1; } if (s2) { y2 += 6; dx2 = 0; dy2 = 1; }
    x2 = clamp(x2, 20, 755); y2 = clamp(y2, 35, 558); fill("#FF9800"); rect(x2, y2, 24, 24);
  }

  if (ion && !fim) {
    fill(it == 1 ? "#FF5722" : (it == 2 ? "#E040FB" : "#00E5FF")); rect(ix, iy, 22, 22);
    if (hp1 > 0 && abs(x1 - ix) < 25 && abs(y1 - iy) < 25) { pod1 = it; atk1 += 10; ion = 0; }
    else if (p2 && hp2 > 0 && abs(x2 - ix) < 25 && abs(y2 - iy) < 25) { pod2 = it; atk2 += 10; ion = 0; }
  }

  function shootPlayer() {
    if (tx1 >= 0) {
      const bw = pod1 == 2 ? 28 : 14;
      fill(pod1 == 1 ? "#FF5722" : (pod1 == 2 ? "#E040FB" : (pod1 == 3 ? "#00E5FF" : "#FFFF00")));
      tx1 += vx1; ty1 += vy1; rect(tx1, ty1, bw, bw);
      if (tx1 < 0 || tx1 > 800 || ty1 < 0 || ty1 > 600) tx1 = -50;
      else {
        const dmg = atk1 + (pod1 == 2 ? 45 : (pod1 > 0 ? 25 : 0));
        for (let i = mobs.length - 1; i >= 0; i--) {
          const m = mobs[i];
          if (tx1 + bw > m.x && tx1 < m.x + 25 && ty1 + bw > m.y && ty1 < m.y + 25) {
            m.hp -= dmg; tx1 = -50; if (m.hp <= 0) mobs.splice(i, 1); break;
          }
        }
        if (tx1 >= 0 && boss && tx1 + bw > bx && tx1 < bx + 55 && ty1 + bw > byy && ty1 < byy + 55) {
          bhp -= dmg; tx1 = -50; if (bhp <= 0) { boss = 0; mobs = []; b1x = ox = -50; bon = 0; trof = 1; }
        }
      }
    }
  }
  shootPlayer();

  if (p2 && tx2 >= 0) {
    const bw = pod2 == 2 ? 28 : 14;
    fill(pod2 == 1 ? "#FF5722" : (pod2 == 2 ? "#E040FB" : (pod2 == 3 ? "#00E5FF" : "#FFFF00")));
    tx2 += vx2; ty2 += vy2; rect(tx2, ty2, bw, bw);
    if (tx2 < 0 || tx2 > 800 || ty2 < 0 || ty2 > 600) tx2 = -50;
    else {
      const dmg = atk2 + (pod2 == 2 ? 45 : (pod2 > 0 ? 25 : 0));
      for (let i = mobs.length - 1; i >= 0; i--) {
        const m = mobs[i];
        if (tx2 + bw > m.x && tx2 < m.x + 25 && ty2 + bw > m.y && ty2 < m.y + 25) {
          m.hp -= dmg; tx2 = -50; if (m.hp <= 0) mobs.splice(i, 1); break;
        }
      }
      if (tx2 >= 0 && boss && tx2 + bw > bx && tx2 < bx + 55 && ty2 + bw > byy && ty2 < byy + 55) {
        bhp -= dmg; tx2 = -50; if (bhp <= 0) { boss = 0; mobs = []; b1x = ox = -50; bon = 0; trof = 1; }
      }
    }
  }

  const ax = hp1 > 0 ? x1 : x2, ay = hp1 > 0 ? y1 : y2;
  for (let i = 0; i < mobs.length; i++) {
    const m = mobs[i];
    if (!m.e) {
      m.x += m.x < ax ? 2.5 : -2.5; m.y += m.y < ay ? 2.5 : -2.5;
      fill("#2E7D32"); rect(m.x, m.y, 25, 25);
      if (hp1 > 0 && abs(x1 - m.x) < 22 && abs(y1 - m.y) < 22) hp1 -= 0.8;
      if (p2 && hp2 > 0 && abs(x2 - m.x) < 22 && abs(y2 - m.y) < 22) hp2 -= 0.8;
    } else {
      fill("#EEE"); rect(m.x, m.y, 25, 25);
      if (b1x < 0) { b1x = m.x; b1y = m.y + 10; b1vx = ax < m.x ? -8 : 8; b1vy = (ay - m.y) * 0.025; }
    }
  }

  if (boss) {
    bx += bvx; byy += bvy; if (bx < 30 || bx > 715) bvx *= -1; if (byy < 40 || byy > 520) bvy *= -1;
    if (++ttp >= 200) { ttp = 0; bx = random(150, 680); byy = random(60, 480); bvx = random([-3.8, 3.8]); bvy = random([-3.8, 3.8]); }
    if (++tz >= 1800) { tz = 0; zumbis(); }
    ta++;
    if (ta % 85 == 0 && b1x < 0) { b1x = bx + 20; b1y = byy + 20; b1vx = ax < bx ? -8 : 8; b1vy = (ay - byy) * 0.03; }
    if (ta % 160 == 0 && ox < 0) { ox = 760; ogap = random(120, 420); }
    if (ta >= 260 && !bon) { ta = 0; bon = 1; by = ay; bt = 0; }
    fill("#000"); rect(bx, byy, 55, 55); fill("#FFF"); rect(bx + 10, byy + 16, 11, 6); rect(bx + 34, byy + 16, 11, 6);
    if (hp1 > 0 && abs(x1 - bx) < 35 && abs(y1 - byy) < 35) hp1 -= 0.8;
    if (p2 && hp2 > 0 && abs(x2 - bx) < 35 && abs(y2 - byy) < 35) hp2 -= 0.8;
  }

  fill("#FFF");
  if (dim == 5) { rect(15, 30, 770, 4); rect(15, 585, 770, 4); rect(15, 30, 4, 559); rect(781, 30, 4, 559); }

  if (ox >= 0) {
    ox -= 5; const topH = ogap - 35, bottomY = ogap + 85;
    rect(ox, 34, 16, topH); rect(ox, bottomY, 16, 585 - bottomY);
    if (hp1 > 0 && x1 + 24 > ox && x1 < ox + 16 && (y1 < 34 + topH || y1 + 24 > bottomY)) hp1 -= 1.2;
    if (p2 && hp2 > 0 && x2 + 24 > ox && x2 < ox + 16 && (y2 < 34 + topH || y2 + 24 > bottomY)) hp2 -= 1.2;
    if (ox < 15) ox = -50;
  }
  if (b1x >= 0) {
    b1x += b1vx; b1y += b1vy; rect(b1x, b1y, 12, 12);
    if (hp1 > 0 && abs(b1x - x1) < 18 && abs(b1y - y1) < 18) { hp1 -= 10; b1x = -50; }
    else if (p2 && hp2 > 0 && abs(b1x - x2) < 18 && abs(b1y - y2) < 18) { hp2 -= 10; b1x = -50; }
    else if (b1x < 15 || b1x > 785 || b1y < 30 || b1y > 585) b1x = -50;
  }
  if (bon) {
    if (++bt < 45) { fill("#FF1744"); rect(20, by + 8, 760, 4); }
    else if (bt < 75) { fill("#FFF"); rect(20, by - 12, 760, 42); if (hp1 > 0 && y1 + 24 > by - 12 && y1 < by + 30) hp1 -= 1.5; if (p2 && hp2 > 0 && y2 + 24 > by - 12 && y2 < by + 30) hp2 -= 1.5; }
    else bon = 0;
  }

  if (trof) {
    fill("#FFD700"); rect(380, 270, 40, 28); rect(394, 298, 12, 16); rect(376, 314, 48, 8);
    if ((hp1 > 0 && abs(x1 - 385) < 35 && abs(y1 - 280) < 35) || (p2 && hp2 > 0 && abs(x2 - 385) < 35 && abs(y2 - 280) < 35)) { trof = 0; fim = 1; }
  }
  if (fim) {
    fill("#FFD700"); rect(320, 180, 160, 110); rect(380, 290, 40, 60); rect(300, 350, 200, 30);
    fill("#00E676"); rect(340, 410, 120, 20); fill("#000"); textSize(13); textAlign("center"); text("Toque para Reiniciar", 400, 425);
  }

  if ((!p2 && hp1 <= 0) || (p2 && hp1 <= 0 && hp2 <= 0)) {
    hp1 = 100; if (p2) hp2 = 100;
    const r = random(1);
    if (dim == 1) irDim(1); else if (dim == 2 && r < 0.25) irDim(4); else if (r < 0.2) irDim(2); else irDim(0);
  }

  fill("#222"); rect(0, 0, 800, 22);
  if (hp1 > 0) { fill("#00E676"); rect(10, 6, hp1 * 1.5, 10); }
  if (p2 && hp2 > 0) { fill("#FF9800"); rect(180, 6, hp2 * 1.5, 10); }
  if (boss) { fill("#F00"); rect(540, 6, (bhp / 2000) * 250, 10); }

  dpad(1, 10, 205, [0, 188, 212]);
  if (p2) dpad(2, 605, 510, [255, 152, 0]);

  fill("rgba(255,255,255,0.18)"); rect(665, 28, 120, 26);
  fill("#FFF"); textSize(11); textAlign("center"); text(p2 ? "P2 ATIVO" : "2 Entrar P2", 725, 45);
  text("ATK", 242, 522); if (p2) text("ATK", 547, 522);

  if (!p2 && hit(665, 28, 120, 26)) { p2 = 1; x2 = x1; y2 = y1 + 40; hp2 = 100; }
  if (fim && pointers.size > 0) { fim = trof = 0; hp1 = 100; atk1 = 25; pod1 = 0; if (p2) { hp2 = 100; atk2 = 25; pod2 = 0; } irDim(0); }

  requestAnimationFrame(update);
}

update();
