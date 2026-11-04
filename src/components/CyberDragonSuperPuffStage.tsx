import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { audioEngine } from '../services/audioEngine';
import { Stage3DMode, SomaticTelemetry } from '../types';
import { Eye, Radio, Sparkles, Box, Footprints, Camera, Zap, Sliders, Flame, Palette, Activity, Plane, ArrowDown, Compass } from 'lucide-react';

interface Props {
  telemetry?: SomaticTelemetry;
  activeAssetId?: string;
  isSpeaking: boolean;
  onSelectAsset?: (assetId: string) => void;
}

export type ColorTheme = 'SOVEREIGN_CYAN' | 'EMERALD_PLASMA' | 'CYBERPUNK_NEON' | 'SOLAR_FLARE';

export const CyberDragonSuperPuffStage: React.FC<Props> = ({
  telemetry,
  activeAssetId,
  isSpeaking,
  onSelectAsset,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [isWalking, setIsWalking] = useState(true);
  const [isFlying, setIsFlying] = useState(false);
  const [viewPreset, setViewPreset] = useState<Stage3DMode>('STAGECENTER');
  const [stageStats, setStageStats] = useState({ fps: 60, mouthAngle: 0, plasmaIntensity: 432, dbPulse: -10.5 });

  // WebGL FX State
  const [glowIntensity, setGlowIntensity] = useState<number>(0.7);
  const [particleSpeed, setParticleSpeed] = useState<number>(1.2);
  const [colorTheme, setColorTheme] = useState<ColorTheme>('SOVEREIGN_CYAN');
  const [isLaserFiring, setIsLaserFiring] = useState(false);
  const [isPressureVentActive, setIsPressureVentActive] = useState(false);
  const [showFxControls, setShowFxControls] = useState(false);

  // References to THREE & Post-Processing objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const targetCamPosRef = useRef(new THREE.Vector3(0, 2.2, 10.5));
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const composerRef = useRef<EffectComposer | null>(null);
  const bloomPassRef = useRef<UnrealBloomPass | null>(null);

  const dragonRootRef = useRef<THREE.Group | null>(null);
  const dragonHeadRef = useRef<THREE.Group | null>(null);
  const dragonJawRef = useRef<THREE.Group | null>(null);
  const chestCoreMeshRef = useRef<THREE.Mesh | null>(null);
  const purplePlasmaCageRef = useRef<THREE.Mesh | null>(null);
  const purpleVentParticlesRef = useRef<THREE.Points | null>(null);
  const scaleOutlineMeshRef = useRef<THREE.Mesh | null>(null);
  const plasmaPointLightRef = useRef<THREE.PointLight | null>(null);
  const laserBeamMeshRef = useRef<THREE.Mesh | null>(null);
  const laserShockwaveRef = useRef<THREE.Mesh | null>(null);
  const dragonEyesRef = useRef<THREE.Mesh[]>([]);
  const dragonWingsRef = useRef<THREE.Group[]>([]);
  const wingMembranesRef = useRef<THREE.Mesh[]>([]);
  const dragonLegsRef = useRef<{ hip: THREE.Group; knee: THREE.Mesh }[]>([]);
  const binaryParticlesRef = useRef<THREE.Points | null>(null);

  // Refs for animation loop
  const audioDataRef = useRef({ volume: 0, lowFreq: 0, midFreq: 0, highFreq: 0, mouthOpen: 0 });
  const telemetryRef = useRef(telemetry);
  const fxRef = useRef({ glowIntensity, particleSpeed, colorTheme, isLaserFiring, isPressureVentActive, isFlying });

  useEffect(() => {
    telemetryRef.current = telemetry;
  }, [telemetry]);

  useEffect(() => {
    fxRef.current = { glowIntensity, particleSpeed, colorTheme, isLaserFiring, isPressureVentActive, isFlying };
  }, [glowIntensity, particleSpeed, colorTheme, isLaserFiring, isPressureVentActive, isFlying]);

  useEffect(() => {
    const unsubscribe = audioEngine.subscribe((data) => {
      audioDataRef.current = data;
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const width = container.clientWidth;
    const height = container.clientHeight || 500;

    // 1. Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x030712);
    scene.fog = new THREE.FogExp2(0x030712, 0.032);

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 2.2, 10.5);
    cameraRef.current = camera;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.85;
    rendererRef.current = renderer;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 4. OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 25;
    controls.minDistance = 3;
    controlsRef.current = controls;

    // 5. Post-Processing Bloom Setup
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.6,
      0.25,
      0.35
    );
    composer.addPass(bloomPass);
    composerRef.current = composer;
    bloomPassRef.current = bloomPass;

    // 6. Balanced Lighting
    const ambientLight = new THREE.AmbientLight(0x1e1b4b, 1.8);
    scene.add(ambientLight);

    const cyanSpot = new THREE.SpotLight(0x00f3ff, 6, 25, Math.PI / 4, 0.5);
    cyanSpot.position.set(-6, 8, 6);
    scene.add(cyanSpot);

    const goldSpot = new THREE.SpotLight(0xf59e0b, 5, 25, Math.PI / 4, 0.5);
    goldSpot.position.set(6, 8, 4);
    scene.add(goldSpot);

    const plasmaPointLight = new THREE.PointLight(0x10b981, 2.8, 14);
    plasmaPointLight.position.set(3, 0.5, 2);
    scene.add(plasmaPointLight);
    plasmaPointLightRef.current = plasmaPointLight;

    // -------------------------------------------------------------
    // CYBER DRAGON "SUPER PUFF" 3D AVATAR MODEL
    // -------------------------------------------------------------
    const dragonRoot = new THREE.Group();
    dragonRootRef.current = dragonRoot;
    dragonRoot.position.set(0, 0, 0);

    // Materials
    const goldArmorMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.95,
      roughness: 0.15,
      wireframe: wireframeMode,
    });

    const darkBodyMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.85,
      roughness: 0.25,
      wireframe: wireframeMode,
    });

    const cyanEmissiveMat = new THREE.MeshStandardMaterial({
      color: 0x00f3ff,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.0,
      wireframe: wireframeMode,
    });

    // Main Torso Body
    const torsoGeo = new THREE.IcosahedronGeometry(1.6, 2);
    const torsoMesh = new THREE.Mesh(torsoGeo, darkBodyMat);
    torsoMesh.position.set(0, 0.5, 0);
    dragonRoot.add(torsoMesh);

    // Hexagonal Glowing Chest Core ("Super Puff Engine")
    const chestCoreGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.3, 6);
    chestCoreGeo.rotateX(Math.PI / 2);
    const chestCoreMesh = new THREE.Mesh(chestCoreGeo, cyanEmissiveMat);
    chestCoreMesh.position.set(0, 0.6, 1.3);
    dragonRoot.add(chestCoreMesh);
    chestCoreMeshRef.current = chestCoreMesh;

    // Purple Plasma Energy Cube (Enigma Regulator Cage)
    const purplePlasmaGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
    const purplePlasmaMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 1.8,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });
    const purplePlasmaMesh = new THREE.Mesh(purplePlasmaGeo, purplePlasmaMat);
    purplePlasmaMesh.position.set(0, 0.6, 1.3);
    dragonRoot.add(purplePlasmaMesh);
    purplePlasmaCageRef.current = purplePlasmaMesh;

    // Purple Plasma Burst Particles
    const pCount = 120;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let p = 0; p < pCount * 3; p += 3) {
      pPos[p] = (Math.random() - 0.5) * 0.8;
      pPos[p + 1] = (Math.random() - 0.5) * 0.8;
      pPos[p + 2] = (Math.random() - 0.5) * 0.8;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const purpleParticles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        color: 0xc084fc,
        size: 0.12,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      })
    );
    purpleParticles.position.set(0, 0.6, 1.3);
    purpleVentParticlesRef.current = purpleParticles;
    dragonRoot.add(purpleParticles);

    // Neck Spine
    const neckGeo = new THREE.CylinderGeometry(0.6, 0.9, 1.8, 8);
    const neckMesh = new THREE.Mesh(neckGeo, darkBodyMat);
    neckMesh.position.set(0, 1.6, 0.8);
    neckMesh.rotation.x = Math.PI / 6;
    dragonRoot.add(neckMesh);

    // Head Assembly Group
    const headGroup = new THREE.Group();
    dragonHeadRef.current = headGroup;
    headGroup.position.set(0, 2.5, 1.3);

    // Cranium / Upper Skull
    const craniumGeo = new THREE.ConeGeometry(1.0, 2.0, 6);
    craniumGeo.rotateX(Math.PI / 2);
    const craniumMesh = new THREE.Mesh(craniumGeo, goldArmorMat);
    craniumMesh.position.set(0, 0.2, 0.2);
    headGroup.add(craniumMesh);

    // Snout
    const snoutGeo = new THREE.BoxGeometry(0.8, 0.5, 1.4);
    const snoutMesh = new THREE.Mesh(snoutGeo, darkBodyMat);
    snoutMesh.position.set(0, 0.1, 1.0);
    headGroup.add(snoutMesh);

    // Golden Antlers / Horns
    for (let side = -1; side <= 1; side += 2) {
      const hornGroup = new THREE.Group();
      hornGroup.position.set(side * 0.6, 0.8, -0.2);
      const branch1 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.6, 5), goldArmorMat);
      branch1.rotation.set(-Math.PI / 4, side * (Math.PI / 6), side * (Math.PI / 6));
      hornGroup.add(branch1);
      const branch2 = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.0, 5), goldArmorMat);
      branch2.position.set(side * 0.2, 0.7, -0.3);
      branch2.rotation.set(-Math.PI / 3, side * (Math.PI / 4), 0);
      hornGroup.add(branch2);
      headGroup.add(hornGroup);
    }

    // Glowing Cyber Eyes
    const eyeGeo = new THREE.SphereGeometry(0.16, 16, 16);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x00f3ff, emissive: 0x06b6d4, emissiveIntensity: 1.2 });
    const eyeLeft = new THREE.Mesh(eyeGeo, eyeMat);
    eyeLeft.position.set(-0.4, 0.3, 0.8);
    const eyeRight = new THREE.Mesh(eyeGeo, eyeMat);
    eyeRight.position.set(0.4, 0.3, 0.8);
    headGroup.add(eyeLeft);
    headGroup.add(eyeRight);
    dragonEyesRef.current = [eyeLeft, eyeRight];

    // Articulated Lower Jaw
    const jawGroup = new THREE.Group();
    dragonJawRef.current = jawGroup;
    jawGroup.position.set(0, -0.15, 0.4);
    const jawGeo = new THREE.BoxGeometry(0.75, 0.3, 1.2);
    const jawMesh = new THREE.Mesh(jawGeo, darkBodyMat);
    jawMesh.position.set(0, -0.12, 0.5);
    jawGroup.add(jawMesh);

    // Teeth
    const toothGeo = new THREE.ConeGeometry(0.05, 0.2, 4);
    for (let t = -0.25; t <= 0.25; t += 0.12) {
      const tooth = new THREE.Mesh(toothGeo, cyanEmissiveMat);
      tooth.rotation.x = Math.PI;
      tooth.position.set(t, 0.05, 0.95);
      jawGroup.add(tooth);
    }
    headGroup.add(jawGroup);

    // Laser Beam Blast Cannon FX
    const laserGeo = new THREE.CylinderGeometry(0.25, 0.05, 18, 16);
    laserGeo.rotateX(Math.PI / 2);
    const laserMat = new THREE.MeshBasicMaterial({
      color: 0x00f3ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
    });
    const laserBeamMesh = new THREE.Mesh(laserGeo, laserMat);
    laserBeamMesh.position.set(0, 0.1, 9.5);
    headGroup.add(laserBeamMesh);
    laserBeamMeshRef.current = laserBeamMesh;

    // Expanding Shockwave Ring
    const shockwaveGeo = new THREE.RingGeometry(0.2, 1.2, 32);
    const shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0xff0077,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
    });
    const shockwaveMesh = new THREE.Mesh(shockwaveGeo, shockwaveMat);
    shockwaveMesh.position.set(0, 0.1, 1.8);
    headGroup.add(shockwaveMesh);
    laserShockwaveRef.current = shockwaveMesh;

    dragonRoot.add(headGroup);

    // 4 Articulated Legs
    const legs: { hip: THREE.Group; knee: THREE.Mesh }[] = [];
    const legPositions = [
      { x: -1.1, z: 0.8, isFront: true },
      { x: 1.1, z: 0.8, isFront: true },
      { x: -1.2, z: -0.8, isFront: false },
      { x: 1.2, z: -0.8, isFront: false },
    ];
    legPositions.forEach((pos) => {
      const hipGroup = new THREE.Group();
      hipGroup.position.set(pos.x, 0.2, pos.z);

      const thighGeo = new THREE.CylinderGeometry(0.35, 0.25, 1.2, 8);
      thighGeo.translate(0, -0.6, 0);
      const thighMesh = new THREE.Mesh(thighGeo, goldArmorMat);
      hipGroup.add(thighMesh);

      const shinGeo = new THREE.CylinderGeometry(0.22, 0.15, 1.1, 8);
      shinGeo.translate(0, -0.55, 0.2);
      const shinMesh = new THREE.Mesh(shinGeo, darkBodyMat);
      shinMesh.position.set(0, -1.1, 0);
      hipGroup.add(shinMesh);

      const footGeo = new THREE.BoxGeometry(0.45, 0.18, 0.7);
      const footMesh = new THREE.Mesh(footGeo, goldArmorMat);
      footMesh.position.set(0, -1.6, 0.3);
      hipGroup.add(footMesh);

      dragonRoot.add(hipGroup);
      legs.push({ hip: hipGroup, knee: shinMesh });
    });
    dragonLegsRef.current = legs;

    // Horizon / Enigma Rolling Metallic Wave Wings
    const wingGroups: THREE.Group[] = [];
    const membranes: THREE.Mesh[] = [];
    for (let side = -1; side <= 1; side += 2) {
      const wingGroup = new THREE.Group();
      wingGroup.position.set(side * 1.2, 1.1, -0.2);

      const mainBone = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.1, 3.2, 8), goldArmorMat);
      mainBone.rotation.z = side * (Math.PI / 3);
      mainBone.position.set(side * 1.2, 0.8, 0);
      wingGroup.add(mainBone);

      const membraneGeo = new THREE.PlaneGeometry(3.6, 2.8, 16, 16);
      membraneGeo.rotateX(Math.PI / 2);
      const membraneMat = new THREE.MeshStandardMaterial({
        color: side === 1 ? 0x00f3ff : 0xa855f7,
        metalness: 0.9,
        roughness: 0.1,
        emissive: 0x0284c7,
        emissiveIntensity: 0.6,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
      });
      const membrane = new THREE.Mesh(membraneGeo, membraneMat);
      membrane.position.set(side * 1.8, 0.3, -1.1);
      wingGroup.add(membrane);

      dragonRoot.add(wingGroup);
      wingGroups.push(wingGroup);
      membranes.push(membrane);
    }
    dragonWingsRef.current = wingGroups;
    wingMembranesRef.current = membranes;

    // Cybernetic Tail
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.2, -1.4);
    for (let i = 0; i < 6; i++) {
      const segGeo = new THREE.ConeGeometry(0.35 - i * 0.05, 0.8, 6);
      segGeo.rotateX(-Math.PI / 2);
      const segMesh = new THREE.Mesh(segGeo, i % 2 === 0 ? goldArmorMat : cyanEmissiveMat);
      segMesh.position.set(0, -i * 0.1, -i * 0.65);
      tailGroup.add(segMesh);
    }
    dragonRoot.add(tailGroup);

    // Glowing Scale Wireframe Outline Overlay
    const scaleOutlineGeo = new THREE.IcosahedronGeometry(1.68, 2);
    const scaleOutlineMat = new THREE.MeshBasicMaterial({
      color: 0x00f3ff,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const scaleOutlineMesh = new THREE.Mesh(scaleOutlineGeo, scaleOutlineMat);
    scaleOutlineMesh.position.set(0, 0.5, 0);
    dragonRoot.add(scaleOutlineMesh);
    scaleOutlineMeshRef.current = scaleOutlineMesh;

    scene.add(dragonRoot);

    // Binary Waterfall Stream
    const binaryCount = 300;
    const binaryGeo = new THREE.BufferGeometry();
    const binaryPositions = new Float32Array(binaryCount * 3);
    for (let b = 0; b < binaryCount * 3; b += 3) {
      binaryPositions[b] = (Math.random() - 0.5) * 16;
      binaryPositions[b + 1] = (Math.random() - 0.5) * 12;
      binaryPositions[b + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    binaryGeo.setAttribute('position', new THREE.BufferAttribute(binaryPositions, 3));
    const binaryParticles = new THREE.Points(
      binaryGeo,
      new THREE.PointsMaterial({ color: 0x00f3ff, size: 0.09, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending })
    );
    binaryParticlesRef.current = binaryParticles;
    scene.add(binaryParticles);

    // Stage Floor Grid
    const gridFloor = new THREE.GridHelper(24, 24, 0x00f3ff, 0x1e293b);
    gridFloor.position.y = -1.5;
    scene.add(gridFloor);

    // -------------------------------------------------------------
    // ANIMATION & LOCOMOTION LOOP
    // -------------------------------------------------------------
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();
      const audio = audioDataRef.current;
      const currentTelemetry = telemetryRef.current;
      const currentFx = fxRef.current;

      // Smooth Camera Glide (Lerp Camera Position)
      if (cameraRef.current) {
        cameraRef.current.position.lerp(targetCamPosRef.current, 0.06);
      }

      // Update Orbit Controls
      if (controlsRef.current) {
        controlsRef.current.update();
      }

      const rawDb = currentTelemetry?.pyAudio?.amplitudeDb ?? -10.5;
      const dbNormalized = Math.max(0, Math.min(1, (rawDb + 35) / 35));
      const pulseWave = Math.sin(time * 3 * currentFx.particleSpeed) * 0.1 + dbNormalized * 0.5;

      let themePrimaryColor = new THREE.Color(0x00f3ff);
      let themeSecondaryColor = new THREE.Color(0xf59e0b);
      if (currentFx.colorTheme === 'EMERALD_PLASMA') {
        themePrimaryColor = new THREE.Color(0x10b981);
        themeSecondaryColor = new THREE.Color(0x34d399);
      } else if (currentFx.colorTheme === 'CYBERPUNK_NEON') {
        themePrimaryColor = new THREE.Color(0xa855f7);
        themeSecondaryColor = new THREE.Color(0xff0077);
      } else if (currentFx.colorTheme === 'SOLAR_FLARE') {
        themePrimaryColor = new THREE.Color(0xf59e0b);
        themeSecondaryColor = new THREE.Color(0xef4444);
      }

      // Dynamic WebGL Post-Processing Bloom Pass Intensity
      if (bloomPassRef.current) {
        bloomPassRef.current.strength = (0.35 + pulseWave * 0.45 + audio.volume * 0.3) * currentFx.glowIntensity;
      }

      // 1. Purple Plasma Energy Cube & Vent Particles Animation
      if (purplePlasmaCageRef.current) {
        purplePlasmaCageRef.current.rotation.x += 0.02 * currentFx.particleSpeed;
        purplePlasmaCageRef.current.rotation.y += 0.03 * currentFx.particleSpeed;
        if (currentFx.isPressureVentActive) {
          const ventPulse = Math.sin(time * 15) * 0.2 + 1.4;
          purplePlasmaCageRef.current.scale.set(ventPulse, ventPulse, ventPulse);
          (purplePlasmaCageRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 3.5;
        } else {
          purplePlasmaCageRef.current.scale.set(1, 1, 1);
          (purplePlasmaCageRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.2 + Math.sin(time * 4) * 0.5;
        }
      }

      if (purpleVentParticlesRef.current) {
        const pArr = purpleVentParticlesRef.current.geometry.attributes.position.array as Float32Array;
        for (let p = 0; p < pArr.length; p += 3) {
          if (currentFx.isPressureVentActive) {
            pArr[p] += (Math.random() - 0.5) * 0.15;
            pArr[p + 1] += (Math.random() - 0.5) * 0.15;
            pArr[p + 2] += (Math.random() - 0.5) * 0.15;
          } else {
            pArr[p] = (Math.random() - 0.5) * 0.8;
            pArr[p + 1] = (Math.random() - 0.5) * 0.8;
            pArr[p + 2] = (Math.random() - 0.5) * 0.8;
          }
        }
        purpleVentParticlesRef.current.geometry.attributes.position.needsUpdate = true;
      }

      // 2. Horizon Engine / Enigma Rolling Metallic Wave on Wings
      wingMembranesRef.current.forEach((membrane, idx) => {
        const mat = membrane.material as THREE.MeshStandardMaterial;
        if (mat) {
          const waveColor = new THREE.Color().setHSL((time * 0.15 + idx * 0.5) % 1.0, 0.85, 0.5);
          mat.color.copy(waveColor);
          mat.emissive.copy(waveColor);
          mat.emissiveIntensity = 0.4 + Math.sin(time * 4 + idx * Math.PI) * 0.3;

          const pos = membrane.geometry.attributes.position;
          for (let v = 0; v < pos.count; v++) {
            const z = Math.sin(time * 5 + pos.getX(v) * 2) * 0.12;
            pos.setZ(v, z);
          }
          pos.needsUpdate = true;
        }
      });

      // 3. Chest Core ("Super Puff Engine")
      if (chestCoreMeshRef.current) {
        const mat = chestCoreMeshRef.current.material as THREE.MeshStandardMaterial;
        if (mat) {
          mat.emissive.copy(themePrimaryColor);
          mat.emissiveIntensity = (0.8 + pulseWave * 1.2 + audio.volume * 0.6) * currentFx.glowIntensity;
        }
        const coreScale = 1.0 + pulseWave * 0.12 + Math.sin(time * 5) * 0.02;
        chestCoreMeshRef.current.scale.set(coreScale, coreScale, coreScale);
      }

      // 4. Scale Wireframe
      if (scaleOutlineMeshRef.current) {
        const mat = scaleOutlineMeshRef.current.material as THREE.MeshBasicMaterial;
        if (mat) {
          mat.color.copy(themePrimaryColor);
          mat.opacity = (0.15 + pulseWave * 0.25) * Math.min(1.2, currentFx.glowIntensity);
        }
        const outlineScale = 1.0 + pulseWave * 0.04;
        scaleOutlineMeshRef.current.scale.set(outlineScale, outlineScale, outlineScale);
      }

      // 5. Plasma Point Light
      if (plasmaPointLightRef.current) {
        plasmaPointLightRef.current.color.copy(themePrimaryColor);
        plasmaPointLightRef.current.intensity = (2.0 + pulseWave * 3.5 + audio.volume * 1.5) * currentFx.glowIntensity;
      }

      // 6. Laser Cannon Blast
      if (laserBeamMeshRef.current && laserShockwaveRef.current) {
        const laserMat = laserBeamMeshRef.current.material as THREE.MeshBasicMaterial;
        const waveMat = laserShockwaveRef.current.material as THREE.MeshBasicMaterial;
        if (currentFx.isLaserFiring) {
          laserMat.color.copy(themePrimaryColor);
          laserMat.opacity = 0.85 + Math.sin(time * 25) * 0.05;
          const laserWidth = 1.0 + Math.sin(time * 20) * 0.3;
          laserBeamMeshRef.current.scale.set(laserWidth, 1, laserWidth);

          waveMat.color.copy(themeSecondaryColor);
          waveMat.opacity = 0.85;
          const waveScale = (time * 7) % 4 + 1.0;
          laserShockwaveRef.current.scale.set(waveScale, waveScale, waveScale);
        } else {
          laserMat.opacity = 0.0;
          waveMat.opacity = 0.0;
        }
      }

      // 7. Mouth Sync
      if (dragonJawRef.current) {
        const targetJawX = audio.mouthOpen * 0.5 + (isSpeaking ? Math.sin(time * 20) * 0.08 : 0);
        dragonJawRef.current.rotation.x = THREE.MathUtils.lerp(dragonJawRef.current.rotation.x, targetJawX, 0.25);
      }

      // Eye Emissive
      dragonEyesRef.current.forEach((eye) => {
        (eye.material as THREE.MeshStandardMaterial).emissive.copy(themePrimaryColor);
        (eye.material as THREE.MeshStandardMaterial).emissiveIntensity =
          (1.0 + Math.sin(time * 5) * 0.4 + audio.volume * 1.2 + dbNormalized * 0.8) * currentFx.glowIntensity;
      });

      // 8. Locomotion & Flying Dynamics
      if (dragonRootRef.current) {
        if (currentFx.isFlying) {
          dragonRootRef.current.position.y = 1.8 + Math.sin(time * 2) * 0.35;
          dragonRootRef.current.position.z = Math.sin(time * 1.2) * 0.25;
          dragonRootRef.current.rotation.z = Math.sin(time * 1.5) * 0.08;
        } else if (isWalking && dragonLegsRef.current.length === 4) {
          const walkSpeed = 3.2 * currentFx.particleSpeed;
          dragonLegsRef.current.forEach((leg, idx) => {
            const phase = idx % 2 === 0 ? 0 : Math.PI;
            leg.hip.rotation.x = Math.sin(time * walkSpeed + phase) * 0.35;
            leg.knee.rotation.x = -Math.abs(Math.sin(time * walkSpeed + phase)) * 0.25;
          });
          dragonRootRef.current.position.y = Math.sin(time * walkSpeed * 2) * 0.08;
          dragonRootRef.current.position.x = Math.cos(time * walkSpeed) * 0.05;
          dragonRootRef.current.rotation.z = 0;
        }
      }

      // 9. Wing Flapping Dynamics
      dragonWingsRef.current.forEach((wing, idx) => {
        const dir = idx === 0 ? -1 : 1;
        const flapMult = currentFx.isFlying ? 1.8 : 1.0;
        wing.rotation.z = Math.sin(time * 2.8 * flapMult * currentFx.particleSpeed) * 0.35 * dir;
        wing.rotation.x = Math.cos(time * 1.5 * flapMult) * 0.15;
      });

      // 10. Binary Waterfall
      if (binaryParticlesRef.current) {
        const positions = binaryParticlesRef.current.geometry.attributes.position.array as Float32Array;
        for (let b = 1; b < positions.length; b += 3) {
          positions[b] -= 0.03 * currentFx.particleSpeed;
          if (positions[b] < -6) positions[b] = 6;
        }
        binaryParticlesRef.current.geometry.attributes.position.needsUpdate = true;
      }

      // Update HUD Stats
      setStageStats({
        fps: 60,
        mouthAngle: Math.round((dragonJawRef.current?.rotation.x || 0) * (180 / Math.PI)),
        plasmaIntensity: Math.round(432 + audio.midFreq * 180),
        dbPulse: rawDb,
      });

      // Render via Post-Processing Bloom Composer
      if (composerRef.current) {
        composerRef.current.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    animate();

    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 500;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
      composerRef.current?.setSize(w, h);
      bloomPassRef.current?.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      if (rendererRef.current?.domElement && container.contains(rendererRef.current.domElement)) {
        container.removeChild(rendererRef.current.domElement);
      }
    };
  }, [wireframeMode, isWalking]);

  // Camera View Preset Switcher with Smooth Lerp Target Updates
  useEffect(() => {
    if (viewPreset === 'STAGECENTER') {
      targetCamPosRef.current.set(0, 2.2, 10.5);
    } else if (viewPreset === 'HEADSYNC') {
      targetCamPosRef.current.set(0, 2.6, 5.0);
    } else if (viewPreset === 'WALKING_WALK') {
      targetCamPosRef.current.set(-4.5, 1.2, 7.5);
    } else if (viewPreset === 'SIDE_VIEW') {
      targetCamPosRef.current.set(-9.5, 1.8, 0.5);
    } else if (viewPreset === 'TOP_DOWN') {
      targetCamPosRef.current.set(0, 12.0, 0.2);
    } else if (viewPreset === 'FLYING_MODE') {
      targetCamPosRef.current.set(0, 3.2, 11.0);
    }
  }, [viewPreset]);

  // Trigger Purple Plasma Pressure Release Vent
  const triggerPressureRelease = () => {
    setIsPressureVentActive(true);
    audioEngine.toggle432HzSynth(540, 'sine', true);
    setTimeout(() => {
      setIsPressureVentActive(false);
    }, 2200);
  };

  // Trigger Laser Cannon Blast
  const triggerLaserBlast = () => {
    setIsLaserFiring(true);
    audioEngine.toggle432HzSynth(720, 'sawtooth', true);
    setTimeout(() => {
      setIsLaserFiring(false);
      audioEngine.setOscillatorType('sine');
    }, 1800);
  };

  const captureSnapshot = () => {
    if (rendererRef.current) {
      const dataUrl = rendererRef.current.domElement.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `Cyber_Dragon_Super_Puff_${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    }
  };

  return (
    <div className="relative w-full h-[540px] bg-slate-950 rounded-2xl border border-cyan-500/30 overflow-hidden shadow-2xl shadow-cyan-950/40">
      {/* Three.js Stage Mount */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Camera View Preset Switcher */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
        <button
          onClick={() => { setViewPreset('STAGECENTER'); setIsFlying(false); onSelectAsset?.(''); }}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 border ${
            viewPreset === 'STAGECENTER' && !isFlying
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_12px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700'
          }`}
        >
          <Box className="w-3.5 h-3.5" /> Full Stage
        </button>
        <button
          onClick={() => { setViewPreset('HEADSYNC'); setIsFlying(false); onSelectAsset?.(''); }}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 border ${
            viewPreset === 'HEADSYNC'
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_12px_rgba(6,182,212,0.4)]'
              : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700'
          }`}
        >
          <Eye className="w-3.5 h-3.5 text-cyan-400" /> Speech Sync
        </button>
        <button
          onClick={() => { setViewPreset('SIDE_VIEW'); setIsFlying(false); }}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 border ${
            viewPreset === 'SIDE_VIEW'
              ? 'bg-amber-500/20 text-amber-300 border-amber-400 font-bold shadow-[0_0_12px_rgba(245,158,11,0.4)]'
              : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700'
          }`}
        >
          <Compass className="w-3.5 h-3.5 text-amber-400" /> Side-On Profile
        </button>
        <button
          onClick={() => { setViewPreset('TOP_DOWN'); setIsFlying(false); }}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 border ${
            viewPreset === 'TOP_DOWN'
              ? 'bg-purple-500/20 text-purple-300 border-purple-400 font-bold shadow-[0_0_12px_rgba(168,85,247,0.4)]'
              : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700'
          }`}
        >
          <ArrowDown className="w-3.5 h-3.5 text-purple-400" /> Top-Down Aerial
        </button>
        <button
          onClick={() => { setViewPreset('FLYING_MODE'); setIsFlying(true); }}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 border ${
            isFlying
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400 font-bold shadow-[0_0_12px_rgba(16,185,129,0.4)]'
              : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700'
          }`}
        >
          <Plane className="w-3.5 h-3.5 text-emerald-400" /> Flying Flight Mode
        </button>
      </div>

      {/* Right Action & Utility Buttons */}
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button
          onClick={triggerPressureRelease}
          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:brightness-110 text-white font-mono text-xs font-bold transition-all glow-purple cursor-pointer flex items-center gap-1.5"
          title="Release Plasma Pressure Overload"
        >
          <Flame className="w-3.5 h-3.5 text-purple-200 fill-purple-300" />
          <span>RELEASE PLASMA PRESSURE</span>
        </button>
        <button
          onClick={triggerLaserBlast}
          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-500 to-amber-500 hover:brightness-110 text-slate-950 font-mono text-xs font-bold transition-all glow-amber cursor-pointer flex items-center gap-1.5"
        >
          <Zap className="w-3.5 h-3.5 fill-slate-950" />
          <span>LASER BLAST</span>
        </button>
        <button
          onClick={() => setShowFxControls(!showFxControls)}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all flex items-center gap-1.5 cursor-pointer ${
            showFxControls
              ? 'bg-purple-500/30 border-purple-400 text-purple-200 glow-purple font-bold'
              : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
          }`}
        >
          <Sliders className="w-3.5 h-3.5 text-purple-400" />
          <span>Bloom FX</span>
        </button>
        <button
          onClick={() => setWireframeMode(!wireframeMode)}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-all ${
            wireframeMode
              ? 'bg-amber-500/20 text-amber-300 border-amber-400'
              : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:border-slate-700'
          }`}
        >
          Wireframe
        </button>
        <button
          onClick={captureSnapshot}
          className="px-3 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-bold transition-all glow-cyan cursor-pointer flex items-center gap-1"
          title="Snapshot Stage"
        >
          <Camera className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* WebGL FX Customization Drawer Modal */}
      {showFxControls && (
        <div className="absolute top-16 right-4 z-20 w-80 p-4 rounded-xl bg-slate-950/95 border border-purple-500/40 backdrop-blur-xl shadow-2xl space-y-3 font-mono text-xs text-slate-200 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between pb-2 border-b border-purple-500/30">
            <span className="font-bold text-purple-300 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-purple-400" /> WEBGL GLOW INTENSITY
            </span>
            <button onClick={() => setShowFxControls(false)} className="text-slate-400 hover:text-white">✕</button>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>Glow & Emissive Multiplier:</span>
              <span className="text-cyan-400 font-bold">{glowIntensity.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="3.0"
              step="0.1"
              value={glowIntensity}
              onChange={(e) => setGlowIntensity(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 h-1.5 bg-slate-900 rounded cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-slate-300">
              <span>Vortex & Wing Wave Speed:</span>
              <span className="text-amber-400 font-bold">{particleSpeed.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="3.0"
              step="0.1"
              value={particleSpeed}
              onChange={(e) => setParticleSpeed(parseFloat(e.target.value))}
              className="w-full accent-amber-400 h-1.5 bg-slate-900 rounded cursor-pointer"
            />
          </div>

          <div className="space-y-1.5 pt-1 border-t border-slate-800">
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <Palette className="w-3.5 h-3.5 text-purple-400" /> Bloom Color Palette:
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'SOVEREIGN_CYAN', label: 'Sovereign Cyan' },
                { id: 'EMERALD_PLASMA', label: 'Emerald Plasma' },
                { id: 'CYBERPUNK_NEON', label: 'Cyber Neon' },
                { id: 'SOLAR_FLARE', label: 'Solar Flare' },
              ].map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => setColorTheme(theme.id as ColorTheme)}
                  className={`px-2 py-1 rounded text-[10px] font-mono border transition cursor-pointer ${
                    colorTheme === theme.id
                      ? 'bg-purple-500/30 text-purple-300 border-purple-400 font-bold'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {theme.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stage Status Telemetry HUD Overlay */}
      <div className="absolute bottom-4 left-4 z-10 pointer-events-none bg-slate-950/85 backdrop-blur-md border border-cyan-500/30 p-3 rounded-xl flex items-center gap-5 text-xs font-mono text-slate-300">
        <div>
          <span className="text-slate-500 block uppercase tracking-wider text-[10px]">Mouth Sync Angle</span>
          <span className="text-cyan-400 font-bold">{stageStats.mouthAngle}°</span>
        </div>
        <div className="h-6 w-px bg-slate-800" />
        <div>
          <span className="text-slate-500 block uppercase tracking-wider text-[10px]">Telemetry Amplitude</span>
          <span className="text-amber-300 font-bold flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            {stageStats.dbPulse.toFixed(1)} dB
          </span>
        </div>
        <div className="h-6 w-px bg-slate-800" />
        <div>
          <span className="text-slate-500 block uppercase tracking-wider text-[10px]">Horizon Wing Shader</span>
          <span className="text-cyan-300 font-bold">Metallic Rolling Wave</span>
        </div>
        <div className="h-6 w-px bg-slate-800" />
        <div>
          <span className="text-slate-500 block uppercase tracking-wider text-[10px]">Locomotion State</span>
          <span className="text-emerald-300 font-bold">{isFlying ? 'FLYING AERIAL' : 'WALKING'}</span>
        </div>
      </div>

      {/* Pressure Vent Alert Banner */}
      {isPressureVentActive && (
        <div className="absolute bottom-16 right-4 z-10 bg-gradient-to-r from-purple-600 to-indigo-500 text-white font-black font-orbitron px-4 py-1.5 rounded-full flex items-center gap-2 animate-bounce text-xs shadow-xl glow-purple">
          <Flame className="w-4 h-4 fill-purple-300" />
          PURPLE PLASMA PRESSURE RELEASED!
        </div>
      )}

      {/* Speech Sync Indicator */}
      {isSpeaking && (
        <div className="absolute top-16 right-4 z-10 bg-cyan-950/90 border border-cyan-400 px-3 py-1.5 rounded-full flex items-center gap-2 animate-pulse text-xs font-mono text-cyan-300 shadow-lg glow-cyan">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          SPOKESMAN TALKING (VOICE SYNC)
        </div>
      )}
    </div>
  );
};
