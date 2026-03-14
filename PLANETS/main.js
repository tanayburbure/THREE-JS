import "./style.css";
import gsap from "gsap";
import * as THREE from "three";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";

// Scene setup
function setupScene() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    25,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.z = 9;
  
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    canvas: document.getElementById("canvas"),
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);

  return { scene, camera, renderer };
}

// Environment setup
function setupEnvironment(scene) {
  const rgbeLoader = new RGBELoader();
  rgbeLoader.load(
    "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/kloppenheim_02_1k.hdr",
    (texture) => {
      texture.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = texture;
    }
  );
}

// Stars background setup
function createStarBackground(scene) {
  const starGeometry = new THREE.SphereGeometry(50, 64, 64);
  const starTexture = new THREE.TextureLoader().load("./stars.jpg");
  starTexture.colorSpace = THREE.SRGBColorSpace;
  const starMaterial = new THREE.MeshStandardMaterial({
    map: starTexture,
    side: THREE.BackSide,
  });
  const starSphere = new THREE.Mesh(starGeometry, starMaterial);
  scene.add(starSphere);
}
const spheresmesh =[]

// Planet spheres setup
function createPlanetSpheres(scene) {
  const radius = 1.3;
  const segments = 64;
  const textures = [
    "./csilla/color.png",
    "./earth/map.jpg",
    "./venus/map.jpg",
    "./volcanic/color.png",
  ];
  const spheres = new THREE.Group();
  const Orbitradius = 5;

  for (let i = 0; i < 4; i++) {
    const textureLoader = new THREE.TextureLoader();
    const texture = textureLoader.load(textures[i]);
    texture.colorSpace = THREE.SRGBColorSpace;

    const geometry = new THREE.SphereGeometry(radius, segments, segments);
    const material = new THREE.MeshStandardMaterial({ map: texture });
    const sphere = new THREE.Mesh(geometry, material);
    spheresmesh.push(sphere);

    const angle = (i / 4) * (Math.PI * 2);
    sphere.position.x = Orbitradius * Math.cos(angle);
    sphere.position.z = Orbitradius * Math.sin(angle);

    spheres.add(sphere);
  }
  spheres.rotation.x = 0.1;
  spheres.position.y = -0.8;
  scene.add(spheres);

  return spheres;
}

// Scroll handling
let scrollCount = 0; // Added missing variable declaration

function setupScrollHandler(spheres) {
  let lastScrollTime = 0;
  const throttleDelay = 2000;

  window.addEventListener("wheel", (event) => {
    const now = Date.now();
    if (now - lastScrollTime >= throttleDelay) {
      scrollCount = (scrollCount + 1) % 4;
      lastScrollTime = now;
      const direction = event.deltaY > 0 ? "down" : "up";
      const headings = document.querySelectorAll(".headings");

      gsap.to(headings,{
        duration: 1,
          y: `-=${100}%`, 
          ease: "Power2.InOut",
      })
      gsap.to(spheres.rotation, {
        duration: 1,
        y: `-=${Math.PI/2}`,
        ease: "Power2.InOut",
      });

      if (scrollCount === 0){
        gsap.to(headings, {
          duration: 1,
          y: `0`, 
          ease: "Power2.InOut",
        });
      }
    }
  });
}

// Window resize handling
function setupResizeHandler(camera, renderer) {
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
  });
}

const clock = new THREE.Clock();
// Animation loop
function animate(renderer, scene, camera) {
  requestAnimationFrame(() => animate(renderer, scene, camera));
  for (let i = 0; i < spheresmesh.length; i++) {
    const sphere = spheresmesh[i];
    sphere.rotation.y = clock.getElapsedTime() * 0.03    
  }
  renderer.render(scene, camera);
}

// Initialize everything
function init() {
  const { scene, camera, renderer } = setupScene();
  setupEnvironment(scene);
  createStarBackground(scene);
  const spheres = createPlanetSpheres(scene);
  setupScrollHandler(spheres); // Added missing spheres parameter
  setupResizeHandler(camera, renderer);
  animate(renderer, scene, camera);
}

init();
