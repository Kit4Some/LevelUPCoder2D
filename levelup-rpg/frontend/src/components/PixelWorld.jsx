import { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { useGameStore } from '../stores/gameStore';

// Pixel Art Shader for crisp pixels
const pixelShader = {
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D map;
    uniform float pixelSize;
    varying vec2 vUv;
    
    void main() {
      vec2 pixelatedUV = floor(vUv * pixelSize) / pixelSize;
      vec4 color = texture2D(map, pixelatedUV);
      gl_FragColor = color;
    }
  `
};

// Isometric Tile Component
function IsoTile({ position, type = 'grass', onClick }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  
  const tileColors = {
    grass: '#4ade80',
    water: '#60a5fa',
    stone: '#94a3b8',
    dirt: '#a16207',
    sand: '#fde047'
  };
  
  useFrame((state) => {
    if (meshRef.current && hovered) {
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 3) * 0.05 + 0.05;
    }
  });
  
  return (
    <mesh
      ref={meshRef}
      position={position}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <boxGeometry args={[1, 0.2, 1]} />
      <meshStandardMaterial 
        color={tileColors[type]}
        roughness={0.8}
        metalness={0.2}
      />
    </mesh>
  );
}

// Pixel Character Sprite
function PixelCharacter({ position, spriteUrl, animation = 'idle' }) {
  const spriteRef = useRef();
  const [currentFrame, setCurrentFrame] = useState(0);
  
  const animations = {
    idle: { frames: 4, speed: 500 },
    walk: { frames: 8, speed: 100 },
    attack: { frames: 6, speed: 150 },
    cast: { frames: 8, speed: 120 }
  };
  
  useEffect(() => {
    const anim = animations[animation];
    const interval = setInterval(() => {
      setCurrentFrame((prev) => (prev + 1) % anim.frames);
    }, anim.speed);
    
    return () => clearInterval(interval);
  }, [animation]);
  
  useFrame(({ camera }) => {
    if (spriteRef.current) {
      spriteRef.current.lookAt(camera.position);
    }
  });
  
  return (
    <sprite ref={spriteRef} position={position} scale={[1, 1, 1]}>
      <spriteMaterial 
        transparent
        alphaTest={0.5}
        side={THREE.DoubleSide}
      >
        <canvasTexture
          attach="map"
          image={(() => {
            const canvas = document.createElement('canvas');
            canvas.width = 32;
            canvas.height = 32;
            const ctx = canvas.getContext('2d');
            
            // Draw pixel art character
            ctx.fillStyle = '#8b5cf6';
            ctx.fillRect(12, 8, 8, 8); // Head
            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(10, 16, 12, 10); // Body
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(14, 10, 4, 4); // Face
            
            // Add animation frame offset
            ctx.fillStyle = '#1f2937';
            if (currentFrame % 2 === 0) {
              ctx.fillRect(8, 24, 4, 6); // Left leg
              ctx.fillRect(20, 24, 4, 6); // Right leg
            } else {
              ctx.fillRect(10, 24, 4, 6); // Left leg
              ctx.fillRect(18, 24, 4, 6); // Right leg
            }
            
            return canvas;
          })()}
          minFilter={THREE.NearestFilter}
          magFilter={THREE.NearestFilter}
        />
      </spriteMaterial>
    </sprite>
  );
}

// Particle Effects System
function ParticleSystem({ type = 'sparkle', position = [0, 0, 0] }) {
  const particlesRef = useRef();
  const count = 50;
  
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 2;
    positions[i * 3 + 1] = Math.random() * 2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 2;
    
    const color = new THREE.Color();
    color.setHSL(Math.random() * 0.2 + 0.7, 1, 0.5);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
    
    sizes[i] = Math.random() * 0.1 + 0.05;
  }
  
  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.1;
      
      const positions = particlesRef.current.geometry.attributes.position.array;
      for (let i = 0; i < count; i++) {
        positions[i * 3 + 1] += Math.sin(state.clock.elapsedTime + i) * 0.01;
      }
      particlesRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });
  
  return (
    <points ref={particlesRef} position={position}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={count}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.1}
        vertexColors
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// Floating UI Element
function FloatingUI({ position, text, type = 'xp' }) {
  const textRef = useRef();
  
  useEffect(() => {
    if (textRef.current) {
      gsap.to(textRef.current.position, {
        y: position[1] + 2,
        duration: 1.5,
        ease: 'power2.out'
      });
      gsap.to(textRef.current.material, {
        opacity: 0,
        duration: 1.5,
        delay: 0.5,
        ease: 'power2.in'
      });
    }
  }, []);
  
  const colors = {
    xp: '#10b981',
    damage: '#ef4444',
    gold: '#fbbf24',
    level: '#8b5cf6'
  };
  
  return (
    <sprite ref={textRef} position={position} scale={[1, 0.3, 1]}>
      <spriteMaterial 
        color={colors[type]}
        transparent
        opacity={1}
      >
        <canvasTexture
          attach="map"
          image={(() => {
            const canvas = document.createElement('canvas');
            canvas.width = 128;
            canvas.height = 32;
            const ctx = canvas.getContext('2d');
            
            ctx.font = 'bold 24px monospace';
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.fillText(text, 64, 24);
            
            return canvas;
          })()}
        />
      </spriteMaterial>
    </sprite>
  );
}

// Main Game World Component
export function PixelWorld({ children }) {
  const { player, gameMode } = useGameStore();
  const [tiles, setTiles] = useState([]);
  const [effects, setEffects] = useState([]);
  
  useEffect(() => {
    // Generate world tiles
    const worldTiles = [];
    for (let x = -5; x <= 5; x++) {
      for (let z = -5; z <= 5; z++) {
        const type = Math.random() > 0.8 ? 'water' : 
                     Math.random() > 0.9 ? 'stone' : 'grass';
        worldTiles.push({
          position: [x, 0, z],
          type,
          id: `${x}-${z}`
        });
      }
    }
    setTiles(worldTiles);
  }, []);
  
  const handleTileClick = (position) => {
    // Add effect on click
    setEffects(prev => [...prev, {
      id: Date.now(),
      position: [position[0], position[1] + 0.5, position[2]],
      type: 'sparkle'
    }]);
    
    // Remove effect after animation
    setTimeout(() => {
      setEffects(prev => prev.filter(e => e.id !== Date.now()));
    }, 2000);
  };
  
  return (
    <div className="w-full h-screen relative">
      <Canvas
        shadows
        camera={{ position: [8, 8, 8], fov: 45 }}
        gl={{ 
          antialias: false,
          pixelRatio: window.devicePixelRatio
        }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight
          position={[5, 10, 5]}
          intensity={0.8}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        
        {/* Fog for depth */}
        <fog attach="fog" args={['#1f2937', 10, 30]} />
        
        {/* Camera Controls */}
        <OrbitControls
          enablePan={false}
          minDistance={5}
          maxDistance={20}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 3}
          autoRotate={gameMode === 'idle'}
          autoRotateSpeed={0.5}
        />
        
        {/* World Tiles */}
        {tiles.map(tile => (
          <IsoTile
            key={tile.id}
            position={tile.position}
            type={tile.type}
            onClick={() => handleTileClick(tile.position)}
          />
        ))}
        
        {/* Player Character */}
        <PixelCharacter
          position={[player.position.x, 0.5, player.position.z]}
          animation={player.animation || 'idle'}
        />
        
        {/* Particle Effects */}
        {effects.map(effect => (
          <ParticleSystem
            key={effect.id}
            type={effect.type}
            position={effect.position}
          />
        ))}
        
        {/* Floating UI Elements */}
        {player.recentXP && (
          <FloatingUI
            position={[player.position.x, 1, player.position.z]}
            text={`+${player.recentXP} XP`}
            type="xp"
          />
        )}
        
        {children}
      </Canvas>
      
      {/* HUD Overlay */}
      <div className="absolute top-0 left-0 right-0 p-4">
        <div className="pixel-panel max-w-md mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="pixel-avatar-mini">
                <div className="w-8 h-8 bg-game-primary rounded-sm" />
              </div>
              <div>
                <div className="text-xs text-gray-400">LV.{player.level}</div>
                <div className="pixel-progress-bar">
                  <div 
                    className="pixel-progress-fill"
                    style={{ width: `${player.expProgress}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="pixel-currency">
                <span className="text-yellow-400">⬡</span> {player.coins}
              </div>
              <div className="pixel-currency">
                <span className="text-cyan-400">◆</span> {player.gems}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}