import { useEffect, useRef } from 'react';

// Pixel art item sprites
const ITEM_SPRITES = {
  // Weapons
  sword: {
    pixels: [
      [0,0,0,0,0,0,1,0],
      [0,0,0,0,0,1,2,1],
      [0,0,0,0,1,2,1,0],
      [0,0,0,1,2,1,0,0],
      [0,0,1,2,1,0,0,0],
      [0,1,2,1,0,0,0,0],
      [1,3,1,0,0,0,0,0],
      [3,1,0,0,0,0,0,0]
    ],
    colors: {
      1: '#c0c0c0', // Silver blade
      2: '#808080', // Dark silver
      3: '#8b4513'  // Brown handle
    }
  },
  
  staff: {
    pixels: [
      [0,0,0,1,1,0,0,0],
      [0,0,1,2,2,1,0,0],
      [0,0,0,3,3,0,0,0],
      [0,0,0,3,3,0,0,0],
      [0,0,0,3,3,0,0,0],
      [0,0,0,3,3,0,0,0],
      [0,0,0,3,3,0,0,0],
      [0,0,0,3,3,0,0,0]
    ],
    colors: {
      1: '#9370db', // Purple gem
      2: '#8a2be2', // Dark purple
      3: '#8b4513'  // Wood
    }
  },
  
  bow: {
    pixels: [
      [0,1,0,0,0,0,1,0],
      [1,0,1,0,0,1,0,1],
      [1,0,0,2,2,0,0,1],
      [1,0,0,2,2,0,0,1],
      [1,0,0,2,2,0,0,1],
      [1,0,1,0,0,1,0,1],
      [0,1,0,0,0,0,1,0],
      [0,0,0,0,0,0,0,0]
    ],
    colors: {
      1: '#8b4513', // Wood
      2: '#f0e68c'  // String
    }
  },
  
  // Armor
  helmet: {
    pixels: [
      [0,1,1,1,1,1,1,0],
      [1,2,2,2,2,2,2,1],
      [1,2,1,2,2,1,2,1],
      [1,2,2,2,2,2,2,1],
      [1,2,2,2,2,2,2,1],
      [0,1,1,1,1,1,1,0],
      [0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0]
    ],
    colors: {
      1: '#696969', // Dark gray
      2: '#c0c0c0'  // Silver
    }
  },
  
  chestplate: {
    pixels: [
      [0,1,1,1,1,1,1,0],
      [1,2,2,1,1,2,2,1],
      [1,2,2,2,2,2,2,1],
      [1,2,3,2,2,3,2,1],
      [1,2,2,2,2,2,2,1],
      [1,2,2,2,2,2,2,1],
      [0,1,2,2,2,2,1,0],
      [0,0,1,1,1,1,0,0]
    ],
    colors: {
      1: '#696969', // Dark gray
      2: '#c0c0c0', // Silver
      3: '#ffd700'  // Gold accent
    }
  },
  
  // Consumables
  potion_red: {
    pixels: [
      [0,0,1,1,1,1,0,0],
      [0,0,1,2,2,1,0,0],
      [0,0,0,1,1,0,0,0],
      [0,0,1,3,3,1,0,0],
      [0,1,3,3,3,3,1,0],
      [0,1,3,4,4,3,1,0],
      [0,1,3,3,3,3,1,0],
      [0,0,1,1,1,1,0,0]
    ],
    colors: {
      1: '#4a4a4a', // Cork
      2: '#8b7355', // Cork top
      3: '#ff0000', // Red liquid
      4: '#ff6b6b'  // Light red
    }
  },
  
  potion_blue: {
    pixels: [
      [0,0,1,1,1,1,0,0],
      [0,0,1,2,2,1,0,0],
      [0,0,0,1,1,0,0,0],
      [0,0,1,3,3,1,0,0],
      [0,1,3,3,3,3,1,0],
      [0,1,3,4,4,3,1,0],
      [0,1,3,3,3,3,1,0],
      [0,0,1,1,1,1,0,0]
    ],
    colors: {
      1: '#4a4a4a', // Cork
      2: '#8b7355', // Cork top
      3: '#0000ff', // Blue liquid
      4: '#6b6bff'  // Light blue
    }
  },
  
  // Materials
  gem_red: {
    pixels: [
      [0,0,1,1,1,1,0,0],
      [0,1,2,2,2,2,1,0],
      [1,2,3,3,3,3,2,1],
      [1,2,3,3,3,3,2,1],
      [1,2,2,3,3,2,2,1],
      [0,1,2,2,2,2,1,0],
      [0,0,1,1,1,1,0,0],
      [0,0,0,0,0,0,0,0]
    ],
    colors: {
      1: '#8b0000', // Dark red
      2: '#ff0000', // Red
      3: '#ff6b6b'  // Light red
    }
  },
  
  coin: {
    pixels: [
      [0,0,1,1,1,1,0,0],
      [0,1,2,2,2,2,1,0],
      [1,2,2,3,3,2,2,1],
      [1,2,3,3,3,3,2,1],
      [1,2,3,3,3,3,2,1],
      [1,2,2,3,3,2,2,1],
      [0,1,2,2,2,2,1,0],
      [0,0,1,1,1,1,0,0]
    ],
    colors: {
      1: '#b8860b', // Dark gold
      2: '#ffd700', // Gold
      3: '#ffed4e'  // Light gold
    }
  },
  
  // Books/Scrolls
  book: {
    pixels: [
      [1,1,1,1,1,1,1,0],
      [1,2,2,2,2,2,1,3],
      [1,2,3,3,3,2,1,3],
      [1,2,3,3,3,2,1,3],
      [1,2,3,3,3,2,1,3],
      [1,2,2,2,2,2,1,3],
      [1,1,1,1,1,1,1,3],
      [0,3,3,3,3,3,3,0]
    ],
    colors: {
      1: '#8b4513', // Brown cover
      2: '#a0522d', // Light brown
      3: '#f5deb3'  // Pages
    }
  },
  
  scroll: {
    pixels: [
      [0,1,1,1,1,1,1,0],
      [1,2,2,2,2,2,2,1],
      [1,2,3,3,3,3,2,1],
      [1,2,3,3,3,3,2,1],
      [1,2,3,3,3,3,2,1],
      [1,2,2,2,2,2,2,1],
      [0,1,1,0,0,1,1,0],
      [0,0,0,0,0,0,0,0]
    ],
    colors: {
      1: '#8b7355', // Scroll edges
      2: '#f5deb3', // Parchment
      3: '#4a4a4a'  // Text
    }
  }
};

function PixelItem({ 
  type = 'sword', 
  size = 32, 
  count = null,
  rarity = 'common',
  onClick = null,
  showTooltip = false 
}) {
  const canvasRef = useRef(null);
  
  const rarityColors = {
    common: null,
    uncommon: '#00e436',
    rare: '#29adff',
    epic: '#7e2553',
    legendary: '#ffa300'
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    
    const sprite = ITEM_SPRITES[type];
    if (!sprite) return;
    
    const pixelSize = size / 8; // 8x8 sprite
    
    // Clear canvas
    ctx.clearRect(0, 0, size, size);
    
    // Draw item sprite
    sprite.pixels.forEach((row, y) => {
      row.forEach((pixel, x) => {
        if (pixel > 0 && sprite.colors[pixel]) {
          ctx.fillStyle = sprite.colors[pixel];
          ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
        }
      });
    });
    
    // Add rarity glow effect
    if (rarity !== 'common' && rarityColors[rarity]) {
      ctx.strokeStyle = rarityColors[rarity];
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, size - 2, size - 2);
      
      // Add corner decorations for legendary
      if (rarity === 'legendary') {
        ctx.fillStyle = rarityColors[rarity];
        // Top-left corner
        ctx.fillRect(0, 0, 4, 1);
        ctx.fillRect(0, 0, 1, 4);
        // Top-right corner
        ctx.fillRect(size - 4, 0, 4, 1);
        ctx.fillRect(size - 1, 0, 1, 4);
        // Bottom-left corner
        ctx.fillRect(0, size - 1, 4, 1);
        ctx.fillRect(0, size - 4, 1, 4);
        // Bottom-right corner
        ctx.fillRect(size - 4, size - 1, 4, 1);
        ctx.fillRect(size - 1, size - 4, 1, 4);
      }
    }
  }, [type, size, rarity]);

  return (
    <div 
      className={`pixel-item-slot ${rarity}`}
      style={{ width: size, height: size }}
      onClick={onClick}
    >
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          imageRendering: 'pixelated'
        }}
      />
      
      {count && count > 1 && (
        <span className="pixel-item-count">{count > 99 ? '99+' : count}</span>
      )}
      
      {showTooltip && (
        <div className="pixel-tooltip">
          <div className="pixel-font text-xs">{type.replace(/_/g, ' ').toUpperCase()}</div>
          <div className={`pixel-font text-xs ${rarityColors[rarity] ? `text-[${rarityColors[rarity]}]` : ''}`}>
            {rarity.toUpperCase()}
          </div>
        </div>
      )}
    </div>
  );
}

export default PixelItem;