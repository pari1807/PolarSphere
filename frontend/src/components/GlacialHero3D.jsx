import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { BookOpen, Database, FlaskConical, Sparkles } from 'lucide-react';

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch {
    return false;
  }
}

export default function GlacialHero3D({ onExplorePapers }) {
  const mountRef = useRef(null);
  const [webglOk] = useState(() => supportsWebGL());

  useEffect(() => {
    if (!webglOk) return;
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040d1a);
    scene.fog = new THREE.FogExp2(0x071a2f, 0.018);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 250);
    camera.position.set(0, 8.5, 28);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Polar twilight lighting & ice reflections
    scene.add(new THREE.AmbientLight(0x5ea3c8, 0.75));
    const moonLight = new THREE.DirectionalLight(0xcbeeff, 1.45);
    moonLight.position.set(-20, 28, 16);
    scene.add(moonLight);

    const auroraLight = new THREE.PointLight(0x2dd4bf, 2.5, 70);
    auroraLight.position.set(0, 18, -12);
    scene.add(auroraLight);

    // Procedural snow-covered glacial mountain terrain
    const terrainGeom = new THREE.PlaneGeometry(110, 90, 96, 80);
    terrainGeom.rotateX(-Math.PI / 2);
    const pos = terrainGeom.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // Carve a central glacial valley (x near 0 is lower blue glacier, sides rise into snow peaks)
      const valley = Math.min(1, Math.pow(Math.abs(x) / 14, 1.4));
      const ridge1 = Math.sin(x * 0.14) * Math.cos(z * 0.12) * 5.2;
      const ridge2 = Math.sin(x * 0.31 + z * 0.21) * 2.4;
      const detail = Math.cos(x * 0.65 - z * 0.52) * 0.85;
      const backSlope = z < -5 ? Math.abs(z + 5) * 0.16 : 0;
      const y = (ridge1 + ridge2 + detail + 3.2) * valley + backSlope * 0.6 - 1.5;
      pos.setY(i, y);

      // Vertex colors: glacial cyan-blue in valley, crisp bright snow on peaks
      const snowFactor = Math.max(0, Math.min(1, (y + 0.5) / 7.5));
      colors[i * 3] = 0.25 + snowFactor * 0.68;
      colors[i * 3 + 1] = 0.52 + snowFactor * 0.44;
      colors[i * 3 + 2] = 0.72 + snowFactor * 0.27;
    }
    terrainGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeom.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.42,
      metalness: 0.18,
      flatShading: true,
    });
    const terrainMesh = new THREE.Mesh(terrainGeom, terrainMat);
    scene.add(terrainMesh);

    // Reflective frozen glacier ice sheet in the central fjord
    const iceGeom = new THREE.PlaneGeometry(34, 90);
    iceGeom.rotateX(-Math.PI / 2);
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0a2e46,
      roughness: 0.15,
      metalness: 0.65,
      transparent: true,
      opacity: 0.72,
    });
    const icePlane = new THREE.Mesh(iceGeom, iceMat);
    icePlane.position.y = -1.2;
    scene.add(icePlane);

    // Subtle Aurora Borealis ribbons in deep blue polar sky
    const auroraGeom = new THREE.PlaneGeometry(90, 14, 60, 10);
    const auroraMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const auroraMesh = new THREE.Mesh(auroraGeom, auroraMat);
    auroraMesh.position.set(0, 18, -28);
    auroraMesh.rotation.x = 0.28;
    scene.add(auroraMesh);

    // Subtle polar snowfall particles
    const snowCount = 900;
    const snowGeom = new THREE.BufferGeometry();
    const snowPos = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 70;
      snowPos[i * 3 + 1] = Math.random() * 26;
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 65;
    }
    snowGeom.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowMat = new THREE.PointsMaterial({
      color: 0xe0f7ff,
      size: 0.16,
      transparent: true,
      opacity: 0.75,
    });
    const snowPoints = new THREE.Points(snowGeom, snowMat);
    scene.add(snowPoints);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let animId;
    let t = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      t += 0.008;

      // Slowly moving cinematic camera over the glacial valley
      camera.position.x = Math.sin(t * 0.55) * 6.5;
      camera.position.y = 8.2 + Math.sin(t * 0.35) * 0.9;
      camera.position.z = 26 + Math.cos(t * 0.4) * 3.0;
      camera.lookAt(0, 3.2, -12);

      // Gentle aurora wave undulation
      const aPos = auroraMesh.geometry.attributes.position;
      for (let i = 0; i < aPos.count; i++) {
        const ax = aPos.getX(i);
        const wave = Math.sin(ax * 0.12 + t * 2.2) * 2.2;
        aPos.setZ(i, wave);
      }
      aPos.needsUpdate = true;

      // Gentle drifting snowfall
      const sArr = snowPoints.geometry.attributes.position.array;
      for (let i = 0; i < snowCount; i++) {
        sArr[i * 3 + 1] -= 0.035;
        sArr[i * 3] += Math.sin(t + i) * 0.006;
        if (sArr[i * 3 + 1] < -1.5) sArr[i * 3 + 1] = 24;
      }
      snowPoints.geometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      terrainGeom.dispose();
      terrainMat.dispose();
      iceGeom.dispose();
      iceMat.dispose();
      auroraGeom.dispose();
      auroraMat.dispose();
      snowGeom.dispose();
      snowMat.dispose();
      renderer.dispose();
    };
  }, [webglOk]);

  return (
    <section className="relative w-full h-[500px] sm:h-[560px] overflow-hidden bg-gradient-to-b from-[#040D1A] via-[#0A2540] to-[#07131F] border-b border-cyan-500/20">
      {webglOk && <div ref={mountRef} className="absolute inset-0 w-full h-full" />}
      <div className="absolute inset-0 bg-gradient-to-t from-[#07131F] via-[#07131F]/45 to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto h-full flex flex-col items-center justify-center text-center px-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/70 border border-cyan-400/30 text-cyan-300 text-xs font-mono mb-6 backdrop-blur-md">
          <Sparkles size={13} className="text-teal-300" />
          PEER-REVIEWED POLAR SCIENCE ARCHIVE
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-4 drop-shadow-lg">
          POLAR RESEARCH LIBRARY
        </h1>
        <p className="text-lg sm:text-xl text-cyan-100/90 italic font-normal max-w-2xl mb-9">
          Discover the science behind Earth's frozen frontiers.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5">
          <button
            onClick={onExplorePapers}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#168C91] hover:bg-[#14797E] text-white font-semibold text-sm shadow-xl cursor-pointer transition-colors"
          >
            <BookOpen size={16} /> Explore Research Papers
          </button>
          <Link
            to="/climate-data-library"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-slate-950/75 hover:bg-slate-900 border border-cyan-400/35 text-cyan-200 font-semibold text-sm backdrop-blur-md no-underline transition-colors"
          >
            <Database size={16} /> Explore Climate Datasets
          </Link>
          <Link
            to="/climate-data-lab"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm backdrop-blur-md no-underline transition-colors"
          >
            <FlaskConical size={16} /> Discover Polar Science
          </Link>
        </div>
      </div>
    </section>
  );
}
