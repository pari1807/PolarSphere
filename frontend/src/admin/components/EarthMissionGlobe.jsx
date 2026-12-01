import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Play, Pause, RotateCcw, Satellite, Radio } from 'lucide-react';

function latLonToVector3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

function createProceduralEarthTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep ocean gradient
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#DFF6FF');   // North polar ice cap
  grad.addColorStop(0.11, '#1A5276');
  grad.addColorStop(0.5, '#0A2642'); // Deep equatorial ocean
  grad.addColorStop(0.88, '#1A5276');
  grad.addColorStop(1, '#E6F8FF');   // South polar Antarctic ice cap
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle continental landmasses (approximate stylized polygons for crisp scientific look)
  ctx.fillStyle = '#1E465E';
  const landmasses = [
    // North America & Greenland
    [[140, 120], [280, 95], [320, 150], [270, 225], [210, 235], [160, 180]],
    [[340, 58], [415, 50], [420, 105], [355, 112]],
    // South America
    [[275, 255], [345, 275], [335, 360], [295, 425], [270, 355]],
    // Europe & Africa
    [[475, 110], [565, 100], [580, 165], [490, 175]],
    [[475, 190], [575, 190], [600, 270], [545, 385], [500, 340], [465, 240]],
    // Eurasia
    [[575, 95], [840, 85], [895, 150], [820, 225], [690, 235], [595, 185]],
    // Australia
    [[795, 315], [885, 310], [895, 380], [805, 385]],
  ];
  landmasses.forEach(poly => {
    ctx.beginPath();
    poly.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fill();
  });

  // Polar highlight ice caps & latitude grid
  ctx.fillStyle = 'rgba(185, 230, 242, 0.72)';
  ctx.fillRect(0, 0, canvas.width, 52);      // Arctic polar zone
  ctx.fillRect(0, 456, canvas.width, 56);    // Antarctic continent

  ctx.strokeStyle = 'rgba(185, 230, 242, 0.14)';
  ctx.lineWidth = 1;
  for (let y = 32; y < canvas.height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  for (let x = 0; x < canvas.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export default function EarthMissionGlobe({ stations = [] }) {
  const mountRef = useRef(null);
  const [rotating, setRotating] = useState(true);
  const rotatingRef = useRef(true);
  const [activeStation, setActiveStation] = useState(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);

  useEffect(() => {
    rotatingRef.current = rotating;
  }, [rotating]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
    camera.position.set(0, 1.35, 3.35);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.9;
    controls.maxDistance = 6.0;
    controls.enablePan = false;
    controlsRef.current = controls;

    // Lighting
    scene.add(new THREE.AmbientLight(0x88b4d8, 0.95));
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.6);
    sunLight.position.set(5, 3, 4);
    scene.add(sunLight);
    const rimLight = new THREE.DirectionalLight(0x168c91, 0.8);
    rimLight.position.set(-4, -2, -3);
    scene.add(rimLight);

    // Space Starfield
    const starGeom = new THREE.BufferGeometry();
    const starPositions = new Float32Array(2200 * 3);
    for (let i = 0; i < starPositions.length; i += 3) {
      const r = 18 + Math.random() * 40;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i + 2] = r * Math.cos(phi);
    }
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xb9e6f2, size: 0.08, transparent: true, opacity: 0.75 });
    scene.add(new THREE.Points(starGeom, starMat));

    // Earth Group (rotates together with surface station markers)
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);

    const earthRadius = 1.05;
    const earthGeom = new THREE.SphereGeometry(earthRadius, 64, 64);
    const earthMat = new THREE.MeshPhongMaterial({
      map: createProceduralEarthTexture(),
      specular: new THREE.Color(0x1d4e6e),
      shininess: 18,
    });
    const earthMesh = new THREE.Mesh(earthGeom, earthMat);
    earthGroup.add(earthMesh);

    // Polar Circle Highlight Rings (Arctic 66.5N & Antarctic 66.5S)
    const createPolarRing = (latDeg, color) => {
      const phi = (90 - Math.abs(latDeg)) * (Math.PI / 180);
      const ringR = earthRadius * Math.sin(phi) * 1.006;
      const yPos = earthRadius * Math.cos(phi) * (latDeg >= 0 ? 1 : -1) * 1.006;
      const geom = new THREE.RingGeometry(ringR - 0.008, ringR + 0.008, 64);
      const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
      const ring = new THREE.Mesh(geom, mat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = yPos;
      return ring;
    };
    earthGroup.add(createPolarRing(66.5, 0x38bdf8));
    earthGroup.add(createPolarRing(-66.5, 0x2dd4bf));

    // Atmospheric Glow Halo (Fresnel shader)
    const atmosGeom = new THREE.SphereGeometry(earthRadius * 1.13, 64, 64);
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
          gl_FragColor = vec4(0.09, 0.55, 0.62, 1.0) * intensity * 1.1;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
    });
    scene.add(new THREE.Mesh(atmosGeom, atmosMat));

    // Live DB Polar Research Station Markers on the 3D Globe
    const markerMeshes = [];
    const markerGroup = new THREE.Group();
    earthGroup.add(markerGroup);

    stations.forEach((st) => {
      const pos = latLonToVector3(st.latitude, st.longitude, earthRadius * 1.018);
      const dotGeom = new THREE.SphereGeometry(0.022, 12, 12);
      const dotMat = new THREE.MeshBasicMaterial({
        color: st.hemisphere === 'arctic' ? 0x38bdf8 : 0x2dd4bf,
      });
      const dot = new THREE.Mesh(dotGeom, dotMat);
      dot.position.copy(pos);
      dot.userData = st;
      markerGroup.add(dot);
      markerMeshes.push(dot);
    });

    // Simulated Orbital Satellites & Paths
    const satellites = [
      { name: 'ICESat-2 (Polar Orbit)', radius: 1.38, tiltX: 1.48, tiltZ: 0.25, speed: 0.45, color: 0x38bdf8, phase: 0.2 },
      { name: 'CryoSat-2 (Altmetry)', radius: 1.52, tiltX: 1.35, tiltZ: -0.6, speed: 0.34, color: 0x2dd4bf, phase: 2.1 },
      { name: 'MODIS / Terra (Visual)', radius: 1.66, tiltX: 0.55, tiltZ: 0.9, speed: 0.27, color: 0xfbbf24, phase: 4.3 },
    ];

    const satObjects = satellites.map((sat) => {
      const orbitPivot = new THREE.Group();
      orbitPivot.rotation.x = sat.tiltX;
      orbitPivot.rotation.z = sat.tiltZ;
      scene.add(orbitPivot);

      // Orbital path ring
      const curvePts = [];
      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2;
        curvePts.push(new THREE.Vector3(Math.cos(a) * sat.radius, 0, Math.sin(a) * sat.radius));
      }
      const pathGeom = new THREE.BufferGeometry().setFromPoints(curvePts);
      const pathMat = new THREE.LineBasicMaterial({ color: sat.color, transparent: true, opacity: 0.32 });
      orbitPivot.add(new THREE.Line(pathGeom, pathMat));

      // Satellite craft (body + solar wings)
      const craft = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(0.036, 0.026, 0.036),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.005, 0.024),
        new THREE.MeshBasicMaterial({ color: sat.color })
      );
      craft.add(body);
      craft.add(wing);
      orbitPivot.add(craft);

      return { ...sat, craft };
    });

    // Raycaster for clicking station markers
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(markerMeshes);
      if (hits.length > 0) {
        setActiveStation(hits[0].object.userData);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // Resize listener
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop
    let animId;
    let t = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (rotatingRef.current) {
        earthGroup.rotation.y += 0.0022;
        t += 0.016;
      }
      satObjects.forEach((s) => {
        const angle = s.phase + t * s.speed;
        s.craft.position.set(Math.cos(angle) * s.radius, 0, Math.sin(angle) * s.radius);
        s.craft.lookAt(0, 0, 0);
      });
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.dispose();
      renderer.dispose();
    };
  }, [stations]);

  const resetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 1.35, 3.35);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  return (
    <div className="relative w-full h-[460px] lg:h-[520px] rounded-2xl overflow-hidden bg-[#040B14] border border-cyan-500/20 shadow-2xl">
      {/* Three.js Canvas Mount */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Left HUD Overlay */}
      <div className="absolute top-4 left-4 pointer-events-none space-y-1.5">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-cyan-400/30 text-cyan-300 text-[11px] font-mono backdrop-blur-md">
          <Radio size={12} className="text-emerald-400" />
          GLOBAL MISSION CONTROL · 3D CRYOSPHERE ORBITAL VIEW
        </div>
        <div className="text-[11px] font-mono text-slate-400 bg-slate-900/70 px-2.5 py-1 rounded border border-white/10 w-fit backdrop-blur-sm">
          Satellites shown are visual animations (simulated orbits) · Station markers reflect live DB coordinates
        </div>
      </div>

      {/* Bottom Left Controls */}
      <div className="absolute bottom-4 left-4 flex items-center gap-2">
        <button
          onClick={() => setRotating(!rotating)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-800 border border-white/15 text-white text-xs font-mono cursor-pointer transition-colors"
        >
          {rotating ? <Pause size={13} /> : <Play size={13} />}
          {rotating ? 'Pause Orbit' : 'Resume Orbit'}
        </button>
        <button
          onClick={resetCamera}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-800 border border-white/15 text-white text-xs font-mono cursor-pointer transition-colors"
        >
          <RotateCcw size={13} /> Reset View
        </button>
      </div>

      {/* Bottom Right Legend & Selected Station Popup */}
      <div className="absolute bottom-4 right-4 flex flex-col items-end gap-2 max-w-xs">
        {activeStation && (
          <div className="bg-slate-950/90 border border-cyan-400/40 rounded-xl p-3 text-white text-xs backdrop-blur-md shadow-xl w-64">
            <div className="flex justify-between items-start gap-2 mb-1">
              <span className="font-mono text-[10px] uppercase text-cyan-300">{activeStation.hemisphere} Station</span>
              <button onClick={() => setActiveStation(null)} className="text-white/50 hover:text-white cursor-pointer">✕</button>
            </div>
            <div className="font-bold text-sm">{activeStation.name}</div>
            <div className="text-slate-400 text-[11px] mb-1.5">{activeStation.operator_country}</div>
            <div className="font-mono text-[11px] text-emerald-300 flex justify-between">
              <span>{activeStation.latitude.toFixed(2)}°, {activeStation.longitude.toFixed(2)}°</span>
              {activeStation.current_temp_c !== null && <span>{activeStation.current_temp_c}°C</span>}
            </div>
          </div>
        )}

        <div className="bg-slate-900/80 border border-white/10 rounded-lg px-3 py-2 text-[11px] font-mono text-slate-300 flex items-center gap-3 backdrop-blur-sm">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-sky-400" /> Arctic ({stations.filter(s => s.hemisphere === 'arctic').length})</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-teal-400" /> Antarctic ({stations.filter(s => s.hemisphere === 'antarctic').length})</span>
          <span className="flex items-center gap-1 text-amber-300"><Satellite size={12} /> 3 Simulated</span>
        </div>
      </div>
    </div>
  );
}
