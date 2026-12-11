const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const cars = [
    { name: "1. Supra MK4", color: "#ff3e00", maxSpeed: 9, accel: 0.25, drift: 0.94 },
    { name: "2. Skyline R34", color: "#0077ff", maxSpeed: 9.2, accel: 0.26, drift: 0.93 },
    { name: "3. Mustang GT", color: "#ffcc00", maxSpeed: 9.5, accel: 0.22, drift: 0.95 },
    { name: "4. RX-7 FD", color: "#ff0055", maxSpeed: 8.8, accel: 0.28, drift: 0.96 },
    { name: "5. Lancer Evo IX", color: "#ffffff", maxSpeed: 8.7, accel: 0.30, drift: 0.91 },
    { name: "6. Subaru WRX", color: "#1e90ff", maxSpeed: 8.6, accel: 0.29, drift: 0.92 },
    { name: "7. BMW M3 GTR", color: "#c0c0c0", maxSpeed: 9.4, accel: 0.25, drift: 0.94 },
    { name: "8. Porsche 911 GT3", color: "#32cd32", maxSpeed: 9.8, accel: 0.27, drift: 0.90 },
    { name: "9. Lamborghini Huracan", color: "#adff2f", maxSpeed: 10.5, accel: 0.32, drift: 0.89 },
    { name: "10. Ferrari F40", color: "#dc143c", maxSpeed: 10.3, accel: 0.30, drift: 0.91 },
    { name: "11. Nissan Silvia S15", color: "#ff69b4", maxSpeed: 8.5, accel: 0.26, drift: 0.97 },
    { name: "12. Dodge Charger", color: "#333333", maxSpeed: 9.6, accel: 0.21, drift: 0.95 },
    { name: "13. Chevrolet Camaro", color: "#ffa500", maxSpeed: 9.3, accel: 0.23, drift: 0.94 },
    { name: "14. Audi R8 V10", color: "#808080", maxSpeed: 10.0, accel: 0.29, drift: 0.90 },
    { name: "15. Mercedes AMG GT", color: "#00ced1", maxSpeed: 9.7, accel: 0.26, drift: 0.93 },
    { name: "16. McLaren 720S", color: "#ff4500", maxSpeed: 10.8, accel: 0.34, drift: 0.88 },
    { name: "17. Bugatti Chiron", color: "#00008b", maxSpeed: 11.5, accel: 0.35, drift: 0.85 },
    { name: "18. Koenigsegg Jesko", color: "#f5f5f5", maxSpeed: 11.8, accel: 0.36, drift: 0.87 },
    { name: "19. Toyota AE86", color: "#eeeeee", maxSpeed: 8.0, accel: 0.24, drift: 0.98 },
    { name: "20. Cyber-Drift X", color: "#9400d3", maxSpeed: 12.0, accel: 0.40, drift: 0.96 }
];

const carSelect = document.getElementById('carSelect');
const trackSelect = document.getElementById('trackSelect');
const autoTuneStatus = document.getElementById('autoTuneStatus');

cars.forEach((c, index) => {
    let opt = document.createElement('option');
    opt.value = index;
    opt.innerHTML = c.name;
    carSelect.appendChild(opt);
});

let player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    angle: 0,
    vx: 0,
    vy: 0,
    currentCar: cars[0],
    friction: 0.94
};

let skidMarks = [];
let keys = {};

window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

function autoTune() {
    player.currentCar = cars[carSelect.value];
    const track = trackSelect.value;

    if (track === 'asphalt') {
        canvas.style.background = '#2b2b2b';
        player.friction = player.currentCar.drift;
        autoTuneStatus.innerText = "Avto-sozlash: Sport shinalar o'rnatildi.";
    } else if (track === 'rain') {
        canvas.style.background = '#1c2833';
        player.friction = Math.min(0.98, player.currentCar.drift + 0.03);
        autoTuneStatus.innerText = "Avto-sozlash: Yomg'ir shinalari va ABS yoqildi.";
    } else if (track === 'desert') {
        canvas.style.background = '#5c4033';
        player.friction = player.currentCar.drift - 0.04;
        autoTuneStatus.innerText = "Avto-sozlash: Off-road podveska ko'tarildi.";
    }
}

carSelect.addEventListener('change', autoTune);
trackSelect.addEventListener('change', autoTune);

function update() {
    let isDrifting = keys['Space'];
    let currentAccel = player.currentCar.accel;
    let turnSpeed = isDrifting ? 0.075 : 0.045;

    if (keys['ArrowUp'] || keys['KeyW']) {
        player.vx += Math.cos(player.angle) * currentAccel;
        player.vy += Math.sin(player.angle) * currentAccel;
    }
    if (keys['ArrowDown'] || keys['KeyS']) {
        player.vx -= Math.cos(player.angle) * (currentAccel * 0.6);
        player.vy -= Math.sin(player.angle) * (currentAccel * 0.6);
    }
    if (keys['ArrowLeft'] || keys['KeyA']) player.angle -= turnSpeed;
    if (keys['ArrowRight'] || keys['KeyD']) player.angle += turnSpeed;

    let grip = isDrifting ? 0.97 : player.friction;
    player.vx *= grip;
    player.vy *= grip;

    player.x += player.vx;
    player.y += player.vy;

    if (player.x > canvas.width) player.x = 0;
    if (player.x < 0) player.x = canvas.width;
    if (player.y > canvas.height) player.y = 0;
    if (player.y < 0) player.y = canvas.height;

    if (isDrifting && (Math.abs(player.vx) > 2 || Math.abs(player.vy) > 2)) {
        skidMarks.push({ x: player.x, y: player.y, alpha: 0.6 });
        if (skidMarks.length > 300) skidMarks.shift();
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    skidMarks.forEach(mark => {
        ctx.fillStyle = `rgba(0, 0, 0, ${mark.alpha})`;
        ctx.fillRect(mark.x - 4, mark.y - 4, 8, 8);
    });

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    ctx.fillStyle = player.currentCar.color;
    ctx.fillRect(-20, -10, 40, 20);

    ctx.fillStyle = "#111";
    ctx.fillRect(5, -8, 8, 16);

    ctx.fillStyle = "#ffffaa";
    ctx.fillRect(18, -8, 3, 4);
    ctx.fillRect(18, 4, 3, 4);

    ctx.restore();
}

function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

autoTune();
loop();                                                                                      
