// ===================== LEVEL DATA =====================
const LEVEL_W = 7200;
const GROUND_Y = 440;

// Each platform: {x, y, w, h, color}
function buildPlatforms() {
  const P = [];
  // Ground segments (with gaps for pits)
  const grounds = [
    [0,    GROUND_Y, 1200, 60],
    [1300, GROUND_Y, 600,  60],
    [2000, GROUND_Y, 800,  60],
    [2900, GROUND_Y, 500,  60],
    [3500, GROUND_Y, 900,  60],
    [4500, GROUND_Y, 700,  60],
    [5300, GROUND_Y, 600,  60],
    [6000, GROUND_Y, 1200, 60],
  ];
  grounds.forEach(([x,y,w,h]) => P.push({x,y,w,h,type:'ground'}));

  // Floating platforms
  const floats = [
    [200, 360, 120],[380, 310, 100],[550, 350, 100],[700, 290, 130],
    [900, 340, 110],[1050,300,100],[1350,360,120],[1500,300,100],
    [1650,250,130],[1800,310,100],[2050,350,110],[2200,290,100],
    [2350,330,100],[2550,280,130],[2700,350,100],[2950,300,120],
    [3100,250,100],[3250,310,110],[3550,360,100],[3700,300,130],
    [3900,250,100],[4050,310,100],[4200,360,110],[4550,340,100],
    [4700,290,120],[4850,350,100],[5100,300,110],[5200,250,100],
    [5350,310,130],[5550,360,100],[5700,300,100],[5900,250,120],
    [6050,310,100],[6200,370,130],[6450,320,100],[6600,280,120],
    [6800,350,110],
  ];
  floats.forEach(([x,y,w]) => P.push({x,y,w,h:16,type:'platform'}));

  return P;
}

// Coins: {x, y, collected}
function buildCoins() {
  const coins = [];
  const positions = [
    130,170,210,250, 410,450, 580,620,660,
    730,770, 930,970,1010, 1070,1100,
    1380,1420, 1520,1560,1600, 1680,1720,1760,
    1830,1870, 2080,2120,2160,
    2230,2270, 2380,2420, 2580,2620,2660,
    2730,2770, 2980,3020, 3130,3170,
    3280,3320, 3580,3620, 3730,3770,3810,
    3930,3970, 4080,4120, 4230,4270,
    4580,4620, 4730,4770, 4870,4910,
    5030,5070, 5130,5170, 5390,5430,5470,
    5590,5630, 5730,5770, 5830,5870,
    6080,6120, 6230,6270,6310, 6480,6520,
    6630,6670, 6830,6870,6910,
  ];
  positions.forEach((cx, i) => {
    coins.push({ x: cx, y: GROUND_Y - 50 - (i%3)*20, collected: false });
  });
  return coins;
}

// Mystery boxes: {x, y, hit, type} type='coin'|'star'
function buildBoxes() {
  return [
    {x:320, y:280, hit:false, type:'coin'},
    {x:820, y:220, hit:false, type:'star'},
    {x:1450,y:230, hit:false, type:'coin'},
    {x:2100,y:240, hit:false, type:'coin'},
    {x:2650,y:200, hit:false, type:'star'},
    {x:3200,y:170, hit:false, type:'coin'},
    {x:3750,y:220, hit:false, type:'coin'},
    {x:4200,y:200, hit:false, type:'star'},
    {x:4800,y:210, hit:false, type:'coin'},
    {x:5500,y:180, hit:false, type:'coin'},
    {x:5900,y:170, hit:false, type:'star'},
    {x:6400,y:210, hit:false, type:'coin'},
    {x:6700,y:210, hit:false, type:'coin'},
  ];
}

// Enemies: {x, y, vx, alive, dir, w, h, patrol}
function buildEnemies() {
  return [
    {x:450,  y:GROUND_Y-30, vx:-1, alive:true, patrol:[350,580], w:28, h:30},
    {x:800,  y:GROUND_Y-30, vx:1,  alive:true, patrol:[720,900], w:28, h:30},
    {x:1100, y:GROUND_Y-30, vx:-1, alive:true, patrol:[1000,1180], w:28, h:30},
    {x:1500, y:270,         vx:1,  alive:true, patrol:[1470,1590], w:28, h:30},
    {x:1750, y:GROUND_Y-30, vx:-1, alive:true, patrol:[1650,1850], w:28, h:30},
    {x:2300, y:GROUND_Y-30, vx:1,  alive:true, patrol:[2200,2450], w:28, h:30},
    {x:2650, y:GROUND_Y-30, vx:-1, alive:true, patrol:[2550,2750], w:28, h:30},
    {x:3100, y:220,         vx:1,  alive:true, patrol:[3070,3180], w:28, h:30},
    {x:3600, y:GROUND_Y-30, vx:-1, alive:true, patrol:[3500,3700], w:28, h:30},
    {x:4000, y:GROUND_Y-30, vx:1,  alive:true, patrol:[3900,4100], w:28, h:30},
    {x:4300, y:330,         vx:-1, alive:true, patrol:[4270,4380], w:28, h:30},
    {x:4700, y:GROUND_Y-30, vx:1,  alive:true, patrol:[4600,4850], w:28, h:30},
    {x:5050, y:270,         vx:-1, alive:true, patrol:[5000,5150], w:28, h:30},
    {x:5600, y:GROUND_Y-30, vx:1,  alive:true, patrol:[5450,5750], w:28, h:30},
    {x:6100, y:GROUND_Y-30, vx:-1, alive:true, patrol:[6000,6200], w:28, h:30},
    {x:6500, y:GROUND_Y-30, vx:1,  alive:true, patrol:[6400,6650], w:28, h:30},
    {x:6900, y:GROUND_Y-30, vx:-1, alive:true, patrol:[6820,7000], w:28, h:30},
  ];
}

// Balloons (decorative): {x, y, color, wobble}
function buildBalloons() {
  const bl = [];
  for (let i = 0; i < 80; i++) {
    bl.push({
      x: 200 + i * 90 + Math.random() * 60,
      y: 80 + Math.random() * 180,
      color: i % 2 === 0 ? '#4fc3f7' : '#f48fb1',
      wobble: Math.random() * Math.PI * 2,
      speed: 0.02 + Math.random() * 0.02,
    });
  }
  return bl;
}

// Flag at end
const FLAG = { x: 7050, y: GROUND_Y - 200, w: 16, h: 200, triggered: false };

// Stars (background decoration)
function buildStars() {
  const s = [];
  for (let i = 0; i < 60; i++) {
    s.push({ x: 100 + i*115, y: 40 + Math.random()*220, r: 6 + Math.random()*8, blink: Math.random()*Math.PI*2 });
  }
  return s;
}

// Cloud data
function buildClouds() {
  const cl = [];
  for (let i = 0; i < 40; i++) {
    cl.push({ x: i * 200 + Math.random()*100, y: 30 + Math.random()*100, w: 80 + Math.random()*80, speed: 0.3 + Math.random()*0.2 });
  }
  return cl;
}
