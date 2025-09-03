import { useState, useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { gameService } from '../services/api';
import toast from 'react-hot-toast';
import '../styles/pixel-rpg.css';

// Real coding languages and their XP values
const LANGUAGES = {
  javascript: { name: 'JavaScript', xp: 10, color: '#f7df1e' },
  python: { name: 'Python', xp: 10, color: '#3776ab' },
  typescript: { name: 'TypeScript', xp: 12, color: '#3178c6' },
  react: { name: 'React', xp: 15, color: '#61dafb' },
  java: { name: 'Java', xp: 12, color: '#007396' },
  cpp: { name: 'C++', xp: 15, color: '#00599c' },
  rust: { name: 'Rust', xp: 20, color: '#dea584' },
  go: { name: 'Go', xp: 18, color: '#00add8' }
};

// Coding achievements
const ACHIEVEMENTS = {
  firstLine: { name: 'FIRST LINE', desc: 'Write your first line of code', xp: 50, icon: '🎯' },
  hundredLines: { name: 'CENTURY', desc: 'Write 100 lines of code', xp: 100, icon: '💯' },
  thousandLines: { name: 'KILO CODER', desc: 'Write 1000 lines of code', xp: 500, icon: '🏆' },
  hourCoding: { name: 'FOCUSED', desc: 'Code for 1 hour straight', xp: 200, icon: '⏰' },
  debugMaster: { name: 'DEBUG MASTER', desc: 'Fix 10 errors', xp: 300, icon: '🐛' },
  speedCoder: { name: 'SPEED DEMON', desc: '50+ WPM coding speed', xp: 250, icon: '⚡' }
};

function PixelCodingMode() {
  const { t } = useTranslation();
  const { profile, fetchProfile } = useOutletContext();
  const canvasRef = useRef(null);
  const codeEditorRef = useRef(null);
  const animationRef = useRef(null);
  
  const [code, setCode] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    lines: 0,
    characters: 0,
    time: 0,
    xpEarned: 0,
    errors: 0,
    wpm: 0
  });
  const [sessionActive, setSessionActive] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [comboPower, setComboPower] = useState(0);
  const [particles, setParticles] = useState([]);
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);

  // Real-time typing animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    
    let frame = 0;
    const codeLines = [];
    
    const drawCodingInterface = () => {
      // Background - Terminal style
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Grid pattern
      ctx.strokeStyle = 'rgba(0, 255, 0, 0.05)';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let i = 0; i < canvas.height; i += 20) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }
      
      // Language indicator
      const lang = LANGUAGES[selectedLanguage];
      ctx.fillStyle = lang.color;
      ctx.fillRect(10, 10, 150, 30);
      ctx.fillStyle = '#000';
      ctx.font = 'bold 12px "Press Start 2P"';
      ctx.fillText(lang.name, 20, 30);
      
      // XP Bar
      const xpBarWidth = 300;
      const xpProgress = (sessionStats.xpEarned % 100) / 100;
      ctx.fillStyle = '#333';
      ctx.fillRect(canvas.width - xpBarWidth - 10, 10, xpBarWidth, 20);
      ctx.fillStyle = '#00ff00';
      ctx.fillRect(canvas.width - xpBarWidth - 10, 10, xpBarWidth * xpProgress, 20);
      ctx.strokeStyle = '#0f0';
      ctx.strokeRect(canvas.width - xpBarWidth - 10, 10, xpBarWidth, 20);
      ctx.fillStyle = '#fff';
      ctx.font = '10px "Press Start 2P"';
      ctx.fillText(`XP: ${sessionStats.xpEarned}`, canvas.width - xpBarWidth + 10, 25);
      
      // Combo Power Meter
      if (comboPower > 0) {
        const comboColors = ['#00ff00', '#ffff00', '#ff8800', '#ff0000'];
        const colorIndex = Math.min(Math.floor(comboPower / 25), 3);
        ctx.fillStyle = comboColors[colorIndex];
        ctx.fillRect(10, 50, comboPower * 2, 10);
        ctx.strokeStyle = comboColors[colorIndex];
        ctx.strokeRect(10, 50, 200, 10);
        ctx.fillStyle = '#fff';
        ctx.font = '8px "Press Start 2P"';
        ctx.fillText(`COMBO x${Math.floor(comboPower / 10)}`, 220, 59);
      }
      
      // Animated typing indicator
      if (isTyping) {
        const typingAnim = Math.sin(frame * 0.1) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(0, 255, 0, ${typingAnim})`;
        ctx.fillRect(10, canvas.height - 30, 20, 20);
        ctx.fillStyle = '#0f0';
        ctx.font = '10px "Press Start 2P"';
        ctx.fillText('TYPING...', 40, canvas.height - 15);
      }
      
      // Floating code particles
      if (isTyping && Math.random() < 0.3) {
        particles.push({
          x: Math.random() * canvas.width,
          y: canvas.height,
          vy: -Math.random() * 2 - 1,
          vx: (Math.random() - 0.5) * 2,
          char: String.fromCharCode(65 + Math.floor(Math.random() * 26)),
          life: 100,
          color: lang.color
        });
      }
      
      // Update and draw particles
      ctx.font = '12px monospace';
      setParticles(prev => prev.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        
        if (p.life <= 0 || p.y < 0) return false;
        
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / 100;
        ctx.fillText(p.char, p.x, p.y);
        ctx.globalAlpha = 1;
        
        return true;
      }));
      
      // Stats display
      ctx.fillStyle = '#0f0';
      ctx.font = '10px "Press Start 2P"';
      const stats = [
        `LINES: ${sessionStats.lines}`,
        `CHARS: ${sessionStats.characters}`,
        `WPM: ${sessionStats.wpm}`,
        `TIME: ${Math.floor(sessionStats.time / 60)}:${(sessionStats.time % 60).toString().padStart(2, '0')}`
      ];
      
      stats.forEach((stat, i) => {
        ctx.fillText(stat, 10, 100 + i * 20);
      });
      
      // Achievement popup
      if (unlockedAchievements.length > 0) {
        const achievement = unlockedAchievements[0];
        const popupY = 100 + Math.sin(frame * 0.1) * 5;
        
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(canvas.width / 2 - 150, popupY, 300, 60);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.strokeRect(canvas.width / 2 - 150, popupY, 300, 60);
        
        ctx.fillStyle = '#000';
        ctx.font = 'bold 12px "Press Start 2P"';
        ctx.fillText('ACHIEVEMENT UNLOCKED!', canvas.width / 2 - 120, popupY + 20);
        ctx.font = '10px "Press Start 2P"';
        ctx.fillText(achievement.name, canvas.width / 2 - 120, popupY + 40);
        ctx.fillText(`+${achievement.xp} XP`, canvas.width / 2 + 80, popupY + 40);
      }
    };
    
    const animate = () => {
      drawCodingInterface();
      frame++;
      
      // Update combo power decay
      if (!isTyping && comboPower > 0) {
        setComboPower(prev => Math.max(0, prev - 0.5));
      }
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [selectedLanguage, isTyping, sessionStats, comboPower, unlockedAchievements]);

  // Session timer
  useEffect(() => {
    if (!sessionActive) return;
    
    const interval = setInterval(() => {
      const now = Date.now();
      const timeDiff = (now - lastActivity) / 1000;
      
      // Auto-pause after 30 seconds of inactivity
      if (timeDiff > 30) {
        setIsTyping(false);
        setComboPower(0);
      } else {
        setSessionStats(prev => ({
          ...prev,
          time: Math.floor((now - startTime) / 1000)
        }));
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [sessionActive, startTime, lastActivity]);

  const handleCodeChange = (e) => {
    const newCode = e.target.value;
    const oldLines = code.split('\n').length;
    const newLines = newCode.split('\n').length;
    
    setCode(newCode);
    setLastActivity(Date.now());
    
    if (!sessionActive) {
      setSessionActive(true);
      setStartTime(Date.now());
    }
    
    setIsTyping(true);
    
    // Calculate typing speed
    const words = newCode.split(/\s+/).length;
    const minutes = sessionStats.time / 60 || 1;
    const wpm = Math.round(words / minutes);
    
    // Update stats
    setSessionStats(prev => ({
      ...prev,
      lines: newLines,
      characters: newCode.length,
      wpm: wpm,
      xpEarned: prev.xpEarned + (newCode.length > code.length ? 1 : 0)
    }));
    
    // Update combo
    if (newCode.length > code.length) {
      setComboPower(prev => Math.min(100, prev + 2));
    }
    
    // Check for achievements
    checkAchievements(newLines, newCode.length, wpm);
    
    // Line completion bonus
    if (newLines > oldLines) {
      const langXP = LANGUAGES[selectedLanguage].xp;
      const comboMultiplier = 1 + (comboPower / 100);
      const xpGained = Math.floor(langXP * comboMultiplier);
      
      setSessionStats(prev => ({
        ...prev,
        xpEarned: prev.xpEarned + xpGained
      }));
      
      // Visual feedback
      toast.success(`+${xpGained} XP`, {
        duration: 1000,
        position: 'bottom-right',
        style: {
          background: '#0f0',
          color: '#000',
          fontFamily: 'Press Start 2P',
          fontSize: '10px'
        }
      });
    }
    
    // Stop typing after delay
    clearTimeout(window.typingTimeout);
    window.typingTimeout = setTimeout(() => {
      setIsTyping(false);
    }, 1000);
  };

  const checkAchievements = (lines, chars, wpm) => {
    const achievements = [];
    
    if (lines === 1 && !unlockedAchievements.find(a => a.id === 'firstLine')) {
      achievements.push({ ...ACHIEVEMENTS.firstLine, id: 'firstLine' });
    }
    if (lines >= 100 && !unlockedAchievements.find(a => a.id === 'hundredLines')) {
      achievements.push({ ...ACHIEVEMENTS.hundredLines, id: 'hundredLines' });
    }
    if (lines >= 1000 && !unlockedAchievements.find(a => a.id === 'thousandLines')) {
      achievements.push({ ...ACHIEVEMENTS.thousandLines, id: 'thousandLines' });
    }
    if (sessionStats.time >= 3600 && !unlockedAchievements.find(a => a.id === 'hourCoding')) {
      achievements.push({ ...ACHIEVEMENTS.hourCoding, id: 'hourCoding' });
    }
    if (wpm >= 50 && !unlockedAchievements.find(a => a.id === 'speedCoder')) {
      achievements.push({ ...ACHIEVEMENTS.speedCoder, id: 'speedCoder' });
    }
    
    if (achievements.length > 0) {
      setUnlockedAchievements(prev => [...prev, ...achievements]);
      
      // Remove achievement popup after 3 seconds
      setTimeout(() => {
        setUnlockedAchievements(prev => prev.slice(1));
      }, 3000);
      
      // Add XP for achievements
      const totalXP = achievements.reduce((sum, a) => sum + a.xp, 0);
      setSessionStats(prev => ({
        ...prev,
        xpEarned: prev.xpEarned + totalXP
      }));
    }
  };

  const saveSession = async () => {
    if (sessionStats.xpEarned > 0) {
      try {
        await gameService.submitCodingSession({
          language: selectedLanguage,
          duration: sessionStats.time,
          lines_written: sessionStats.lines,
          xp_earned: sessionStats.xpEarned
        });
        
        toast.success(`Session saved! +${sessionStats.xpEarned} XP earned!`, {
          style: {
            background: '#4b0082',
            color: '#fff',
            fontFamily: 'Press Start 2P',
            fontSize: '10px'
          }
        });
        
        fetchProfile();
      } catch (error) {
        toast.error('Failed to save session');
      }
    }
  };

  const endSession = () => {
    saveSession();
    setSessionActive(false);
    setSessionStats({
      lines: 0,
      characters: 0,
      time: 0,
      xpEarned: 0,
      errors: 0,
      wpm: 0
    });
    setComboPower(0);
    setCode('');
  };

  return (
    <div className="p-4" style={{ backgroundColor: 'var(--pixel-dark-gray)' }}>
      <div className="pixel-window">
        <div className="pixel-window-title">CODING MODE - REAL-TIME XP</div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Code Editor */}
          <div className="lg:col-span-2">
            <div className="pixel-window">
              {/* Language Selector */}
              <div className="flex items-center gap-2 mb-4">
                <span className="pixel-font text-xs" style={{ color: 'var(--pixel-yellow)' }}>
                  LANGUAGE:
                </span>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="pixel-font text-xs p-2"
                  style={{
                    backgroundColor: 'var(--pixel-gray)',
                    color: 'var(--pixel-white)',
                    border: '2px solid var(--pixel-black)'
                  }}
                >
                  {Object.entries(LANGUAGES).map(([key, lang]) => (
                    <option key={key} value={key}>
                      {lang.name} (+{lang.xp} XP/LINE)
                    </option>
                  ))}
                </select>
              </div>
              
              {/* Code Editor Area */}
              <div style={{ position: 'relative' }}>
                <textarea
                  ref={codeEditorRef}
                  value={code}
                  onChange={handleCodeChange}
                  className="w-full p-4"
                  style={{
                    minHeight: '400px',
                    backgroundColor: '#0a0a0a',
                    color: '#0f0',
                    fontFamily: 'monospace',
                    fontSize: '14px',
                    border: '2px solid var(--pixel-black)',
                    resize: 'vertical',
                    outline: 'none'
                  }}
                  placeholder="// Start coding to earn XP!
// Each line of code gives you XP
// Build combos by typing continuously
// Complete achievements for bonus XP

function levelUp() {
  console.log('Let\'s code!');
}"
                  spellCheck={false}
                />
                
                {/* Line numbers */}
                <div
                  style={{
                    position: 'absolute',
                    left: '4px',
                    top: '4px',
                    color: '#666',
                    fontFamily: 'monospace',
                    fontSize: '14px',
                    userSelect: 'none',
                    pointerEvents: 'none'
                  }}
                >
                  {code.split('\n').map((_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-2 mt-4">
                <button
                  onClick={endSession}
                  className="pixel-btn pixel-btn-primary"
                  style={{ fontSize: '10px' }}
                >
                  END SESSION
                </button>
                <button
                  onClick={() => setCode('')}
                  className="pixel-btn"
                  style={{ fontSize: '10px' }}
                >
                  CLEAR
                </button>
                <button
                  onClick={saveSession}
                  className="pixel-btn pixel-btn-primary"
                  style={{ fontSize: '10px' }}
                >
                  SAVE PROGRESS
                </button>
              </div>
            </div>
            
            {/* Visual Feedback Canvas */}
            <div className="pixel-window mt-4">
              <canvas
                ref={canvasRef}
                width={800}
                height={200}
                className="w-full"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
          </div>
          
          {/* Stats & Achievements Panel */}
          <div className="lg:col-span-1">
            {/* Session Stats */}
            <div className="pixel-window mb-4">
              <h3 className="pixel-font text-xs mb-4" style={{ color: 'var(--pixel-yellow)' }}>
                SESSION STATS
              </h3>
              
              <div className="space-y-3">
                <div className="pixel-stat">
                  <span className="pixel-font" style={{ fontSize: '8px' }}>LINES</span>
                  <span className="pixel-stat-value">{sessionStats.lines}</span>
                </div>
                <div className="pixel-stat">
                  <span className="pixel-font" style={{ fontSize: '8px' }}>CHARACTERS</span>
                  <span className="pixel-stat-value">{sessionStats.characters}</span>
                </div>
                <div className="pixel-stat">
                  <span className="pixel-font" style={{ fontSize: '8px' }}>WPM</span>
                  <span className="pixel-stat-value">{sessionStats.wpm}</span>
                </div>
                <div className="pixel-stat">
                  <span className="pixel-font" style={{ fontSize: '8px' }}>SESSION XP</span>
                  <span className="pixel-stat-value" style={{ color: 'var(--pixel-green)' }}>
                    {sessionStats.xpEarned}
                  </span>
                </div>
                <div className="pixel-stat">
                  <span className="pixel-font" style={{ fontSize: '8px' }}>TIME</span>
                  <span className="pixel-stat-value">
                    {Math.floor(sessionStats.time / 60)}:{(sessionStats.time % 60).toString().padStart(2, '0')}
                  </span>
                </div>
                
                {/* Combo Meter */}
                <div>
                  <div className="pixel-font text-xs mb-2" style={{ color: 'var(--pixel-white)' }}>
                    COMBO POWER
                  </div>
                  <div className="pixel-bar">
                    <div 
                      className="pixel-bar-fill"
                      style={{ 
                        width: `${comboPower}%`,
                        background: comboPower > 75 ? 'var(--pixel-red)' : 
                                   comboPower > 50 ? 'var(--pixel-orange)' :
                                   comboPower > 25 ? 'var(--pixel-yellow)' : 
                                   'var(--pixel-green)'
                      }}
                    />
                    <span className="pixel-bar-text">x{Math.floor(comboPower / 10)}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Achievements */}
            <div className="pixel-window">
              <h3 className="pixel-font text-xs mb-4" style={{ color: 'var(--pixel-yellow)' }}>
                ACHIEVEMENTS
              </h3>
              
              <div className="space-y-2">
                {Object.entries(ACHIEVEMENTS).map(([key, achievement]) => {
                  const isUnlocked = unlockedAchievements.find(a => a.id === key);
                  return (
                    <div
                      key={key}
                      className="pixel-dialog p-2"
                      style={{
                        opacity: isUnlocked ? 1 : 0.5,
                        backgroundColor: isUnlocked ? 'var(--pixel-purple)' : 'var(--pixel-gray)'
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span style={{ fontSize: '16px' }}>{achievement.icon}</span>
                        <div className="flex-1">
                          <div className="pixel-font" style={{ fontSize: '8px', color: 'var(--pixel-white)' }}>
                            {achievement.name}
                          </div>
                          <div className="pixel-font" style={{ fontSize: '6px', color: 'var(--pixel-light-gray)' }}>
                            {achievement.desc}
                          </div>
                        </div>
                        <div className="pixel-font" style={{ fontSize: '8px', color: 'var(--pixel-yellow)' }}>
                          +{achievement.xp}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            {/* Tips */}
            <div className="pixel-dialog mt-4">
              <p className="pixel-font text-xs mb-2" style={{ color: 'var(--pixel-cyan)' }}>
                CODING TIPS:
              </p>
              <ul className="space-y-1">
                <li className="pixel-font" style={{ fontSize: '6px', color: 'var(--pixel-white)' }}>
                  ▸ TYPE CONTINUOUSLY FOR COMBOS
                </li>
                <li className="pixel-font" style={{ fontSize: '6px', color: 'var(--pixel-white)' }}>
                  ▸ HARDER LANGUAGES = MORE XP
                </li>
                <li className="pixel-font" style={{ fontSize: '6px', color: 'var(--pixel-white)' }}>
                  ▸ COMPLETE ACHIEVEMENTS
                </li>
                <li className="pixel-font" style={{ fontSize: '6px', color: 'var(--pixel-white)' }}>
                  ▸ MAINTAIN HIGH WPM
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PixelCodingMode;