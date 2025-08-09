// =========================================================================
// app.js (Fully Loaded with AI Object Recognition)
// =========================================================================

const gui = new lil.GUI();

const visualizerParams = {
    bassSensitivity: 1.2,
    midGlow: 0.5,
    trebleSparkle: 0.1,
};

// ======= Basic scene setup =======
const canvas = document.getElementById('bg');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 1);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 6);

window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});

const pl = new THREE.PointLight(0xffffff, 1.2);
pl.position.set(5, 5, 5);
scene.add(pl);
const ambientLight = new THREE.AmbientLight(0x222222);
scene.add(ambientLight);

const baseGeom = new THREE.IcosahedronGeometry(1.2, 2);
const baseMat = new THREE.MeshStandardMaterial({
    color: 0xff0066,
    metalness: 0.25,
    roughness: 0.3,
    emissive: 0x000000,
    flatShading: true,
    wireframe: false,
});
const mainMesh = new THREE.Mesh(baseGeom, baseMat);
scene.add(mainMesh);

const materialFolder = gui.addFolder('Shape Material');
materialFolder.addColor(baseMat, 'color');
materialFolder.add(baseMat, 'metalness', 0, 1);
materialFolder.add(baseMat, 'roughness', 0, 1);
materialFolder.add(baseMat, 'wireframe');

const lightFolder = gui.addFolder('Lighting');
lightFolder.addColor(pl, 'color').name('Point Light Color');
lightFolder.add(pl, 'intensity', 0, 5).name('Point Light');
lightFolder.add(ambientLight, 'intensity', 0, 2).name('Ambient Light');

const vizFolder = gui.addFolder('Music Visualizer');
vizFolder.add(visualizerParams, 'bassSensitivity', 0, 3);
vizFolder.add(visualizerParams, 'midGlow', 0, 1);
vizFolder.add(visualizerParams, 'trebleSparkle', 0, 0.5);

const particlesCount = 800;
const pos = new Float32Array(particlesCount * 3);
for (let i = 0; i < pos.length; i++) {
    pos[i] = (Math.random() - 0.5) * 20;
}
const pGeom = new THREE.BufferGeometry();
pGeom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const pMat = new THREE.PointsMaterial({ size: 0.04, transparent: true, opacity: 0.85, depthWrite: false });
pMat.color = new THREE.Color(0x00ffd5);
const particles = new THREE.Points(pGeom, pMat);
scene.add(particles);

let pointer = { x: 0, y: 0, vx: 0, vy: 0 };
function onPointerMove(e) {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const nx = (clientX / window.innerWidth) * 2 - 1;
    const ny = -(clientY / window.innerHeight) * 2 + 1;
    pointer.vx = nx - pointer.x;
    pointer.vy = ny - pointer.y;
    pointer.x = nx;
    pointer.y = ny;
}
window.addEventListener('mousemove', onPointerMove);
window.addEventListener('touchmove', onPointerMove, { passive: true });

let audioCtx, analyser, dataArray;
let soundEnabled = false;
const toggleSoundBtn = document.getElementById('toggle-sound');

async function initSound() {
    if (!navigator.mediaDevices?.getUserMedia) {
        alert('No microphone/media input available');
        return;
    }
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const src = audioCtx.createMediaStreamSource(stream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    src.connect(analyser);
    dataArray = new Uint8Array(analyser.frequencyBinCount);
}

function updateAudioReactive() {
    if (!analyser) return;
    analyser.getByteFrequencyData(dataArray);
    const bassBand = { start: 0, end: Math.floor(dataArray.length * 0.1) };
    const midBand = { start: Math.floor(dataArray.length * 0.1), end: Math.floor(dataArray.length * 0.4) };
    const trebleBand = { start: Math.floor(dataArray.length * 0.4), end: dataArray.length - 1 };
    const getAverage = (band) => {
        let sum = 0;
        for (let i = band.start; i <= band.end; i++) sum += dataArray[i];
        return (sum / (band.end - band.start + 1)) / 255;
    };
    const bassAvg = getAverage(bassBand);
    const midAvg = getAverage(midBand);
    const trebleAvg = getAverage(trebleBand);
    const targetScale = 1 + bassAvg * visualizerParams.bassSensitivity;
    const midColor = new THREE.Color().setHSL(0.5 + midAvg * visualizerParams.midGlow, 0.8, 0.6);
    pMat.size = 0.04 + trebleAvg * visualizerParams.trebleSparkle;
    gsap.to(mainMesh.scale, { x: targetScale, y: targetScale, z: targetScale, duration: 0.1, ease: "power2.out" });
    mainMesh.material.emissive.lerp(midColor, 0.1);
    pMat.opacity = 0.6 + trebleAvg * 0.4;
}

toggleSoundBtn.addEventListener('click', async () => {
    if (!soundEnabled) {
        await initSound();
        soundEnabled = true;
        toggleSoundBtn.classList.add('active');
        toggleSoundBtn.textContent = 'Sound: On';
    } else {
        soundEnabled = false;
        toggleSoundBtn.classList.remove('active');
        toggleSoundBtn.textContent = 'Sound: Off';
        if (audioCtx) { audioCtx.close(); audioCtx = null; analyser = null; }
    }
});


// =========================================================================
// ======= AI OBJECT RECOGNITION (New Section) =======
// =========================================================================
let webcamEnabled = false;
let videoEl;
let cocoSsdModel = null;

const toggleWebcamBtn = document.getElementById('toggle-webcam');

async function initAIRecognition() {
    console.log("Loading AI model...");
    cocoSsdModel = await cocoSsd.load();
    console.log("AI Model loaded.");
    
    videoEl = document.createElement('video');
    videoEl.autoplay = true;
    videoEl.playsInline = true;

    const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
    videoEl.srcObject = stream;
    
    videoEl.addEventListener('loadeddata', () => {
        webcamEnabled = true;
        detectObjects();
    });
}

async function detectObjects() {
    if (!webcamEnabled || !cocoSsdModel) return;

    const predictions = await cocoSsdModel.detect(videoEl);

    if (predictions.length > 0) {
        const mainPrediction = predictions[0];
        const objectName = mainPrediction.class;
        const confidence = mainPrediction.score;
        const bbox = mainPrediction.bbox;

        const hash = objectName.split('').reduce((acc, char) => char.charCodeAt(0) + acc, 0);
        mainMesh.material.color.setHex(0xffffff * (hash % 1000 / 1000));

        const targetX = (bbox[0] + bbox[2] / 2) / videoEl.width * 2 - 1;
        const targetY = -((bbox[1] + bbox[3] / 2) / videoEl.height * 2 + 1);
        gsap.to(pointer, { x: targetX, y: targetY, duration: 0.5 });

        toggleWebcamBtn.textContent = `AI sees: ${objectName} (${Math.round(confidence * 100)}%)`;
    } else {
        toggleWebcamBtn.textContent = 'AI sees: Nothing';
    }
    
    requestAnimationFrame(detectObjects);
}

toggleWebcamBtn.addEventListener('click', async () => {
    if (!webcamEnabled) {
        toggleWebcamBtn.disabled = true;
        toggleWebcamBtn.textContent = 'Loading AI...';
        await initAIRecognition();
        toggleWebcamBtn.disabled = false;
        toggleWebcamBtn.classList.add('active');
    } else {
        webcamEnabled = false;
        cocoSsdModel = null;
        toggleWebcamBtn.classList.remove('active');
        toggleWebcamBtn.textContent = 'Webcam: Off';
        if (videoEl && videoEl.srcObject) {
            videoEl.srcObject.getTracks().forEach(t => t.stop());
            videoEl.srcObject = null;
        }
    }
});


// ======= AI Texture Generation =======
document.getElementById('generate-ai').addEventListener('click', async () => {
    const prompt = document.getElementById('prompt').value.trim();
    if (!prompt) return alert('Enter a prompt');
    const btn = document.getElementById('generate-ai');
    btn.disabled = true;
    btn.textContent = 'Generating...';
    try {
        const resp = await fetch('/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt })
        });
        const data = await resp.json();
        if (data.imageBase64) {
            const img = new Image();
            img.src = 'data:image/png;base64,' + data.imageBase64;
            img.onload = () => {
                const tex = new THREE.Texture(img);
                tex.needsUpdate = true;
                mainMesh.material.map = tex;
                mainMesh.material.needsUpdate = true;
            };
        } else {
            alert('Server returned no image. See console.');
            console.log(data);
        }
    } catch (err) {
        console.error(err);
        alert('Failed to generate image.');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Generate AI Texture';
    }
});


// ======= UNIFIED & CORRECTED Animation loop =======
let t = 0;
function animate() {
    requestAnimationFrame(animate);
    t += 0.01;
    if (soundEnabled) {
        updateAudioReactive();
    }
    mainMesh.rotation.x += 0.01 + pointer.vy * 0.2;
    mainMesh.rotation.y += 0.01 + pointer.vx * 0.2;
    gsap.to(mainMesh.position, { x: pointer.x * 2, y: pointer.y * 1.5, duration: 0.6, ease: "power2.out" });
    const positions = pGeom.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(t + i * 0.0005) * 0.0008;
        positions[i] += (mainMesh.position.x * 0.02 - positions[i]) * 0.002;
    }
    pGeom.attributes.position.needsUpdate = true;
    camera.position.x += (pointer.x * 2 - camera.position.x) * 0.05;
    camera.position.y += (pointer.y * 1.1 - camera.position.y) * 0.05;
    pointer.vx *= 0.92;
    pointer.vy *= 0.92;
    renderer.render(scene, camera);
}

animate();