import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { useGameStore } from '../stores/gameStore';
import { Howl } from 'howler';

// Sound effects
const sounds = {
  levelUp: new Howl({ src: ['/sounds/levelup.mp3'], volume: 0.5 }),
  coin: new Howl({ src: ['/sounds/coin.mp3'], volume: 0.3 }),
  achievement: new Howl({ src: ['/sounds/achievement.mp3'], volume: 0.4 }),
  click: new Howl({ src: ['/sounds/click.mp3'], volume: 0.2 }),
};

export function GameButton({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'md', 
  disabled = false,
  className = '',
  glowing = false 
}) {
  const buttonRef = useRef();
  const { soundEnabled } = useGameStore();
  
  const handleClick = (e) => {
    if (disabled) return;
    
    // Play sound
    if (soundEnabled && sounds.click) {
      sounds.click.play();
    }
    
    // Create ripple effect
    const button = buttonRef.current;
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');
    
    button.appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 600);
    
    // Animate button
    gsap.to(button, {
      scale: 0.95,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      ease: "power2.inOut"
    });
    
    if (onClick) onClick(e);
  };
  
  const variants = {
    primary: 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700',
    secondary: 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800',
    success: 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700',
    danger: 'bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700',
    gold: 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600',
  };
  
  const sizes = {
    sm: 'px-3 py-1 text-sm',
    md: 'px-4 py-2',
    lg: 'px-6 py-3 text-lg',
  };
  
  return (
    <button
      ref={buttonRef}
      onClick={handleClick}
      disabled={disabled}
      className={`
        relative overflow-hidden transform transition-all duration-200
        ${variants[variant]}
        ${sizes[size]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}
        ${glowing ? 'animate-pulse-glow' : ''}
        rounded-lg font-bold text-white shadow-lg
        ${className}
      `}
      style={{ position: 'relative' }}
    >
      {children}
      {glowing && (
        <span className="absolute inset-0 rounded-lg animate-ping bg-white opacity-20"></span>
      )}
      <style jsx>{`
        .ripple {
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.6);
          transform: scale(0);
          animation: ripple-animation 0.6s ease-out;
          pointer-events: none;
        }
        
        @keyframes ripple-animation {
          to {
            transform: scale(4);
            opacity: 0;
          }
        }
      `}</style>
    </button>
  );
}

export function GameCard({ 
  children, 
  className = '', 
  glowing = false,
  rarity = 'common',
  hoverable = true 
}) {
  const cardRef = useRef();
  
  useEffect(() => {
    if (hoverable) {
      const card = cardRef.current;
      
      const handleMouseMove = (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 10;
        const rotateY = (centerX - x) / 10;
        
        gsap.to(card, {
          rotationX: rotateX,
          rotationY: rotateY,
          duration: 0.3,
          ease: "power2.out",
          transformPerspective: 1000,
        });
      };
      
      const handleMouseLeave = () => {
        gsap.to(card, {
          rotationX: 0,
          rotationY: 0,
          duration: 0.5,
          ease: "power2.out"
        });
      };
      
      card.addEventListener('mousemove', handleMouseMove);
      card.addEventListener('mouseleave', handleMouseLeave);
      
      return () => {
        card.removeEventListener('mousemove', handleMouseMove);
        card.removeEventListener('mouseleave', handleMouseLeave);
      };
    }
  }, [hoverable]);
  
  const rarityColors = {
    common: 'border-gray-600 bg-gradient-to-br from-gray-800 to-gray-900',
    uncommon: 'border-green-600 bg-gradient-to-br from-green-900 to-gray-900',
    rare: 'border-blue-600 bg-gradient-to-br from-blue-900 to-gray-900',
    epic: 'border-purple-600 bg-gradient-to-br from-purple-900 to-gray-900',
    legendary: 'border-yellow-500 bg-gradient-to-br from-yellow-900 to-orange-900 animate-pulse',
  };
  
  return (
    <div
      ref={cardRef}
      className={`
        relative rounded-xl border-2 p-6 shadow-2xl
        ${rarityColors[rarity]}
        ${hoverable ? 'hover:shadow-3xl transition-shadow duration-300' : ''}
        ${glowing ? 'animate-pulse-glow' : ''}
        ${className}
      `}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
      {rarity === 'legendary' && (
        <div className="absolute inset-0 rounded-xl opacity-30">
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-400 animate-gradient-x"></div>
        </div>
      )}
    </div>
  );
}

export function HealthBar({ current, max, className = '', showText = true }) {
  const percentage = (current / max) * 100;
  const barRef = useRef();
  
  useEffect(() => {
    gsap.to(barRef.current, {
      width: `${percentage}%`,
      duration: 0.5,
      ease: "power2.out"
    });
  }, [percentage]);
  
  return (
    <div className={`relative ${className}`}>
      <div className="w-full h-6 bg-gray-800 rounded-full border-2 border-gray-700 overflow-hidden">
        <div
          ref={barRef}
          className="h-full bg-gradient-to-r from-red-600 to-red-500 rounded-full transition-all duration-300"
          style={{ width: `${percentage}%` }}
        >
          <div className="h-full bg-gradient-to-t from-transparent to-white/20"></div>
        </div>
      </div>
      {showText && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold text-white drop-shadow-lg">
            {current} / {max}
          </span>
        </div>
      )}
    </div>
  );
}

export function ExperienceBar({ current, max, level, className = '' }) {
  const percentage = (current / max) * 100;
  const barRef = useRef();
  
  useEffect(() => {
    gsap.to(barRef.current, {
      width: `${percentage}%`,
      duration: 0.5,
      ease: "power2.out"
    });
  }, [percentage]);
  
  return (
    <div className={`relative ${className}`}>
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full border-2 border-purple-400">
          <span className="text-white font-bold text-lg">{level}</span>
        </div>
        <div className="flex-1">
          <div className="w-full h-4 bg-gray-800 rounded-full border border-gray-700 overflow-hidden">
            <div
              ref={barRef}
              className="h-full bg-gradient-to-r from-purple-600 to-blue-600 rounded-full relative"
              style={{ width: `${percentage}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/30"></div>
              <div className="absolute right-0 top-0 bottom-0 w-2 bg-white/50 animate-pulse"></div>
            </div>
          </div>
          <div className="flex justify-between mt-1 text-xs text-gray-400">
            <span>{current} XP</span>
            <span>{max} XP</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function NotificationPopup() {
  const { notifications, removeNotification } = useGameStore();
  
  return (
    <div className="fixed top-20 right-4 z-50 space-y-2">
      <AnimatePresence>
        {notifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="bg-gradient-to-r from-purple-900 to-blue-900 border-2 border-purple-500 rounded-lg p-4 shadow-2xl min-w-[300px]"
          >
            <div className="flex items-start gap-3">
              <div className="text-2xl">{notification.icon || '🔔'}</div>
              <div className="flex-1">
                <h4 className="font-bold text-white">{notification.title}</h4>
                <p className="text-sm text-gray-300 mt-1">{notification.message}</p>
              </div>
              <button
                onClick={() => removeNotification(notification.id)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            
            {notification.type === 'achievement' && (
              <div className="mt-3 flex gap-2">
                <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded">
                  +100 XP
                </span>
                <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">
                  +50 Coins
                </span>
              </div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function ParticleEffect({ type = 'sparkle', color = '#FFD700', count = 10 }) {
  const particles = Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100 - 50,
    y: Math.random() * 100 - 50,
    size: Math.random() * 10 + 5,
    duration: Math.random() * 2 + 1,
    delay: Math.random() * 0.5,
  }));
  
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute"
          style={{
            left: '50%',
            top: '50%',
            width: particle.size,
            height: particle.size,
            backgroundColor: color,
            borderRadius: type === 'sparkle' ? '50%' : '0',
            boxShadow: `0 0 ${particle.size}px ${color}`,
          }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
          animate={{
            x: particle.x,
            y: particle.y,
            opacity: [0, 1, 0],
            scale: [0, 1, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: "easeOut"
          }}
        />
      ))}
    </div>
  );
}

export default {
  GameButton,
  GameCard,
  HealthBar,
  ExperienceBar,
  NotificationPopup,
  ParticleEffect,
};