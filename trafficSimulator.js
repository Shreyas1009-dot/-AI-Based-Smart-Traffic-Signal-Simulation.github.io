
const grassImg = new Image();
grassImg.src = "Untitled design.png";

const carImg = new Image();
carImg.src = "sport-car.png";


 
let currentMode = "manual"; // manual | fixed | ai
let aiCooldown = 0;

const canvas = document.getElementById("simCanvas");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;
}
window.addEventListener("resize", resize);
resize();


const signalText = document.getElementById("signalStatus");
const volumeSlider = document.getElementById("trafficVolume");
const modeSelect = document.getElementById("modeSelect");
const carCounter = document.getElementById("carCounter");

if (modeSelect) {
  currentMode = modeSelect.value;
  modeSelect.addEventListener("change", () => {
    currentMode = modeSelect.value;
  });
}


let carsNS = [];
let carsEW = [];
let signal = "NS";

let spawnRate = 1500;
const speed = 2;

const carEWWidth = 70;
const carNSHeight = 70;


const intersectionTop = () => canvas.height / 2 - 90;
const intersectionBottom = () => canvas.height / 2 + 90;
const intersectionLeft = () => canvas.width / 2 - 90;
const intersectionRight = () => canvas.width / 2 + 90;

/* Stop lines */
const stopNS = () => canvas.height / 2 - 110;
const stopEW = () => canvas.width / 2 - 110;


if (volumeSlider) {
  spawnRate = 3000 - volumeSlider.value * 400;
  volumeSlider.addEventListener("input", () => {
    spawnRate = 3000 - volumeSlider.value * 400;
  });
}


setInterval(() => {
  carsNS.push({ y: -carNSHeight });
  carsEW.push({ x: -carEWWidth });
}, spawnRate);


setInterval(() => {
  if (currentMode === "fixed") {
    signal = signal === "NS" ? "EW" : "NS";
    signalText.innerText =
      signal === "NS" ? "North–South" : "West–East";
  }
}, 6000);


window.resetSimulation = function () {
  carsNS = [];
  carsEW = [];
};


function countWaitingCars() {
  let ns = 0;
  let ew = 0;

  carsNS.forEach(c => {
    if (c.y + carNSHeight >= stopNS() - 5 && c.y < stopNS() + 5) {
      ns++;
    }
  });

  carsEW.forEach(c => {
    if (c.x + carEWWidth >= stopEW() - 5 && c.x < stopEW() + 5) {
      ew++;
    }
  });

  return { ns, ew };
}

function aiDecision() {
  if (aiCooldown > 0) {
    aiCooldown--;
    return;
  }

  const { ns, ew } = countWaitingCars();

  const unsafe =
    carsNS.some(c => c.y + carNSHeight > intersectionTop() && c.y < intersectionBottom()) ||
    carsEW.some(c => c.x + carEWWidth > intersectionLeft() && c.x < intersectionRight());

  if (unsafe) {
    if (window.updateAIMessage) {
      window.updateAIMessage("Cars inside intersection cleared safely.");
    }
    return;
  }

  if (ns > ew && signal !== "NS") {
    signal = "NS";
    signalText.innerText = "North–South";
    if (window.updateAIMessage) {
      window.updateAIMessage(`AI prioritized North–South (${ns} vs ${ew})`);
    }
  }

  if (ew > ns && signal !== "EW") {
    signal = "EW";
    signalText.innerText = "West–East";
    if (window.updateAIMessage) {
      window.updateAIMessage(`AI prioritized West–East (${ew} vs ${ns})`);
    }
  }

  aiCooldown = 180; 
}


function drawGrass() {
  if (grassImg.complete) {
    ctx.drawImage(grassImg, 0, 0, canvas.width, canvas.height);
  }
}

function drawRoad() {
  const roadWidth = 180;

  ctx.fillStyle = "#2e2e2e";
  ctx.fillRect(canvas.width / 2 - roadWidth / 2, 0, roadWidth, canvas.height);
  ctx.fillRect(0, canvas.height / 2 - roadWidth / 2, canvas.width, roadWidth);

  ctx.strokeStyle = "#ffffff";
  ctx.setLineDash([20, 20]);
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, canvas.height / 2);
  ctx.lineTo(canvas.width, canvas.height / 2);
  ctx.stroke();

  ctx.setLineDash([]);
}

function drawSignals() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  ctx.fillStyle = signal === "NS" ? "green" : "red";
  ctx.beginPath(); ctx.arc(cx, cy - 130, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy + 130, 12, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = signal === "EW" ? "green" : "red";
  ctx.beginPath(); ctx.arc(cx - 130, cy, 12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 130, cy, 12, 0, Math.PI * 2); ctx.fill();
}


function drawCars() {

  carsNS.forEach(c => {
    const frontNS = c.y + carNSHeight;
    const insideNS =
      frontNS > intersectionTop() && c.y < intersectionBottom();

    if (
      signal === "NS" ||
      frontNS < stopNS() ||
      insideNS
    ) {
      c.y += speed;
    }

    ctx.save();
    ctx.translate(canvas.width / 2, c.y + carNSHeight / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(carImg, -carNSHeight / 2, -25, carNSHeight, 50);
    ctx.restore();
  });

  carsEW.forEach(c => {
    const frontEW = c.x + carEWWidth;
    const insideEW =
      frontEW > intersectionLeft() && c.x < intersectionRight();

    if (
      signal === "EW" ||
      frontEW < stopEW() ||
      insideEW
    ) {
      c.x += speed;
    }

    ctx.drawImage(carImg, c.x, canvas.height / 2 - 25, carEWWidth, 50);
  });

  carsNS = carsNS.filter(c => c.y < canvas.height + 100);
  carsEW = carsEW.filter(c => c.x < canvas.width + 100);
}

/* ===========================
   MAIN LOOP
=========================== */
function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (currentMode === "ai") {
    aiDecision();
  }

  drawGrass();
  drawRoad();
  drawSignals();
  drawCars();

  if (carCounter) {
    const { ns, ew } = countWaitingCars();
    carCounter.innerText = `NS: ${ns} | EW: ${ew}`;
  }

  requestAnimationFrame(loop);
}
loop();
