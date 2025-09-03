import { useState, useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGameStore } from '../stores/gameStore';
import '../styles/pixel-rpg.css';

// 2D Background Maps
const ROOM_BACKGROUNDS = {
  default: {
    name: 'BASIC ROOM',
    price: 0,
    colors: {
      floor: '#8b7355',
      wall: '#d2b48c',
      accent: '#a0522d'
    }
  },
  forest: {
    name: 'FOREST HIDEOUT',
    price: 500,
    colors: {
      floor: '#228b22',
      wall: '#2e7d32',
      accent: '#8b4513'
    }
  },
  castle: {
    name: 'CASTLE CHAMBER',
    price: 1000,
    colors: {
      floor: '#696969',
      wall: '#4a4a4a',
      accent: '#ffd700'
    }
  },
  space: {
    name: 'SPACE STATION',
    price: 2000,
    colors: {
      floor: '#191970',
      wall: '#000033',
      accent: '#00ffff'
    }
  },
  beach: {
    name: 'BEACH HOUSE',
    price: 1500,
    colors: {
      floor: '#f4a460',
      wall: '#87ceeb',
      accent: '#ffec8b'
    }
  }
};

// 2D Pets
const PETS = {
  cat: {
    name: 'PIXEL CAT',
    price: 300,
    sprite: [
      [0,0,1,1,0,0,1,1],
      [0,1,2,2,1,1,2,2],
      [1,2,3,2,2,2,3,2],
      [1,2,2,2,2,2,2,2],
      [0,1,2,2,2,2,2,1],
      [0,1,1,0,0,1,1,0]
    ],
    colors: ['', '#000', '#ff8c00', '#fff']
  },
  dog: {
    name: 'PIXEL DOG',
    price: 300,
    sprite: [
      [0,1,1,0,0,1,1,0],
      [1,2,2,1,1,2,2,1],
      [1,2,3,2,2,3,2,1],
      [1,2,2,2,2,2,2,1],
      [0,1,2,2,2,2,1,0],
      [0,1,1,0,0,1,1,0]
    ],
    colors: ['', '#8b4513', '#d2691e', '#000']
  },
  dragon: {
    name: 'MINI DRAGON',
    price: 1000,
    sprite: [
      [0,1,0,0,0,0,1,0],
      [1,2,1,1,1,1,2,1],
      [1,2,3,2,2,3,2,1],
      [1,2,2,2,2,2,2,1],
      [0,1,2,1,1,2,1,0],
      [0,0,1,0,0,1,0,0]
    ],
    colors: ['', '#4b0082', '#9370db', '#ffd700']
  },
  slime: {
    name: 'SLIME BUDDY',
    price: 200,
    sprite: [
      [0,0,1,1,1,1,0,0],
      [0,1,2,2,2,2,1,0],
      [1,2,3,2,2,3,2,1],
      [1,2,2,2,2,2,2,1],
      [1,2,2,2,2,2,2,1],
      [0,1,1,1,1,1,1,0]
    ],
    colors: ['', '#00ff00', '#32cd32', '#000']
  }
};

// 2D Effects
const EFFECTS = {
  sparkles: {
    name: 'SPARKLES',
    price: 100,
    particles: true,
    color: '#ffd700'
  },
  hearts: {
    name: 'HEARTS',
    price: 150,
    particles: true,
    color: '#ff69b4'
  },
  snow: {
    name: 'SNOW',
    price: 200,
    particles: true,
    color: '#ffffff'
  },
  fireflies: {
    name: 'FIREFLIES',
    price: 250,
    particles: true,
    color: '#ffff00'
  },
  bubbles: {
    name: 'BUBBLES',
    price: 150,
    particles: true,
    color: '#87ceeb'
  }
};

// Furniture items
const FURNITURE = {
  bed: {
    name: 'PIXEL BED',
    price: 200,
    width: 60,
    height: 40,
    sprite: 'bed'
  },
  desk: {
    name: 'CODING DESK',
    price: 300,
    width: 50,
    height: 35,
    sprite: 'desk'
  },
  plant: {
    name: 'PIXEL PLANT',
    price: 50,
    width: 20,
    height: 30,
    sprite: 'plant'
  },
  trophy: {
    name: 'TROPHY CASE',
    price: 500,
    width: 30,
    height: 40,
    sprite: 'trophy'
  },
  computer: {
    name: 'GAMING PC',
    price: 800,
    width: 40,
    height: 35,
    sprite: 'computer'
  }
};

function MyRoom() {
  const { t } = useTranslation();
  const { profile } = useOutletContext();
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const gameStore = useGameStore();
  
  const [selectedBackground, setSelectedBackground] = useState('default');
  const [placedItems, setPlacedItems] = useState([]);
  const [placedPets, setPlacedPets] = useState([]);
  const [activeEffects, setActiveEffects] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [dragItem, setDragItem] = useState(null);
  const [customization, setCustomization] = useState({
    skin: 'light',
    hair: 'short',
    hairColor: 'brown',
    outfit: 'casual'
  });
  const [editMode, setEditMode] = useState(false);
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    
    let frame = 0;
    
    const drawRoom = () => {
      const bg = ROOM_BACKGROUNDS[selectedBackground];
      
      // Clear canvas
      ctx.fillStyle = bg.colors.wall;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw wall pattern
      ctx.fillStyle = bg.colors.accent;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.fillRect(x, 0, 2, canvas.height * 0.6);
      }
      
      // Draw floor
      ctx.fillStyle = bg.colors.floor;
      ctx.fillRect(0, canvas.height * 0.6, canvas.width, canvas.height * 0.4);
      
      // Floor tiles
      ctx.strokeStyle = 'rgba(0,0,0,0.1)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 30) {
        for (let y = canvas.height * 0.6; y < canvas.height; y += 30) {
          ctx.strokeRect(x, y, 30, 30);
        }
      }
      
      // Special background effects
      if (selectedBackground === 'space') {
        // Stars
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 50; i++) {
          const x = (i * 73 + frame * 0.1) % canvas.width;
          const y = (i * 37) % (canvas.height * 0.6);
          const size = (i % 3) + 1;
          ctx.fillRect(x, y, size, size);
        }
      } else if (selectedBackground === 'forest') {
        // Trees
        ctx.fillStyle = '#228b22';
        for (let i = 0; i < 5; i++) {
          const x = i * 100 + 50;
          const y = canvas.height * 0.4;
          // Simple tree shape
          ctx.fillRect(x - 5, y, 10, 40);
          ctx.fillRect(x - 15, y - 20, 30, 25);
          ctx.fillRect(x - 10, y - 35, 20, 20);
          ctx.fillRect(x - 5, y - 45, 10, 15);
        }
      }
    };
    
    const drawAvatar = (x, y, size = 64) => {
      const pixelSize = size / 16;
      const bobOffset = Math.sin(frame * 0.05) * 2;
      
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.ellipse(x, y + size - 4, size/4, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Draw pixel avatar (simplified)
      const skinColor = '#ffdbac';
      const hairColor = customization.hairColor === 'brown' ? '#6b4423' : '#1a1a1a';
      const outfitColor = '#4169e1';
      
      // Head
      ctx.fillStyle = skinColor;
      ctx.fillRect(x - 12, y - 40 + bobOffset, 24, 24);
      
      // Hair
      ctx.fillStyle = hairColor;
      ctx.fillRect(x - 14, y - 44 + bobOffset, 28, 8);
      ctx.fillRect(x - 14, y - 40 + bobOffset, 4, 12);
      ctx.fillRect(x + 10, y - 40 + bobOffset, 4, 12);
      
      // Eyes
      ctx.fillStyle = '#000000';
      ctx.fillRect(x - 6, y - 32 + bobOffset, 3, 3);
      ctx.fillRect(x + 3, y - 32 + bobOffset, 3, 3);
      
      // Body
      ctx.fillStyle = outfitColor;
      ctx.fillRect(x - 16, y - 16 + bobOffset, 32, 24);
      
      // Arms
      ctx.fillStyle = skinColor;
      ctx.fillRect(x - 20, y - 12 + bobOffset, 4, 16);
      ctx.fillRect(x + 16, y - 12 + bobOffset, 4, 16);
      
      // Legs
      ctx.fillStyle = '#3b3b3b';
      ctx.fillRect(x - 10, y + 8, 8, 12);
      ctx.fillRect(x + 2, y + 8, 8, 12);
      
      // Shoes
      ctx.fillStyle = '#4a4a4a';
      ctx.fillRect(x - 10, y + 20, 8, 4);
      ctx.fillRect(x + 2, y + 20, 8, 4);
    };
    
    const drawPet = (pet, x, y) => {
      const petData = PETS[pet.type];
      if (!petData) return;
      
      const pixelSize = 4;
      const bounceOffset = Math.sin(frame * 0.1 + pet.id) * 3;
      
      petData.sprite.forEach((row, py) => {
        row.forEach((pixel, px) => {
          if (pixel > 0 && petData.colors[pixel]) {
            ctx.fillStyle = petData.colors[pixel];
            ctx.fillRect(
              x + px * pixelSize,
              y + py * pixelSize + bounceOffset,
              pixelSize,
              pixelSize
            );
          }
        });
      });
    };
    
    const drawFurniture = (item) => {
      ctx.fillStyle = '#8b4513';
      ctx.fillRect(item.x, item.y, item.width, item.height);
      
      // Add details based on type
      if (item.type === 'desk') {
        ctx.fillStyle = '#696969';
        ctx.fillRect(item.x + 5, item.y + 5, item.width - 10, 3);
      } else if (item.type === 'bed') {
        ctx.fillStyle = '#ff69b4';
        ctx.fillRect(item.x + 5, item.y + 5, item.width - 10, item.height - 10);
      } else if (item.type === 'plant') {
        ctx.fillStyle = '#228b22';
        ctx.fillRect(item.x + 2, item.y - 10, item.width - 4, 15);
      }
    };
    
    const updateParticles = () => {
      // Add new particles for active effects
      activeEffects.forEach(effect => {
        if (Math.random() < 0.1) {
          particles.push({
            x: Math.random() * canvas.width,
            y: effect === 'snow' ? 0 : Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 2,
            vy: effect === 'snow' ? Math.random() * 2 + 1 : (Math.random() - 0.5) * 2,
            life: 100,
            type: effect,
            size: Math.random() * 4 + 2
          });
        }
      });
      
      // Update and draw particles
      setParticles(prev => prev.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        
        if (p.life <= 0 || p.y > canvas.height || p.x < 0 || p.x > canvas.width) {
          return false;
        }
        
        const effectData = EFFECTS[p.type];
        if (effectData) {
          ctx.fillStyle = effectData.color;
          
          if (p.type === 'hearts') {
            // Draw heart shape
            ctx.fillRect(p.x - 2, p.y, 2, 2);
            ctx.fillRect(p.x + 2, p.y, 2, 2);
            ctx.fillRect(p.x - 3, p.y + 2, 8, 2);
            ctx.fillRect(p.x - 2, p.y + 4, 6, 2);
            ctx.fillRect(p.x, p.y + 6, 2, 2);
          } else if (p.type === 'bubbles') {
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          } else {
            // Default particle
            ctx.fillRect(p.x, p.y, p.size, p.size);
          }
        }
        
        return true;
      }));
    };
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw room background
      drawRoom();
      
      // Draw placed furniture
      placedItems.forEach(item => {
        drawFurniture(item);
      });
      
      // Draw avatar
      drawAvatar(canvas.width / 2, canvas.height * 0.7, 64);
      
      // Draw pets
      placedPets.forEach(pet => {
        drawPet(pet, pet.x, pet.y);
      });
      
      // Update and draw particles
      updateParticles();
      
      // Edit mode grid
      if (editMode) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += 20) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += 20) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }
      }
      
      frame++;
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [selectedBackground, placedItems, placedPets, activeEffects, customization, editMode]);

  const handleCanvasClick = (e) => {
    if (!editMode || !dragItem) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (dragItem.category === 'furniture') {
      setPlacedItems([...placedItems, {
        id: Date.now(),
        type: dragItem.type,
        x: x - 25,
        y: y - 20,
        width: FURNITURE[dragItem.type].width,
        height: FURNITURE[dragItem.type].height
      }]);
    } else if (dragItem.category === 'pet') {
      setPlacedPets([...placedPets, {
        id: Date.now(),
        type: dragItem.type,
        x: x - 16,
        y: y - 16
      }]);
    }
    
    setDragItem(null);
  };

  return (
    <div className="p-4" style={{ backgroundColor: 'var(--pixel-dark-gray)' }}>
      <div className="pixel-window">
        <div className="pixel-window-title">MY ROOM - CUSTOMIZE YOUR SPACE</div>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Room Canvas */}
          <div className="lg:col-span-3">
            <div className="pixel-window relative">
              <canvas
                ref={canvasRef}
                width={800}
                height={400}
                className="w-full cursor-pointer"
                style={{ imageRendering: 'pixelated', backgroundColor: '#2a2a2a' }}
                onClick={handleCanvasClick}
              />
              
              {/* Edit Mode Toggle */}
              <button
                onClick={() => setEditMode(!editMode)}
                className="pixel-btn absolute top-4 right-4"
                style={{ fontSize: '8px' }}
              >
                {editMode ? 'VIEW MODE' : 'EDIT MODE'}
              </button>
            </div>
            
            {/* Item Categories */}
            {editMode && (
              <div className="pixel-window mt-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {/* Backgrounds */}
                  <div>
                    <h4 className="pixel-font text-xs mb-2" style={{ color: 'var(--pixel-yellow)' }}>
                      BACKGROUNDS
                    </h4>
                    <div className="space-y-1">
                      {Object.entries(ROOM_BACKGROUNDS).map(([key, bg]) => (
                        <button
                          key={key}
                          onClick={() => setSelectedBackground(key)}
                          className={`pixel-btn w-full text-xs ${selectedBackground === key ? 'pixel-btn-primary' : ''}`}
                          style={{ fontSize: '6px', padding: '4px' }}
                        >
                          {bg.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Furniture */}
                  <div>
                    <h4 className="pixel-font text-xs mb-2" style={{ color: 'var(--pixel-yellow)' }}>
                      FURNITURE
                    </h4>
                    <div className="space-y-1">
                      {Object.entries(FURNITURE).map(([key, item]) => (
                        <button
                          key={key}
                          onClick={() => setDragItem({ type: key, category: 'furniture' })}
                          className={`pixel-btn w-full text-xs ${dragItem?.type === key ? 'pixel-btn-primary' : ''}`}
                          style={{ fontSize: '6px', padding: '4px' }}
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Pets */}
                  <div>
                    <h4 className="pixel-font text-xs mb-2" style={{ color: 'var(--pixel-yellow)' }}>
                      PETS
                    </h4>
                    <div className="space-y-1">
                      {Object.entries(PETS).map(([key, pet]) => (
                        <button
                          key={key}
                          onClick={() => setDragItem({ type: key, category: 'pet' })}
                          className={`pixel-btn w-full text-xs ${dragItem?.type === key ? 'pixel-btn-primary' : ''}`}
                          style={{ fontSize: '6px', padding: '4px' }}
                        >
                          {pet.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Effects */}
                  <div>
                    <h4 className="pixel-font text-xs mb-2" style={{ color: 'var(--pixel-yellow)' }}>
                      EFFECTS
                    </h4>
                    <div className="space-y-1">
                      {Object.entries(EFFECTS).map(([key, effect]) => (
                        <button
                          key={key}
                          onClick={() => {
                            if (activeEffects.includes(key)) {
                              setActiveEffects(activeEffects.filter(e => e !== key));
                            } else {
                              setActiveEffects([...activeEffects, key]);
                            }
                          }}
                          className={`pixel-btn w-full text-xs ${activeEffects.includes(key) ? 'pixel-btn-primary' : ''}`}
                          style={{ fontSize: '6px', padding: '4px' }}
                        >
                          {effect.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Avatar Customization Panel */}
          <div className="lg:col-span-1">
            <div className="pixel-window">
              <h3 className="pixel-font text-xs mb-4" style={{ color: 'var(--pixel-yellow)' }}>
                AVATAR STYLE
              </h3>
              
              <div className="space-y-3">
                {/* Skin Tone */}
                <div>
                  <label className="pixel-font text-xs" style={{ color: 'var(--pixel-white)' }}>
                    SKIN
                  </label>
                  <div className="grid grid-cols-2 gap-1 mt-1">
                    {['light', 'medium', 'dark', 'pale'].map(skin => (
                      <button
                        key={skin}
                        onClick={() => setCustomization({...customization, skin})}
                        className={`pixel-btn text-xs ${customization.skin === skin ? 'pixel-btn-primary' : ''}`}
                        style={{ fontSize: '6px', padding: '4px' }}
                      >
                        {skin.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Hair Style */}
                <div>
                  <label className="pixel-font text-xs" style={{ color: 'var(--pixel-white)' }}>
                    HAIR
                  </label>
                  <div className="grid grid-cols-2 gap-1 mt-1">
                    {['short', 'long', 'spiky', 'bald'].map(hair => (
                      <button
                        key={hair}
                        onClick={() => setCustomization({...customization, hair})}
                        className={`pixel-btn text-xs ${customization.hair === hair ? 'pixel-btn-primary' : ''}`}
                        style={{ fontSize: '6px', padding: '4px' }}
                      >
                        {hair.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Hair Color */}
                <div>
                  <label className="pixel-font text-xs" style={{ color: 'var(--pixel-white)' }}>
                    HAIR COLOR
                  </label>
                  <div className="grid grid-cols-2 gap-1 mt-1">
                    {['black', 'brown', 'blonde', 'red', 'blue', 'green', 'purple', 'white'].map(color => (
                      <button
                        key={color}
                        onClick={() => setCustomization({...customization, hairColor: color})}
                        className={`pixel-btn text-xs ${customization.hairColor === color ? 'pixel-btn-primary' : ''}`}
                        style={{ 
                          fontSize: '6px', 
                          padding: '4px',
                          backgroundColor: customization.hairColor === color ? 'var(--pixel-purple)' : 'var(--pixel-gray)'
                        }}
                      >
                        {color.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Outfit */}
                <div>
                  <label className="pixel-font text-xs" style={{ color: 'var(--pixel-white)' }}>
                    OUTFIT
                  </label>
                  <div className="grid grid-cols-2 gap-1 mt-1">
                    {['casual', 'warrior', 'mage', 'rogue'].map(outfit => (
                      <button
                        key={outfit}
                        onClick={() => setCustomization({...customization, outfit})}
                        className={`pixel-btn text-xs ${customization.outfit === outfit ? 'pixel-btn-primary' : ''}`}
                        style={{ fontSize: '6px', padding: '4px' }}
                      >
                        {outfit.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Save Button */}
              <button className="pixel-btn pixel-btn-primary w-full mt-4" style={{ fontSize: '8px' }}>
                SAVE ROOM
              </button>
              
              {/* Clear Button */}
              <button 
                onClick={() => {
                  setPlacedItems([]);
                  setPlacedPets([]);
                  setActiveEffects([]);
                }}
                className="pixel-btn pixel-btn-danger w-full mt-2" 
                style={{ fontSize: '8px' }}
              >
                CLEAR ALL
              </button>
            </div>
            
            {/* Stats */}
            <div className="pixel-window mt-4">
              <h3 className="pixel-font text-xs mb-2" style={{ color: 'var(--pixel-yellow)' }}>
                ROOM STATS
              </h3>
              <div className="space-y-2">
                <div className="pixel-stat">
                  <span className="pixel-font" style={{ fontSize: '6px' }}>ITEMS</span>
                  <span className="pixel-stat-value">{placedItems.length}</span>
                </div>
                <div className="pixel-stat">
                  <span className="pixel-font" style={{ fontSize: '6px' }}>PETS</span>
                  <span className="pixel-stat-value">{placedPets.length}</span>
                </div>
                <div className="pixel-stat">
                  <span className="pixel-font" style={{ fontSize: '6px' }}>EFFECTS</span>
                  <span className="pixel-stat-value">{activeEffects.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyRoom;