import * as THREE from 'three';
import vertexShader from './shaders/vertexShader.glsl';
import fragmentShader from './shaders/fragmentShader.glsl';
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/all';
gsap.registerPlugin(ScrollTrigger);

// Create scene, camera and renderer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#canvas'),
  antialias: true,
  alpha: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Create icosahedron geometry
const geometry = new THREE.IcosahedronGeometry(1,20,20); // Removed extra parameters

// Create shader material
const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
        uTime: { value: 0.0 },
        uColorChange: { value:0},
    },
    
});

// Create mesh and add to scene
const sphere = new THREE.Mesh(geometry, material);
sphere.position.y = -1.1;
scene.add(sphere);
camera.position.z = 2;

var tl = gsap.timeline({
    scrollTrigger: {
        trigger: ".landing",
        top:"50",
        start: "00",
        end: "200", 
        scrub: 1,
        markers: true
    }
});
tl.to(sphere.position, {
    y:0.3,
    z:-0.2,
    ease:"power2.inOut",
},"a").to(material.uniforms.uColorChange,{
    value:1,
    ease:"power2.inOut",
},"a")




const clock = new THREE.Clock();
// Render loop
function render() {
    requestAnimationFrame(render);
    material.uniforms.uTime.value = clock.getElapsedTime();
    renderer.render(scene, camera);
}

render();
