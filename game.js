"use strict";

// Adapter para executar no navegador o código originalmente escrito para Processing/Khan Academy.
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const pointers = new Map();
let primaryPointer = null;
let key = "", keyCode = 0;
const CENTER = "center";
let currentLineWidth = 1;

Object.defineProperty(window, "mouseIsPressed", { get: () => pointers.size > 0 });
Object.defineProperty(window, "mouseX", { get: () => primaryPointer ? primaryPointer.x : 0 });
Object.defineProperty(window, "mouseY", { get: () => primaryPointer ? primaryPointer.y : 0 });

function pointFromEvent(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * canvas.width / r.width, y: (e.clientY - r.top) * canvas.height / r.height };
}
canvas.addEventListener("pointerdown", e => {
  e.preventDefault();
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  const p = pointFromEvent(e);
  pointers.set(e.pointerId, p);
  if (primaryPointer === null) primaryPointer = p;
});
canvas.addEventListener("pointermove", e => {
  if (pointers.has(e.pointerId)) {
    const p = pointFromEvent(e);
    pointers.set(e.pointerId, p);
    if (primaryPointer && pointers.keys().next().value === e.pointerId) primaryPointer = p;
  }
});
function releasePointer(e) {
  pointers.delete(e.pointerId);
  if (pointers.size === 0) primaryPointer = null;
  else primaryPointer = pointers.values().next().value;
}
canvas.addEventListener("pointerup", releasePointer);
canvas.addEventListener("pointercancel", releasePointer);
canvas.addEventListener("lostpointercapture", releasePointer);

function noStroke() { ctx.lineWidth = 0; }
function stroke(color) { ctx.strokeStyle = color; }
function strokeWeight(value) { currentLineWidth = value; ctx.lineWidth = value; }
function noFill() { ctx.fillStyle = "rgba(0,0,0,0)"; }
function fill(...args) {
  if (args.length === 1) { ctx.fillStyle = args[0]; return; }
  const [r, g, b, a = 255] = args;
  ctx.fillStyle = `rgba(${r},${g},${b},${a / 255})`;
}
function rect(x, y, w, h, radius = 0) {
  if (radius > 0) {
    const rr = Math.min(radius, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath(); ctx.roundRect(x, y, w, h, rr); ctx.fill();
    if (currentLineWidth) ctx.stroke();
  } else {
    ctx.fillRect(x, y, w, h);
    if (currentLineWidth) ctx.strokeRect(x, y, w, h);
  }
}
function ellipse(x, y, w, h) {
  ctx.beginPath(); ctx.ellipse(x, y, Math.abs(w) / 2, Math.abs(h) / 2, 0, 0, Math.PI * 2); ctx.fill();
  if (currentLineWidth) ctx.stroke();
}
function clear() { ctx.clearRect(0, 0, canvas.width, canvas.height); }
function background(color) { ctx.fillStyle = color; ctx.fillRect(0, 0, canvas.width, canvas.height); }
function constrain(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function random(a, b) {
  if (Array.isArray(a)) return a[Math.floor(Math.random() * a.length)];
  if (b === undefined) return Math.random() * a;
  return a + Math.random() * (b - a);
}
function int(v) { return Math.floor(v); }
function abs(v) { return Math.abs(v); }
function dist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); }
function textSize(size) { ctx.font = `${size}px Arial, sans-serif`; }
function textAlign(alignment) { ctx.textAlign = alignment; }
function text(value, x, y) { ctx.fillText(value, x, y); }
function hit(x, y, w, h) {
  for (const p of pointers.values()) if (p.x > x && p.x < x + w && p.y > y && p.y < y + h) return true;
  return false;
}

function dispatchKeyDown(e) {
  key = e.key; keyCode = e.code === "Space" ? 32 : (e.key.startsWith("Arrow") ? ({ ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39 })[e.key] : (e.key === "Enter" ? 13 : e.key.toUpperCase().charCodeAt(0)));
  keyPressed();
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
}
function dispatchKeyUp(e) {
  key = e.key; keyCode = e.key.startsWith("Arrow") ? ({ ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39 })[e.key] : e.key.toUpperCase().charCodeAt(0);
  keyReleased();
}
window.addEventListener("keydown", dispatchKeyDown);
window.addEventListener("keyup", dispatchKeyUp);

var dim=0,cores=["#2E4053","#5D6D7E","#1F618D","#117864","#7D6608","#6E2C00","#512E5F","#78281F","#17202A","#050505"],mobs=[],esf=[];
var nomes=["1-Portoes","2-Ruas","3-Praca","4-Arquivos","5-Trono","6-Catacumbas","7-Sussurros","8-Fosso","9-Antessala","10-Rei Circulo"];
var x1=80,y1=260,dx1=1,dy1=0,hp1=100,atk1=25,pod1=0,tx1=-50,ty1=0,vx1=0,vy1=0;
var p2=0,x2=80,y2=340,dx2=1,dy2=0,hp2=100,atk2=25,pod2=0,tx2=-50,ty2=0,vx2=0,vy2=0;
var ix=400,iy=300,it=1,ion=1,b1x=-50,b1y=0,b1vx=0,b1vy=0,ondaR=0,ondaX=0,ondaY=0;
var bx=600,byy=260,bvx=3.5,bvy=3.5,bhp=2800,bmax=2800,boss=0,tz=0,ttp=0,ta=0,trof=0,fim=0;
var w1=0,s1=0,a1=0,d1=0,w2=0,s2=0,a2=0,d2=0,lix=0,lx=110,ly=190,ltx=-50,lty=0,lvx=0,lvy=0,lcd=0,linv=0,fb=0;

function tiro1(){if(tx1<0&&hp1>0){var s=pod1==3?26:(pod1==1?20:15);tx1=x1+10;ty1=y1+10;vx1=dx1*s;vy1=dy1*s;}}
function tiro2(){if(p2&&tx2<0&&hp2>0){var s=pod2==3?26:(pod2==1?20:15);tx2=x2+10;ty2=y2+10;vx2=dx2*s;vy2=dy2*s;}}

function dpad(id,bxU,txU,r,g,b){
  fill(255,255,255,45);rect(bxU+38,470,36,36,6);rect(bxU+38,546,36,36,6);rect(bxU,508,36,36,6);rect(bxU+76,508,36,36,6);
  fill(r,g,b,90);rect(txU,508,48,36,8);var sp=6;
  if(hit(bxU+38,470,36,36)){if(id==1){y1-=sp;dx1=0;dy1=-1;}else{y2-=sp;dx2=0;dy2=-1;}}
  if(hit(bxU+38,546,36,36)){if(id==1){y1+=sp;dx1=0;dy1=1;}else{y2+=sp;dx2=0;dy2=1;}}
  if(hit(bxU,508,36,36)){if(id==1){x1-=sp;dx1=-1;dy1=0;}else{x2-=sp;dx2=-1;dy2=0;}}
  if(hit(bxU+76,508,36,36)){if(id==1){x1+=sp;dx1=1;dy1=0;}else{x2+=sp;dx2=1;dy2=0;}}
  if(hit(txU,508,48,36)){if(id==1)tiro1();else tiro2();}
}

function keyPressed(){
  if(key=="1"&&!p2){p2=1;x2=x1;y2=y1+40;hp2=100;}
  if((key=="r"||key=="R")&&fim){fim=trof=0;hp1=100;atk1=25;pod1=0;if(p2){hp2=100;atk2=25;pod2=0;}irDim(0);}
  if(key=="w"||key=="W")w1=1;if(key=="s"||key=="S")s1=1;if(key=="a"||key=="A")a1=1;if(key=="d"||key=="D")d1=1;
  if(keyCode==32)tiro1();if(keyCode==38)w2=1;if(keyCode==40)s2=1;if(keyCode==37)a2=1;if(keyCode==39)d2=1;if(keyCode==13)tiro2();
  if(key=="c"||key=="C"){
    w1=s1=a1=d1=w2=s2=a2=d2=0;var c=prompt("VIDA | ARMA | FOGO | GIGANTE | MINI | REI");
    if(c){c=c.toUpperCase();if(c=="VIDA"){hp1=120;if(p2)hp2=120;}if(c=="ARMA"){atk1=250;if(p2)atk2=250;}if(c=="FOGO"){pod1=1;if(p2)pod2=1;}if(c=="GIGANTE"){pod1=2;if(p2)pod2=2;}if(c=="MINI")irDim(4);if(c=="REI")irDim(9);}
  }
}
function keyReleased(){
  if(key=="w"||key=="W")w1=0;if(key=="s"||key=="S")s1=0;if(key=="a"||key=="A")a1=0;if(key=="d"||key=="D")d1=0;
  if(keyCode==38)w2=0;if(keyCode==40)s2=0;if(keyCode==37)a2=0;if(keyCode==39)d2=0;
}
function zumbis(){for(var z=0;z<3;z++)mobs.push({x:constrain(bx+(z-1)*40,40,740),y:constrain(byy+40,40,540),hp:55,e:0});}
function irDim(d){
  dim=d;x1=80;y1=260;tx1=-50;if(hp1<=0)hp1=100;if(p2){x2=80;y2=340;tx2=-50;if(hp2<=0)hp2=100;}
  b1x=-50;ondaR=0;esf=[];ix=random(220,620);iy=random(100,500);it=int(random(1,4));ion=1;mobs=[];trof=0;
  lix=(dim==1||dim==2||dim==3||dim==6||dim==7)?1:0;lx=110;ly=190;ltx=-50;lcd=linv=0;
  boss=(dim==4)?1:((dim==9)?2:0);
  if(boss){bx=600;byy=260;bhp=boss==1?900:2800;bmax=bhp;fb=tz=ttp=ta=0;zumbis();}
  else for(var i=0;i<3+int(dim/3);i++)mobs.push({x:random(350,700),y:random(80,520),hp:30+dim*10,e:i==1});
}
irDim(0);

function loop(){
  clear();background(cores[dim]);
  if(dim<9&&!boss){fill("#00E5FF");rect(740,220,40,160);if((hp1>0&&x1>715&&y1>195&&y1<380)||(p2&&hp2>0&&x2>715&&y2>195&&y2<380)){irDim(dim+1);}}
  if(hp1>0){if(a1){x1-=6;dx1=-1;dy1=0;}if(d1){x1+=6;dx1=1;dy1=0;}if(w1){y1-=6;dx1=0;dy1=-1;}if(s1){y1+=6;dx1=0;dy1=1;}x1=constrain(x1,20,755);y1=constrain(y1,35,558);fill("#00BCD4");rect(x1,y1,24,24);}
  if(p2&&hp2>0){if(a2){x2-=6;dx2=-1;dy2=0;}if(d2){x2+=6;dx2=1;dy2=0;}if(w2){y2-=6;dx2=0;dy2=-1;}if(s2){y2+=6;dx2=0;dy2=1;}x2=constrain(x2,20,755);y2=constrain(y2,35,558);fill("#FF9800");rect(x2,y2,24,24);}
  if(lix){
    var ax0=hp1>0?x1:x2,ay0=(hp1>0?y1:y2)-40;lx+=(ax0-lx)*0.05;ly+=(ay0-ly)*0.05;
    fill("#FFEB3B");rect(lx,ly,24,24);fill("#000000");rect(lx+14,ly+7,5,4);fill("#D50000");rect(lx+4,ly+8,5,2);
    if(++lcd>=45&&ltx<0&&mobs.length>0){lcd=0;ltx=lx+8;lty=ly+8;var m0=mobs[0],gx=m0.x-lx,gy=m0.y-ly,ds=abs(gx)+abs(gy)+1;lvx=(gx/ds)*15;lvy=(gy/ds)*15;}
    if(++linv>=260&&mobs.length<6){linv=0;mobs.push({x:random(550,720),y:random(60,520),hp:45+dim*8,e:0});}
  }
  if(ltx>=0){fill("#FFEB3B");ltx+=lvx;lty+=lvy;rect(ltx,lty,12,12);if(ltx<0||ltx>800||lty<0||lty>600)ltx=-50;else for(var i=mobs.length-1;i>=0;i--)if(ltx+12>mobs[i].x-12&&ltx<mobs[i].x+12&&lty+12>mobs[i].y-12&&lty<mobs[i].y+12){mobs[i].hp-=20;ltx=-50;if(mobs[i].hp<=0)mobs.splice(i,1);break;}}
  if(ion&&!fim){fill(it==1?"#FF5722":(it==2?"#E040FB":"#00E5FF"));rect(ix,iy,22,22);if(hp1>0&&abs(x1-ix)<25&&abs(y1-iy)<25){pod1=it;atk1+=10;ion=0;}else if(p2&&hp2>0&&abs(x2-ix)<25&&abs(y2-iy)<25){pod2=it;atk2+=10;ion=0;}}
  if(tx1>=0){var bw1=pod1==2?28:14;fill(pod1==1?"#FF5722":(pod1==2?"#E040FB":(pod1==3?"#00E5FF":"#FFFF00")));tx1+=vx1;ty1+=vy1;rect(tx1,ty1,bw1,bw1);if(tx1<0||tx1>800||ty1<0||ty1>600)tx1=-50;else{var d1t=atk1+(pod1==2?45:(pod1>0?25:0));for(var i=mobs.length-1;i>=0;i--)if(tx1+bw1>mobs[i].x-12&&tx1<mobs[i].x+12&&ty1+bw1>mobs[i].y-12&&ty1<mobs[i].y+12){mobs[i].hp-=d1t;tx1=-50;if(mobs[i].hp<=0)mobs.splice(i,1);break;}if(tx1>=0&&boss&&tx1+bw1>bx&&tx1<bx+55&&ty1+bw1>byy&&ty1<byy+55){bhp-=d1t;tx1=-50;if(bhp<=0){var f=(boss==2);boss=0;mobs=[];b1x=-50;ondaR=0;esf=[];if(f)trof=1;}}}}
  if(p2&&tx2>=0){var bw2=pod2==2?28:14;fill(pod2==1?"#FF5722":(pod2==2?"#E040FB":(pod2==3?"#00E5FF":"#FFFF00")));tx2+=vx2;ty2+=vy2;rect(tx2,ty2,bw2,bw2);if(tx2<0||tx2>800||ty2<0||ty2>600)tx2=-50;else{var d2t=atk2+(pod2==2?45:(pod2>0?25:0));for(var i=mobs.length-1;i>=0;i--)if(tx2+bw2>mobs[i].x-12&&tx2<mobs[i].x+12&&ty2+bw2>mobs[i].y-12&&ty2<mobs[i].y+12){mobs[i].hp-=d2t;tx2=-50;if(mobs[i].hp<=0)mobs.splice(i,1);break;}if(tx2>=0&&boss&&tx2+bw2>bx&&tx2<bx+55&&ty2+bw2>byy&&ty2<byy+55){bhp-=d2t;tx2=-50;if(bhp<=0){var f2=(boss==2);boss=0;mobs=[];b1x=-50;ondaR=0;esf=[];if(f2)trof=1;}}}}
  var ax=hp1>0?x1:x2,ay=hp1>0?y1:y2;
  for(var i=0;i<mobs.length;i++){var m=mobs[i];if(!m.e){m.x+=m.x<ax?2.5:-2.5;m.y+=m.y<ay?2.5:-2.5;fill("#2E7D32");ellipse(m.x,m.y,25,25);if(hp1>0&&abs(x1+12-m.x)<22&&abs(y1+12-m.y)<22)hp1-=0.8;if(p2&&hp2>0&&abs(x2+12-m.x)<22&&abs(y2+12-m.y)<22)hp2-=0.8;}else{fill("#EEEEEE");ellipse(m.x,m.y,25,25);if(b1x<0){b1x=m.x;b1y=m.y;b1vx=ax<m.x?-8:8;b1vy=(ay-m.y)*0.025;}}}
  if(boss){
    bx+=bvx;byy+=bvy;if(bx<30||bx>715)bvx*=-1;if(byy<40||byy>520)bvy*=-1;
    if(boss==1){fill("#FF9800");ellipse(bx+27,byy+27,55,55);fill(cores[dim]);ellipse(bx+27,byy+27,22,22);if(++ta%90==0&&b1x<0){b1x=bx+20;b1y=byy+20;b1vx=ax<bx?-8:8;b1vy=(ay-byy)*0.03;}}
    else{if(++ttp>=180){ttp=0;bx=random(150,680);byy=random(60,480);bvx=random([-4,4]);bvy=random([-4,4]);}if(++tz>=1500){tz=0;zumbis();}ta++;if(ta%110==0){esf.push({x:bx+27,y:byy+27,vx:7,vy:0},{x:bx+27,y:byy+27,vx:-7,vy:0},{x:bx+27,y:byy+27,vx:0,vy:7},{x:bx+27,y:byy+27,vx:0,vy:-7});}if(ta%190==0&&ondaR==0){ondaR=20;ondaX=bx+27;ondaY=byy+27;}if(fb<100){fb+=0.5;fill("#FFEB3B");rect(bx,byy,55,55);fill("#000000");rect(bx+34,byy+16,11,6);fill("#D50000");rect(bx+10,byy+18,11,4);}else{if(hp1>0){x1+=(bx-x1)*0.006;y1+=(byy-y1)*0.006;}fill("#D500F9");ellipse(bx+27,byy+27,58,58);fill("#FFD700");rect(bx+13,byy-8,28,8);fill("#FFFFFF");ellipse(bx+27,byy+22,16,12);}}
    if(hp1>0&&abs(x1-bx)<35&&abs(y1-byy)<35)hp1-=0.8;if(p2&&hp2>0&&abs(x2-bx)<35&&abs(y2-byy)<35)hp2-=0.8;
  }
  if(ondaR>0){ondaR+=7;noFill();stroke("#E040FB");strokeWeight(4);ellipse(ondaX,ondaY,ondaR,ondaR);noStroke();if(hp1>0&&abs(dist(x1+12,y1+12,ondaX,ondaY)-ondaR/2)<14)hp1-=1.4;if(p2&&hp2>0&&abs(dist(x2+12,y2+12,ondaX,ondaY)-ondaR/2)<14)hp2-=1.4;if(ondaR>550)ondaR=0;}
  for(var i=esf.length-1;i>=0;i--){var e=esf[i];e.x+=e.vx;e.y+=e.vy;fill("#FF1744");ellipse(e.x,e.y,14,14);if(hp1>0&&abs(e.x-(x1+12))<18&&abs(e.y-(y1+12))<18){hp1-=12;esf.splice(i,1);}else if(p2&&hp2>0&&abs(e.x-(x2+12))<18&&abs(e.y-(y2+12))<18){hp2-=12;esf.splice(i,1);}else if(e.x<0||e.x>800||e.y<0||e.y>600)esf.splice(i,1);}
  fill("#FFFFFF");if(dim==9){rect(15,30,770,4);rect(15,585,770,4);rect(15,30,4,559);rect(781,30,4,559);}
  if(b1x>=0){b1x+=b1vx;b1y+=b1vy;ellipse(b1x,b1y,12,12);if(hp1>0&&abs(b1x-(x1+12))<18&&abs(b1y-(y1+12))<18){hp1-=10;b1x=-50;}else if(p2&&hp2>0&&abs(b1x-(x2+12))<18&&abs(b1y-(y2+12))<18){hp2-=10;b1x=-50;}else if(b1x<15||b1x>785||b1y<30||b1y>585)b1x=-50;}
  if(trof){fill("#FFD700");rect(380,270,40,28);rect(394,298,12,16);rect(376,314,48,8);if((hp1>0&&abs(x1-385)<35&&abs(y1-280)<35)||(p2&&hp2>0&&abs(x2-385)<35&&abs(y2-280)<35)){trof=0;fim=1;}}
  if(fim){fill("#FFD700");rect(320,180,160,110);rect(380,290,40,60);rect(300,350,200,30);fill("#00E676");rect(340,410,120,20);fill("#000000");textSize(13);textAlign(CENTER);text("Toque para Reiniciar",400,425);if(hit(340,410,120,20)){fim=trof=0;hp1=100;atk1=25;pod1=0;if(p2){hp2=100;atk2=25;pod2=0;}irDim(0);}}
  if((!p2&&hp1<=0)||(p2&&hp1<=0&&hp2<=0)){hp1=100;if(p2)hp2=100;irDim(dim>0?dim-1:0);}
  fill("#222222");rect(0,0,800,22);if(hp1>0){fill("#00E676");rect(10,6,hp1*1.4,10);}if(p2&&hp2>0){fill("#FF9800");rect(170,6,hp2*1.4,10);}if(boss){fill("#D500F9");rect(540,6,(bhp/bmax)*250,10);}
  fill("#FFFFFF");textSize(11);textAlign(CENTER);text(nomes[dim],415,16);
  dpad(1,7,130,0,188,212);if(p2)dpad(2,677,618,255,152,0);
  fill(255,255,255,45);rect(665,28,120,26,6);fill("#FFFFFF");textSize(11);textAlign(CENTER);text(p2?"P2 ATIVO":"1 Entrar P2",725,45);text("ATK",154,530);if(p2)text("ATK",642,530);
  if(!p2&&hit(665,28,120,26)){p2=1;x2=x1;y2=y1+40;hp2=100;}
}

function frame() {
  // Reestablish drawing defaults every frame. This prevents a stroke/noFill call from
  // accidentally changing the next frame's shapes or causing a mobile browser quirk.
  currentLineWidth = 0;
  ctx.lineWidth = 0;
  ctx.textBaseline = "alphabetic";
  loop();
  requestAnimationFrame(frame);
}
frame();
