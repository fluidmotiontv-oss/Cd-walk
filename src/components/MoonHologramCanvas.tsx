import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface MoonHologramCanvasProps {
  speed?: number;
  show1080Grid?: boolean;
}

export const MoonHologramCanvas: React.FC<MoonHologramCanvasProps> = ({
  speed = 0.005,
  show1080Grid = true,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth || 300;
    const height = container.clientHeight || 300;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 5.2;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Procedural Moon Texture Canvas
    const moonCanvas = document.createElement('canvas');
    moonCanvas.width = 512;
    moonCanvas.height = 256;
    const ctx = moonCanvas.getContext('2d')!;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = '#1e293b';
    for (let i = 0; i < 90; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 256;
      const r = Math.random() * 22 + 4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.18)';
    ctx.lineWidth = 1;
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }

    const moonTexture = new THREE.CanvasTexture(moonCanvas);
    const moonGeo = new THREE.SphereGeometry(1.5, 64, 64);
    const moonMat = new THREE.MeshPhongMaterial({
      map: moonTexture,
      bumpScale: 0.05,
      shininess: 15,
      color: new THREE.Color(0xdbeafe),
      emissive: new THREE.Color(0x0284c7),
      emissiveIntensity: 0.1,
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    scene.add(moonMesh);

    const wireGeo = new THREE.SphereGeometry(1.52, 24, 24);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00f3ff,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    scene.add(wireMesh);

    const ringGeo = new THREE.TorusGeometry(2.2, 0.02, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff, transparent: true, opacity: 0.8 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 3;
    scene.add(ringMesh);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);
    const dirLight1 = new THREE.DirectionalLight(0x00f3ff, 2.5);
    dirLight1.position.set(5, 3, 5);
    scene.add(dirLight1);

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      moonMesh.rotation.y += speed;
      wireMesh.rotation.y += speed * 1.2;
      ringMesh.rotation.z += 0.008;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      scene.clear();
      renderer.dispose();
    };
  }, [speed, show1080Grid]);

  return (
    <div className="relative w-full h-full min-h-[220px] flex items-center justify-center overflow-hidden rounded-xl border border-cyan-500/20 bg-[#070b14]/80 backdrop-blur-md">
      <div ref={mountRef} className="w-full h-full absolute inset-0" />
      <div className="absolute top-2 left-2 flex items-center gap-1.5 pointer-events-none z-10">
        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
        <span className="text-[10px] font-mono tracking-widest text-cyan-400 font-bold uppercase">
          1080p MOON GRID (1,080 MI)
        </span>
      </div>
    </div>
  );
};
