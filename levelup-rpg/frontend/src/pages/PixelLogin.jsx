import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import '../styles/pixel-rpg.css';

function PixelLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);

  // Running avatars animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    
    // Avatar configurations
    const avatars = [
      { x: -32, speed: 2, skin: '#ffdbac', hair: '#6b4423', outfit: '#4169e1' },
      { x: -96, speed: 1.8, skin: '#f1c27d', hair: '#1a1a1a', outfit: '#8b4513' },
      { x: -160, speed: 2.2, skin: '#c68642', hair: '#ffd700', outfit: '#4b0082' },
      { x: -224, speed: 1.5, skin: '#ffd5e5', hair: '#b22222', outfit: '#2f4f4f' },
      { x: -288, speed: 2.5, skin: '#ffdbac', hair: '#8b008b', outfit: '#cd853f' },
    ];
    
    let frame = 0;
    
    const drawPixelAvatar = (x, y, config, runFrame) => {
      const pixelSize = 2;
      
      // Running animation frames
      const legOffset = Math.sin(runFrame * 0.3) * 2;
      const armSwing = Math.sin(runFrame * 0.3) * 3;
      const bobOffset = Math.abs(Math.sin(runFrame * 0.3)) * 1;
      
      // Shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(x - 8, y + 30, 32, 4);
      
      // Head
      ctx.fillStyle = config.skin;
      for (let py = 0; py < 6; py++) {
        for (let px = 0; px < 6; px++) {
          ctx.fillRect(x + 5 + px * pixelSize, y - bobOffset + py * pixelSize, pixelSize, pixelSize);
        }
      }
      
      // Hair
      ctx.fillStyle = config.hair;
      const hairPattern = [
        [0,1,1,1,1,0],
        [1,1,1,1,1,1],
        [1,0,0,0,0,1]
      ];
      hairPattern.forEach((row, py) => {
        row.forEach((pixel, px) => {
          if (pixel) {
            ctx.fillRect(x + 2 + px * pixelSize, y - bobOffset - 4 + py * pixelSize, pixelSize, pixelSize);
          }
        });
      });
      
      // Eyes (blinking)
      ctx.fillStyle = '#000000';
      if (frame % 100 > 5) {
        ctx.fillRect(x + 7, y - bobOffset + 4, 2, 2);
        ctx.fillRect(x + 11, y - bobOffset + 4, 2, 2);
      }
      
      // Body
      ctx.fillStyle = config.outfit;
      for (let py = 0; py < 8; py++) {
        for (let px = 0; px < 8; px++) {
          if (py < 6) {
            ctx.fillRect(x + 4 + px * pixelSize, y - bobOffset + 12 + py * pixelSize, pixelSize, pixelSize);
          }
        }
      }
      
      // Arms (animated)
      ctx.fillStyle = config.skin;
      // Left arm
      ctx.fillRect(x + 2 - armSwing/2, y - bobOffset + 14, 2, 8);
      // Right arm
      ctx.fillRect(x + 18 + armSwing/2, y - bobOffset + 14, 2, 8);
      
      // Legs (animated running)
      ctx.fillStyle = '#3b3b3b'; // Pants
      // Left leg
      ctx.fillRect(x + 6 + legOffset, y + 24, 4, 6);
      // Right leg
      ctx.fillRect(x + 12 - legOffset, y + 24, 4, 6);
      
      // Shoes
      ctx.fillStyle = '#4a4a4a';
      ctx.fillRect(x + 6 + legOffset, y + 30, 4, 2);
      ctx.fillRect(x + 12 - legOffset, y + 30, 4, 2);
    };
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Background gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#1a1a2e');
      gradient.addColorStop(1, '#0f0f0f');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Ground line
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
      
      // Draw running avatars
      avatars.forEach((avatar, index) => {
        avatar.x += avatar.speed;
        
        // Reset position when off screen
        if (avatar.x > canvas.width + 32) {
          avatar.x = -64;
        }
        
        drawPixelAvatar(avatar.x, canvas.height - 52, avatar, frame + index * 20);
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
    
    if (!formData.username || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }
    
    setLoading(true);
    try {
      await login(formData.username, formData.password);
      toast.success('Welcome back, coder!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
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
      
      {/* Login form */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="pixel-window" style={{ maxWidth: '400px', width: '100%' }}>
          <div className="pixel-window-title text-center">
            LEVELUP CODER - LOGIN
          </div>
          
          {/* Logo */}
          <div className="text-center mb-6">
            <div className="inline-block">
              <div className="pixel-font text-lg mb-2" style={{ color: 'var(--pixel-cyan)' }}>
                LEVEL UP
              </div>
              <div className="pixel-font text-xs" style={{ color: 'var(--pixel-yellow)' }}>
                BECOME A CODING HERO
              </div>
            </div>
          </div>
          
          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="pixel-font text-xs block mb-2" style={{ color: 'var(--pixel-white)' }}>
                USERNAME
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
                placeholder="ENTER USERNAME"
              />
            </div>
            
            <div>
              <label className="pixel-font text-xs block mb-2" style={{ color: 'var(--pixel-white)' }}>
                PASSWORD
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
                placeholder="ENTER PASSWORD"
              />
            </div>
            
            {/* Action buttons */}
            <div className="space-y-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="pixel-btn pixel-btn-primary w-full"
                style={{ fontSize: '10px' }}
              >
                {loading ? 'LOADING...' : 'START GAME'}
              </button>
              
              <div className="pixel-dialog text-center">
                <p className="pixel-font text-xs" style={{ color: 'var(--pixel-light-gray)' }}>
                  NEW PLAYER?
                </p>
                <Link
                  to="/register"
                  className="pixel-font text-xs"
                  style={{ color: 'var(--pixel-cyan)' }}
                >
                  CREATE ACCOUNT →
                </Link>
              </div>
            </div>
          </form>
          
          {/* Game tips */}
          <div className="pixel-dialog mt-6">
            <p className="pixel-font text-xs" style={{ color: 'var(--pixel-yellow)' }}>
              TIP: COMPLETE DAILY QUESTS TO EARN XP!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PixelLogin;