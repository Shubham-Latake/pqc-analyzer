'use client';

import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { DomainForm } from './domain-form';

interface QuantumHeroProps {
  onScan: (domain: string) => void;
  isLoading: boolean;
}

export function QuantumHero({ onScan, isLoading }: QuantumHeroProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [headline, setHeadline] = useState('');
  const fullHeadline = 'Analyze PQC Readiness';
  const [showSub, setShowSub] = useState(false);

  // Typewriter effect
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const startTimeout = setTimeout(() => {
      let i = 0;
      const interval = setInterval(() => {
        setHeadline(fullHeadline.slice(0, i + 1));
        i++;
        if (i === fullHeadline.length) {
          clearInterval(interval);
          setShowSub(true);
        }
      }, 60);
      return () => clearInterval(interval);
    }, 500);
    return () => clearTimeout(startTimeout);
  }, []);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060612');

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    // 1. Particle Field
    const particleCount = 200;
    const particlesGeom = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleVelocities: THREE.Vector3[] = [];

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 30;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 30;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 5;
      particleVelocities.push(
        new THREE.Vector3((Math.random() - 0.5) * 0.02, (Math.random() - 0.5) * 0.02, (Math.random() - 0.5) * 0.02)
      );
    }
    particlesGeom.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({ color: 0x00e5ff, size: 0.05, transparent: true, opacity: 0.6 });
    const particles = new THREE.Points(particlesGeom, particleMat);
    scene.add(particles);

    // Entanglement Line
    const lineMat = new THREE.LineBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0 });
    const lineGeom = new THREE.BufferGeometry();
    const linePos = new Float32Array(6);
    lineGeom.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
    const entanglementLine = new THREE.Line(lineGeom, lineMat);
    scene.add(entanglementLine);

    let entanglementTimer = 0;

    // 2. Central Lattice Object
    const latticeGroup = new THREE.Group();
    scene.add(latticeGroup);

    const nodeGeom = new THREE.SphereGeometry(0.08, 16, 16);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 0.8,
    });

    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0x1a6fff,
      emissive: 0x1a6fff,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.4,
    });

    const spacing = 1.2;
    const offset = (3 * spacing) / 2; // 4x4x4 means indices 0,1,2,3. Midpoint is 1.5

    const nodes: { mesh: THREE.Mesh; origPos: THREE.Vector3, isOuter: boolean }[] = [];

    for (let x = 0; x < 4; x++) {
      for (let y = 0; y < 4; y++) {
        for (let z = 0; z < 4; z++) {
          const mesh = new THREE.Mesh(nodeGeom, nodeMat);
          const px = x * spacing - offset;
          const py = y * spacing - offset;
          const pz = z * spacing - offset;
          mesh.position.set(px, py, pz);
          latticeGroup.add(mesh);
          
          const isOuter = x === 0 || x === 3 || y === 0 || y === 3 || z === 0 || z === 3;
          nodes.push({ mesh, origPos: new THREE.Vector3(px, py, pz), isOuter });

          // Add edges (only forward in each axis to avoid duplicates)
          if (x < 3) {
            const edgeGeom = new THREE.CylinderGeometry(0.015, 0.015, spacing, 8);
            const edge = new THREE.Mesh(edgeGeom, edgeMat);
            edge.position.set(px + spacing / 2, py, pz);
            edge.rotation.z = Math.PI / 2;
            latticeGroup.add(edge);
          }
          if (y < 3) {
            const edgeGeom = new THREE.CylinderGeometry(0.015, 0.015, spacing, 8);
            const edge = new THREE.Mesh(edgeGeom, edgeMat);
            edge.position.set(px, py + spacing / 2, pz);
            latticeGroup.add(edge);
          }
          if (z < 3) {
            const edgeGeom = new THREE.CylinderGeometry(0.015, 0.015, spacing, 8);
            const edge = new THREE.Mesh(edgeGeom, edgeMat);
            edge.position.set(px, py, pz + spacing / 2);
            edge.rotation.x = Math.PI / 2;
            latticeGroup.add(edge);
          }
        }
      }
    }

    // PointLight
    const pointLight = new THREE.PointLight(0x00e5ff, 1.0, 20);
    scene.add(pointLight);
    scene.add(new THREE.AmbientLight(0xffffff, 0.1));

    // 3. Quantum Shockwave
    const torusGeom = new THREE.TorusGeometry(6, 0.02, 16, 100);
    const torusMat = new THREE.MeshBasicMaterial({ color: 0xff4500, transparent: true, opacity: 0 });
    const torus = new THREE.Mesh(torusGeom, torusMat);
    torus.rotation.x = Math.PI / 2;
    scene.add(torus);

    let shockwaveTimer = 0;
    let shockwaveActive = false;
    let rippleTimer = 0;

    // 4. Outer HUD Ring
    const ringGeom = new THREE.RingGeometry(2.8, 2.85, 64);
    const ringMat = new THREE.LineDashedMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.3,
      dashSize: 0.1,
      gapSize: 0.05,
    });
    const edges = new THREE.EdgesGeometry(ringGeom);
    const ring = new THREE.LineSegments(edges, ringMat);
    ring.computeLineDistances();
    scene.add(ring);

    // Resize handler
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Particle update
      const positions = particlesGeom.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] += particleVelocities[i].x;
        positions[i * 3 + 1] += particleVelocities[i].y;
        positions[i * 3 + 2] += particleVelocities[i].z;

        // Wrap around
        if (positions[i * 3] > 15) positions[i * 3] = -15;
        if (positions[i * 3] < -15) positions[i * 3] = 15;
        if (positions[i * 3 + 1] > 15) positions[i * 3 + 1] = -15;
        if (positions[i * 3 + 1] < -15) positions[i * 3 + 1] = 15;
      }
      particlesGeom.attributes.position.needsUpdate = true;

      // Entanglement
      entanglementTimer += delta;
      if (entanglementTimer > 3) {
        if (lineMat.opacity <= 0) {
          const idx1 = Math.floor(Math.random() * particleCount);
          const idx2 = Math.floor(Math.random() * particleCount);
          linePos[0] = positions[idx1 * 3];
          linePos[1] = positions[idx1 * 3 + 1];
          linePos[2] = positions[idx1 * 3 + 2];
          linePos[3] = positions[idx2 * 3];
          linePos[4] = positions[idx2 * 3 + 1];
          linePos[5] = positions[idx2 * 3 + 2];
          lineGeom.attributes.position.needsUpdate = true;
          lineMat.opacity = 0.8;
          entanglementTimer = 0;
        }
      }
      if (lineMat.opacity > 0) {
        lineMat.opacity -= delta * 0.5;
      }

      // Lattice rotation and bob (shunted down and pushed back for readability)
      latticeGroup.rotation.y += 0.003;
      const bobY = -1.6 + Math.sin(time * (Math.PI * 2 / 4)) * 0.15; // 4s period
      latticeGroup.position.set(0, bobY, -1.8);

      // PointLight pulse (centered at shunted lattice position)
      pointLight.position.set(0, bobY, -1.8);
      pointLight.intensity = 0.8 + (Math.sin(time * Math.PI) + 1) / 2 * 1.0; // 0.8 to 1.8, 2s cycle

      // HUD Ring and Torus (shifted to align with the shunted lattice)
      ring.position.set(0, -1.6, -1.8);
      torus.position.set(0, -1.6, -1.8);
      ring.rotation.z -= 0.005; // Counter-clockwise

      // Shockwave
      shockwaveTimer += delta;
      if (shockwaveTimer >= 5 && !shockwaveActive) {
        shockwaveActive = true;
        shockwaveTimer = 0;
        torus.scale.set(1, 1, 1);
        torusMat.opacity = 0.8;
      }

      if (shockwaveActive) {
        const shrinkRate = (6 - 1.5) / 1.2; // radius shrinks from 6 to 1.5 over 1.2s
        const currentScale = torus.scale.x - (shrinkRate / 6) * delta;
        
        if (currentScale * 6 <= 1.5) {
          shockwaveActive = false;
          torusMat.opacity = 0;
          rippleTimer = 0.8; // Trigger ripple
        } else {
          torus.scale.set(currentScale, currentScale, currentScale);
          torusMat.opacity = 0.8 * ((currentScale * 6 - 1.5) / 4.5); // Fade out as it shrinks
        }
      }

      // Ripple effect
      if (rippleTimer > 0) {
        rippleTimer -= delta;
        const damping = Math.max(0, rippleTimer / 0.8);
        const perturbation = Math.sin(time * 20) * 0.1 * damping;
        
        nodes.forEach(node => {
          if (node.isOuter) {
            const dir = node.origPos.clone().normalize();
            node.mesh.position.copy(node.origPos).add(dir.multiplyScalar(perturbation));
          }
        });
      } else {
        nodes.forEach(node => {
          if (node.isOuter) {
            node.mesh.position.copy(node.origPos);
          }
        });
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (mountRef.current) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
      scene.clear();
    };
  }, []);

  const renderHeadline = () => {
    let formedStr = headline;
    
    return (
      <h1 className="text-3xl sm:text-5xl md:text-7xl font-extrabold tracking-tight mb-4 text-white">
        {formedStr.split(/(PQC)/).map((part, i) => 
          part === 'PQC' ? (
            <span key={i} className="bg-gradient-to-r from-[#00e5ff] to-[#1a6fff] text-transparent bg-clip-text">
              {part}
            </span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
        <span className={`${headline === fullHeadline ? 'hidden' : 'inline-block animate-pulse'}`}>|</span>
      </h1>
    );
  };

  return (
    <section className="relative w-full h-[100vh] overflow-hidden bg-[#060612] m-0 p-0">
      {/* 3D Canvas */}
      <div ref={mountRef} className="absolute inset-0 z-0" />
      
      {/* UI Overlay */}
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center pointer-events-none px-4">
        {/* Dark radial pocket gradient to ensure text readability */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[60%] w-[90%] max-w-[900px] h-[400px] rounded-full pointer-events-none z-0" 
          style={{
            background: 'radial-gradient(circle, rgba(6,6,18,0.92) 0%, rgba(6,6,18,0.7) 60%, rgba(6,6,18,0) 100%)',
            filter: 'blur(30px)',
          }}
        />
        
        {/* Ambient Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#00e5ff] opacity-[0.05] blur-[100px] rounded-full pointer-events-none z-0" />
        
        <div className="text-center z-20 mb-12 mt-[-12vh] px-4 w-full">
          {renderHeadline()}
          <p 
            className={`text-sm sm:text-base md:text-xl text-white/80 max-w-2xl mx-auto transition-opacity duration-1000 ${showSub ? 'opacity-100' : 'opacity-0'}`}
          >
            Analyze TLS configurations for hybrid Post-Quantum Cryptography support.
          </p>
        </div>

        <div 
          className={`pointer-events-auto transition-all duration-1000 transform ${showSub ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'} w-full max-w-2xl px-4`}
        >
          <DomainForm onScan={onScan} isLoading={isLoading} />
        </div>
      </div>
    </section>
  );
}
