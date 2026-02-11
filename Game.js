import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';

// --- Configuration ---
const MAP_SIZE = 2000; // Total world size
const CHUNK_RES = 100; // Terrain detail
const MOVE_SPEED = 0.5;

// --- Setup Scene ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // Sky blue
scene.fog = new THREE.FogExp2(0x87ceeb, 0.002);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 5000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('game-container').appendChild(renderer.domElement);

// --- Lighting ---
const light = new THREE.DirectionalLight(0xffffff, 1.0);
light.position.set(100, 100, 50);
scene.add(light);
scene.add(new THREE.AmbientLight(0x404040));

// --- Terrain Generation ---
const geometry = new THREE.PlaneGeometry(MAP_SIZE, MAP_SIZE, CHUNK_RES, CHUNK_RES);
geometry.rotateX(-Math.PI / 2);

// Simple Procedural Height (Displacement)
const vertices = geometry.attributes.position.array;
for (let i = 0; i < vertices.length; i += 3) {
    const x = vertices[i];
    const z = vertices[i + 2];
    // Create rolling hills using math
    vertices[i + 1] = Math.sin(x / 50) * Math.cos(z / 50) * 10; 
}
geometry.computeVertexNormals();

const material = new THREE.MeshLambertMaterial({ color: 0x3d4d21 }); // Dark forest green
const terrain = new THREE.Mesh(geometry, material);
scene.add(terrain);

// --- FPS Controls ---
const controls = new PointerLockControls(camera, document.body);
document.addEventListener('click', () => controls.lock());

let moveForward = false, moveBackward = false, moveLeft = false, moveRight = false;
const onKeyDown = (e) => {
    switch (e.code) {
        case 'KeyW': moveForward = true; break;
        case 'KeyS': moveBackward = true; break;
        case 'KeyA': moveLeft = true; break;
        case 'KeyD': moveRight = true; break;
    }
};
const onKeyUp = (e) => {
    switch (e.code) {
        case 'KeyW': moveForward = false; break;
        case 'KeyS': moveBackward = false; break;
        case 'KeyA': moveLeft = false; break;
        case 'KeyD': moveRight = false; break;
    }
};
document.addEventListener('keydown', onKeyDown);
document.addEventListener('keyup', onKeyUp);

// --- Game Loop ---
const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();

function animate() {
    requestAnimationFrame(animate);

    if (controls.isLocked) {
        direction.z = Number(moveForward) - Number(moveBackward);
        direction.x = Number(moveRight) - Number(moveLeft);
        direction.normalize();

        if (moveForward || moveBackward) velocity.z -= direction.z * MOVE_SPEED;
        if (moveLeft || moveRight) velocity.x -= direction.x * MOVE_SPEED;

        controls.moveRight(-velocity.x);
        controls.moveForward(-velocity.z);

        velocity.multiplyScalar(0.9); // Friction
        
        // Update UI Coords
        document.getElementById('coords').innerText = 
            `X: ${Math.floor(camera.position.x)}, Z: ${Math.floor(camera.position.z)}`;
    }

    renderer.render(scene, camera);
}
animate();