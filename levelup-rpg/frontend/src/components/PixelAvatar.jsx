import { useRef, useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, Billboard, Sparkles, Float } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { useGameStore } from '../stores/gameStore';

// Pixel art shader for retro effect
const pixelShaderMaterial = {
  uniforms: {
    time: { value: 0 },
    pixelSize: { value: 4 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float time;
    uniform float pixelSize;
    varying vec2 vUv;
    
    void main() {
      vec2 pixel = floor(vUv * pixelSize) / pixelSize;
      vec3 color = vec3(pixel.x, pixel.y, sin(time) * 0.5 + 0.5);
      gl_FragColor = vec4(color, 1.0);
    }
  `,
};

function AvatarModel({ avatar, animation = 'idle' }) {
  const meshRef = useRef();
  const [currentAnimation, setCurrentAnimation] = useState(animation);
  
  useFrame((state) => {
    if (meshRef.current) {
      // Idle animation
      if (currentAnimation === 'idle') {
        meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.05;
      }
      
      // Rotate slightly
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });
  
  useEffect(() => {
    if (meshRef.current && animation !== currentAnimation) {
      // Animate transition
      gsap.to(meshRef.current.scale, {
        x: 1.2,
        y: 0.8,
        z: 1.2,
        duration: 0.1,
        yoyo: true,
        repeat: 1,
        onComplete: () => setCurrentAnimation(animation)
      });
    }
  }, [animation, currentAnimation]);
  
  // Create pixel art texture based on avatar config
  const createPixelTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    
    // Draw pixel art character
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = avatar.hairColor || '#8B4513';
    
    // Simple pixel character
    // Head
    ctx.fillRect(12, 4, 8, 8);
    // Body
    ctx.fillStyle = avatar.outfit === 'armor1' ? '#C0C0C0' : '#4169E1';
    ctx.fillRect(10, 12, 12, 10);
    // Arms
    ctx.fillRect(8, 14, 2, 6);
    ctx.fillRect(22, 14, 2, 6);
    // Legs
    ctx.fillStyle = '#654321';
    ctx.fillRect(12, 22, 3, 6);
    ctx.fillRect(17, 22, 3, 6);
    
    return new THREE.CanvasTexture(canvas);
  };
  
  return (
    <group ref={meshRef}>
      <mesh>
        <planeGeometry args={[1, 1.5]} />
        <meshBasicMaterial map={createPixelTexture()} transparent />
      </mesh>
      
      {/* Level indicator */}
      <Billboard position={[0, 1, 0]}>
        <Text fontSize={0.2} color="#FFD700" anchorX="center">
          Lv.{avatar.level || 1}
        </Text>
      </Billboard>
      
      {/* Effects based on equipment */}
      {avatar.accessory === 'wings' && (
        <Sparkles
          count={20}
          scale={2}
          size={2}
          speed={0.5}
          color="#8A2BE2"
        />
      )}
    </group>
  );
}

function PixelAvatar({ size = 200, showStats = false, interactive = true }) {
  const { player, setPlayerAnimation } = useGameStore();
  const containerRef = useRef();
  
  const handleClick = () => {
    if (interactive) {
      setPlayerAnimation('jump');
      setTimeout(() => setPlayerAnimation('idle'), 500);
      
      // Add particle effect
      gsap.to(containerRef.current, {
        scale: 1.1,
        duration: 0.2,
        yoyo: true,
        repeat: 1,
        ease: "power2.inOut"
      });
    }
  };
  
  return (
    <div 
      ref={containerRef}
      className="relative cursor-pointer"
      style={{ width: size, height: size }}
      onClick={handleClick}
    >
      <Canvas
        camera={{ position: [0, 0, 5], fov: 35 }}
        style={{ background: 'transparent' }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#8A2BE2" />
        
        <Float
          speed={2}
          rotationIntensity={0.2}
          floatIntensity={0.5}
        >
          <AvatarModel avatar={player.avatar} animation={player.animation} />
        </Float>
        
        {/* Background particles */}
        <Sparkles
          count={30}
          scale={5}
          size={1}
          speed={0.2}
          opacity={0.3}
        />
      </Canvas>
      
      {showStats && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
          <div className="flex justify-between text-xs">
            <span className="text-yellow-400">⚔️ ATK: 42</span>
            <span className="text-blue-400">🛡️ DEF: 35</span>
            <span className="text-green-400">✨ MAG: 28</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default PixelAvatar;