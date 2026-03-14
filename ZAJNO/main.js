import * as THREE from 'three';
import vertexShader from './shaders/vertexShader.glsl';
import fragmentShader from './shaders/fragmentShader.glsl';
import LocomotiveScroll from 'locomotive-scroll';
import gsap from 'gsap';

const isDesktop = window.innerWidth >= 1024; // Check if the window width is at least 1024px

if (isDesktop) {
  const locomotiveScroll = new LocomotiveScroll();
  const scene = new THREE.Scene();
  const distance = 200;
  const fov = 2 * Math.atan((window.innerHeight / 2) / distance) * (180 / Math.PI);
  
  // Create camera
  const camera = new THREE.PerspectiveCamera(fov, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = distance;

  // Create renderer
  const renderer = new THREE.WebGLRenderer({
    canvas: document.querySelector('#canvas'),
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const images = document.querySelectorAll('img');
  const planes = [];
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  images.forEach(image => {
    const imagebounds = image.getBoundingClientRect();
    const texture = new THREE.TextureLoader().load(image.src);
    const geometry = new THREE.PlaneGeometry(imagebounds.width, imagebounds.height);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTexture: {
          value: texture,
        },
        uMouse: {
          value: new THREE.Vector2(0.5, 0.5),
        },
        uHover:{
          value: 0,
        },
      },
      vertexShader: vertexShader,
      fragmentShader: fragmentShader,
      transparent: true,
    });
    const plane = new THREE.Mesh(geometry, material);
    plane.position.set(imagebounds.left - window.innerWidth / 2 + imagebounds.width / 2, -imagebounds.top + window.innerHeight / 2 - imagebounds.height / 2, 0);
    planes.push(plane);
    scene.add(plane);
  });

  function updatePlanesPosition() {
    planes.forEach((plane, index) => {
      const image = images[index];
      const imgbounds = image.getBoundingClientRect();
      plane.position.set(imgbounds.left - window.innerWidth / 2 + imgbounds.width / 2, -imgbounds.top + window.innerHeight / 2 - imgbounds.height / 2, 0);
      plane.geometry.dispose(); // Dispose of the old geometry
      plane.geometry = new THREE.PlaneGeometry(imgbounds.width, imgbounds.height); // Create new geometry with updated size
    });
  }

  // Animation loop
  function animate() {
    updatePlanesPosition();
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }
  animate();

  // Handle window resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    updatePlanesPosition();
  });

  window.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = 1 - (event.clientY / window.innerHeight) * 2;
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(planes);

    planes.forEach((plane) => {
      gsap.to(plane.material.uniforms.uHover, { value: 0, duration: 0.5 });
    });
    if (intersects.length > 0) {
      const intersectedPlane = intersects[0];
      const uv = intersectedPlane.uv;
      gsap.to(intersectedPlane.object.material.uniforms.uMouse.value, { x: uv.x, y: uv.y, duration: 0.5 });
      gsap.to(intersectedPlane.object.material.uniforms.uHover, { value: 1, duration: 0.5 });
    }
  });
} 
else {
  // Fallback for mobile devices
  const images = document.querySelectorAll('img');
  images.forEach(image => {
    image.style.opacity = 1; 
  });
}