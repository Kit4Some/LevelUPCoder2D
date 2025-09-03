import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import '../styles/pixel-rpg.css';

function PixelRegister() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { register } = useAuth();
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState({
    skin: 'light',
    hair: 'short',
    hairColor: 'brown',
    outfit: 'casual'
  });

  // Running avatars animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    
    // Different avatar configurations for variety
    const avatars = [
      { x: -32, speed: 1.8, skin: '#ffdbac', hair: '#ffd700', outfit: '#8b4513', type: 'warrior' },
      { x: -128, speed: 2.2, skin: '#f1c27d', hair: '#4169e1', outfit: '#4b0082', type: 'mage' },
      { x: -224, speed: 1.5, skin: '#c68642', hair: '#228b22', outfit: '#2f4f4f', type: 'rogue' },
      { x: -320, speed: 2.5, skin: '#ffd5e5', hair: '#ff77a8', outfit: '#9370db', type: 'healer' },
      { x: -416, speed: 2.0, skin: '#ffdbac', hair: '#1a1a1a', outfit: '#696969', type: 'knight' },
      { x: -512, speed: 1.7, skin: '#f1c27d', hair: '#b22222', outfit: '#cd853f', type: 'archer' },
    ];
    
    let frame = 0;
    
    const drawPixelAvatar = (x, y, config, runFrame) => {
      const pixelSize = 2;
      
      // Running animation with more dynamic movement
      const legOffset = Math.sin(runFrame * 0.4) * 3;
      const armSwing = Math.sin(runFrame * 0.4) * 4;
      const bobOffset = Math.abs(Math.sin(runFrame * 0.4)) * 2;
      const tilt = Math.sin(runFrame * 0.2) * 0.1;
      
      ctx.save();
      ctx.translate(x + 10, y + 16);
      ctx.rotate(tilt);
      ctx.translate(-10, -16);
      
      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.fillRect(x - 8, y + 30, 36, 6);
      
      // Head
      ctx.fillStyle = config.skin;
      for (let py = 0; py < 6; py++) {
        for (let px = 0; px < 6; px++) {
          ctx.fillRect(x + 5 + px * pixelSize, y - bobOffset + py * pixelSize, pixelSize, pixelSize);
        }
      }
      
      // Hair with different styles based on type
      ctx.fillStyle = config.hair;
      let hairPattern;
      switch(config.type) {
        case 'warrior':
          hairPattern = [
            [0,1,1,1,1,0],
            [1,1,1,1,1,1],
            [1,0,0,0,0,1],
            [1,0,0,0,0,1]
          ];
          break;
        case 'mage':
          hairPattern = [
            [0,0,1,1,0,0],
            [0,1,1,1,1,0],
            [1,1,1,1,1,1],
            [1,1,0,0,1,1]
          ];
          break;
        case 'rogue':
          hairPattern = [
            [1,1,1,1,1,1],
            [1,1,1,1,1,1],
            [0,1,0,0,1,0]
          ];
          break;
        default:
          hairPattern = [
            [0,1,1,1,1,0],
            [1,1,1,1,1,1],
            [1,0,0,0,0,1]
          ];
      }
      
      hairPattern.forEach((row, py) => {
        row.forEach((pixel, px) => {
          if (pixel) {
            ctx.fillRect(x + 2 + px * pixelSize, y - bobOffset - 4 + py * pixelSize, pixelSize, pixelSize);
          }
        });
      });
      
      // Eyes (animated blinking)
      ctx.fillStyle = '#000000';
      if (frame % 120 > 5) {
        ctx.fillRect(x + 7, y - bobOffset + 4, 2, 2);
        ctx.fillRect(x + 11, y - bobOffset + 4, 2, 2);
      }
      
      // Body/Outfit
      ctx.fillStyle = config.outfit;
      for (let py = 0; py < 8; py++) {
        for (let px = 0; px < 8; px++) {
          if (py < 6) {
            ctx.fillRect(x + 4 + px * pixelSize, y - bobOffset + 12 + py * pixelSize, pixelSize, pixelSize);
          }
        }
      }
      
      // Class-specific accessories
      if (config.type === 'warrior') {
        // Sword on back
        ctx.fillStyle = '#c0c0c0';
        ctx.fillRect(x + 18, y - bobOffset + 8, 2, 12);
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(x + 18, y - bobOffset + 18, 2, 4);
      } else if (config.type === 'mage') {
        // Staff
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(x + 20 + armSwing/2, y - bobOffset + 12, 2, 14);
        ctx.fillStyle = '#9370db';
        ctx.fillRect(x + 19 + armSwing/2, y - bobOffset + 10, 4, 4);
      }
      
      // Arms (animated)
      ctx.fillStyle = config.skin;
      // Left arm
      ctx.fillRect(x + 2 - armSwing/2, y - bobOffset + 14, 2, 8);
      // Right arm
      ctx.fillRect(x + 18 + armSwing/2, y - bobOffset + 14, 2, 8);
      
      // Legs (animated running)
      ctx.fillStyle = '#3b3b3b';
      // Left leg
      ctx.fillRect(x + 6 + legOffset, y + 24, 4, 6);
      // Right leg
      ctx.fillRect(x + 12 - legOffset, y + 24, 4, 6);
      
      // Shoes
      ctx.fillStyle = '#4a4a4a';
      ctx.fillRect(x + 6 + legOffset, y + 30, 4, 2);
      ctx.fillRect(x + 12 - legOffset, y + 30, 4, 2);
      
      ctx.restore();
    };
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Animated gradient background
      const time = Date.now() * 0.0001;
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, `hsl(${240 + Math.sin(time) * 20}, 30%, 10%)`);
      gradient.addColorStop(1, '#0f0f0f');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Parallax ground layers
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, canvas.height - 25, canvas.width, 25);
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
      
      // Draw pixel grass
      ctx.fillStyle = '#228b22';
      for (let i = 0; i < canvas.width; i += 8) {
        const grassHeight = Math.sin(i * 0.1 + time * 5) * 2 + 3;
        ctx.fillRect(i, canvas.height - 20 - grassHeight, 2, grassHeight);
      }
      
      // Draw running avatars
      avatars.forEach((avatar, index) => {
        avatar.x += avatar.speed;
        
        // Reset position when off screen
        if (avatar.x > canvas.width + 64) {
          avatar.x = -64 - Math.random() * 100;
          // Randomize speed slightly
          avatar.speed = 1.5 + Math.random() * 1.5;
        }
        
        drawPixelAvatar(avatar.x, canvas.height - 52, avatar, frame + index * 15);
      });
      
      frame++;
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.username || !formData.email || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    setLoading(true);
    try {
      await register(formData.username, formData.email, formData.password);
      toast.success('Account created! Starting your adventure...');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: 'var(--pixel-dark-gray)' }}>
      {/* Animated background */}
      <canvas
        ref={canvasRef}
        width={window.innerWidth}
        height={window.innerHeight}
        className="absolute inset-0"
        style={{ imageRendering: 'pixelated' }}
      />
      
      {/* Registration form */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="pixel-window" style={{ maxWidth: '500px', width: '100%' }}>
          <div className="pixel-window-title text-center">
            LEVELUP CODER - NEW PLAYER
          </div>
          
          {/* Character creation header */}
          <div className="text-center mb-6">
            <div className="pixel-font text-lg mb-2" style={{ color: 'var(--pixel-cyan)' }}>
              CREATE YOUR HERO
            </div>
            <div className="pixel-font text-xs" style={{ color: 'var(--pixel-yellow)' }}>
              BEGIN YOUR CODING ADVENTURE
            </div>
          </div>
          
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="pixel-font text-xs block mb-2" style={{ color: 'var(--pixel-white)' }}>
                  HERO NAME
                </label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="w-full p-3 pixel-font text-xs"
                  style={{
                    backgroundColor: 'var(--pixel-gray)',
                    border: '2px solid var(--pixel-black)',
                    color: 'var(--pixel-white)',
                    outline: 'none'
                  }}
                  placeholder="CHOOSE NAME"
                />
              </div>
              
              <div>
                <label className="pixel-font text-xs block mb-2" style={{ color: 'var(--pixel-white)' }}>
                  EMAIL SCROLL
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full p-3 pixel-font text-xs"
                  style={{
                    backgroundColor: 'var(--pixel-gray)',
                    border: '2px solid var(--pixel-black)',
                    color: 'var(--pixel-white)',
                    outline: 'none'
                  }}
                  placeholder="YOUR@EMAIL.COM"
                />
              </div>
              
              <div>
                <label className="pixel-font text-xs block mb-2" style={{ color: 'var(--pixel-white)' }}>
                  SECRET CODE
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full p-3 pixel-font text-xs"
                  style={{
                    backgroundColor: 'var(--pixel-gray)',
                    border: '2px solid var(--pixel-black)',
                    color: 'var(--pixel-white)',
                    outline: 'none'
                  }}
                  placeholder="MIN 6 CHARS"
                />
              </div>
              
              <div>
                <label className="pixel-font text-xs block mb-2" style={{ color: 'var(--pixel-white)' }}>
                  CONFIRM CODE
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full p-3 pixel-font text-xs"
                  style={{
                    backgroundColor: 'var(--pixel-gray)',
                    border: '2px solid var(--pixel-black)',
                    color: 'var(--pixel-white)',
                    outline: 'none'
                  }}
                  placeholder="REPEAT CODE"
                />
              </div>
            </div>
            
            {/* Character selection preview */}
            <div className="pixel-dialog">
              <p className="pixel-font text-xs mb-3" style={{ color: 'var(--pixel-cyan)' }}>
                SELECT YOUR CLASS:
              </p>
              <div className="grid grid-cols-3 gap-2">
                {['WARRIOR', 'MAGE', 'ROGUE'].map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    className="pixel-btn text-xs p-2"
                    style={{
                      fontSize: '8px',
                      backgroundColor: selectedAvatar.outfit === cls.toLowerCase() ? 'var(--pixel-purple)' : 'var(--pixel-gray)'
                    }}
                    onClick={() => setSelectedAvatar({...selectedAvatar, outfit: cls.toLowerCase()})}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Action buttons */}
            <div className="space-y-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="pixel-btn pixel-btn-primary w-full"
                style={{ fontSize: '10px' }}
              >
                {loading ? 'CREATING HERO...' : 'CREATE HERO'}
              </button>
              
              <div className="pixel-dialog text-center">
                <p className="pixel-font text-xs" style={{ color: 'var(--pixel-light-gray)' }}>
                  ALREADY A HERO?
                </p>
                <Link
                  to="/login"
                  className="pixel-font text-xs"
                  style={{ color: 'var(--pixel-cyan)' }}
                >
                  ← BACK TO LOGIN
                </Link>
              </div>
            </div>
          </form>
          
          {/* Game info */}
          <div className="pixel-dialog mt-6">
            <p className="pixel-font text-xs mb-2" style={{ color: 'var(--pixel-yellow)' }}>
              FEATURES:
            </p>
            <ul className="space-y-1">
              <li className="pixel-font" style={{ fontSize: '6px', color: 'var(--pixel-white)' }}>
                ▸ COMPLETE CODING CHALLENGES
              </li>
              <li className="pixel-font" style={{ fontSize: '6px', color: 'var(--pixel-white)' }}>
                ▸ BATTLE IN DUNGEONS
              </li>
              <li className="pixel-font" style={{ fontSize: '6px', color: 'var(--pixel-white)' }}>
                ▸ COLLECT EPIC LOOT
              </li>
              <li className="pixel-font" style={{ fontSize: '6px', color: 'var(--pixel-white)' }}>
                ▸ LEVEL UP YOUR SKILLS
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PixelRegister;