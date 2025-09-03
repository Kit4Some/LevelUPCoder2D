import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../stores/gameStore';

// Pixel art character parts with actual pixel data
const AVATAR_PARTS = {
  // Base body colors
  skin: {
    light: '#ffdbac',
    medium: '#f1c27d',
    dark: '#c68642',
    pale: '#ffd5e5'
  },
  
  // Hair styles
  hair: {
    short: {
      pixels: [
        [0,0,1,1,1,1,0,0],
        [0,1,1,1,1,1,1,0],
        [1,1,0,0,0,0,1,1],
        [1,0,0,0,0,0,0,1]
      ]
    },
    long: {
      pixels: [
        [0,0,1,1,1,1,0,0],
        [0,1,1,1,1,1,1,0],
        [1,1,1,1,1,1,1,1],
        [1,1,0,0,0,0,1,1],
        [1,1,0,0,0,0,1,1],
        [1,1,0,0,0,0,1,1]
      ]
    },
    spiky: {
      pixels: [
        [0,1,0,1,1,0,1,0],
        [1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,1]
      ]
    }
  },
  
  // Hair colors
  hairColor: {
    black: '#1a1a1a',
    brown: '#6b4423',
    blonde: '#ffd700',
    red: '#b22222',
    blue: '#4169e1',
    green: '#228b22',
    purple: '#8b008b',
    white: '#f0f0f0'
  },
  
  // Outfit types
  outfit: {
    warrior: {
      color: '#8b4513',
      accent: '#cd853f'
    },
    mage: {
      color: '#4b0082',
      accent: '#9370db'
    },
    rogue: {
      color: '#2f4f4f',
      accent: '#696969'
    },
    casual: {
      color: '#4169e1',
      accent: '#87ceeb'
    }
  },
  
  // Accessories
  accessories: {
    glasses: {
      pixels: [
        [1,1,1,0,1,1,1,0],
        [1,0,1,1,1,0,1,0]
      ]
    },
    headband: {
      pixels: [
        [1,1,1,1,1,1,1,1]
      ]
    },
    crown: {
      pixels: [
        [0,1,0,1,0,1,0,0],
        [1,1,1,1,1,1,1,0]
      ]
    }
  }
};

function PixelAvatar2D({ 
  size = 64, 
  customization = null,
  animation = 'idle',
  showStats = false 
}) {
  const canvasRef = useRef(null);
  const animationFrame = useRef(0);
  const [currentFrame, setCurrentFrame] = useState(0);
  const gameStore = useGameStore();
  
  const avatar = customization || gameStore.player?.avatar || {
    skin: 'light',
    hair: 'short',
    hairColor: 'brown',
    outfit: 'casual',
    accessory: null
  };

  // Draw pixel art character
  const drawAvatar = (ctx, frame = 0) => {
    const pixelSize = size / 16; // 16x16 pixel character
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);
    
    // Helper function to draw a pixel
    const drawPixel = (x, y, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
    };
    
    // Animation offsets
    const bobOffset = animation === 'idle' ? Math.sin(frame * 0.1) * 0.5 : 0;
    const walkOffset = animation === 'walk' ? Math.sin(frame * 0.3) * 1 : 0;
    
    // Draw shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.ellipse(size/2, size - 4, size/4, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw body (8x10 pixels)
    const skinColor = AVATAR_PARTS.skin[avatar.skin] || AVATAR_PARTS.skin.light;
    const outfitData = AVATAR_PARTS.outfit[avatar.outfit] || AVATAR_PARTS.outfit.casual;
    
    // Head (4x4)
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        drawPixel(6 + x, 2 + y + Math.floor(bobOffset), skinColor);
      }
    }
    
    // Hair
    const hairStyle = AVATAR_PARTS.hair[avatar.hair] || AVATAR_PARTS.hair.short;
    const hairColor = AVATAR_PARTS.hairColor[avatar.hairColor] || AVATAR_PARTS.hairColor.brown;
    hairStyle.pixels.forEach((row, y) => {
      row.forEach((pixel, x) => {
        if (pixel === 1) {
          drawPixel(4 + x, 1 + y + Math.floor(bobOffset), hairColor);
        }
      });
    });
    
    // Eyes (animated blink)
    const blink = frame % 60 < 3;
    if (!blink) {
      drawPixel(7, 3 + Math.floor(bobOffset), '#000000');
      drawPixel(8, 3 + Math.floor(bobOffset), '#000000');
    } else {
      drawPixel(7, 3 + Math.floor(bobOffset), skinColor);
      drawPixel(8, 3 + Math.floor(bobOffset), skinColor);
    }
    
    // Body/Outfit (6x6)
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 6; x++) {
        // Shirt pattern
        if (y < 4) {
          drawPixel(5 + x, 6 + y + Math.floor(bobOffset), outfitData.color);
          // Collar/details
          if (y === 0 && (x === 2 || x === 3)) {
            drawPixel(5 + x, 6 + y + Math.floor(bobOffset), skinColor);
          }
        } else {
          // Pants
          drawPixel(5 + x, 6 + y + Math.floor(bobOffset), '#3b3b3b');
        }
      }
    }
    
    // Arms (animated for walk)
    const armSwing = animation === 'walk' ? Math.sin(frame * 0.3) * 2 : 0;
    // Left arm
    drawPixel(4, 7 + Math.floor(bobOffset), skinColor);
    drawPixel(4, 8 + Math.floor(bobOffset), skinColor);
    drawPixel(4 - Math.floor(armSwing/2), 9 + Math.floor(bobOffset), skinColor);
    
    // Right arm  
    drawPixel(11, 7 + Math.floor(bobOffset), skinColor);
    drawPixel(11, 8 + Math.floor(bobOffset), skinColor);
    drawPixel(11 + Math.floor(armSwing/2), 9 + Math.floor(bobOffset), skinColor);
    
    // Legs (animated for walk)
    const legAnimation = animation === 'walk' ? Math.sin(frame * 0.3) : 0;
    // Left leg
    drawPixel(6, 12, '#3b3b3b');
    drawPixel(6, 13, '#3b3b3b');
    drawPixel(6 + Math.floor(legAnimation), 14, '#4a4a4a'); // Shoe
    
    // Right leg
    drawPixel(9, 12, '#3b3b3b');
    drawPixel(9, 13, '#3b3b3b');
    drawPixel(9 - Math.floor(legAnimation), 14, '#4a4a4a'); // Shoe
    
    // Accessory
    if (avatar.accessory && AVATAR_PARTS.accessories[avatar.accessory]) {
      const accessory = AVATAR_PARTS.accessories[avatar.accessory];
      const accessoryColor = avatar.accessory === 'crown' ? '#ffd700' : '#333333';
      accessory.pixels.forEach((row, y) => {
        row.forEach((pixel, x) => {
          if (pixel === 1) {
            drawPixel(4 + x, y + Math.floor(bobOffset), accessoryColor);
          }
        });
      });
    }
    
    // Add pixel grid overlay for authentic look
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 16; i++) {
      ctx.beginPath();
      ctx.moveTo(i * pixelSize, 0);
      ctx.lineTo(i * pixelSize, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * pixelSize);
      ctx.lineTo(size, i * pixelSize);
      ctx.stroke();
    }
  };

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let frameCount = 0;
    
    const animate = () => {
      drawAvatar(ctx, frameCount);
      frameCount++;
      animationFrame.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [avatar, animation, size]);

  return (
    <div className="pixel-avatar-container" style={{ width: size, height: size }}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="pixel-avatar"
        style={{
          width: size,
          height: size,
          imageRendering: 'pixelated'
        }}
      />
      
      {showStats && gameStore.player && (
        <div className="pixel-stats mt-2">
          <div className="pixel-stat">
            <span className="pixel-font text-xs">LV</span>
            <span className="pixel-stat-value">{gameStore.player.level}</span>
          </div>
          <div className="pixel-stat">
            <span className="pixel-font text-xs">HP</span>
            <span className="pixel-stat-value">{gameStore.player.health}/{gameStore.player.maxHealth}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default PixelAvatar2D;