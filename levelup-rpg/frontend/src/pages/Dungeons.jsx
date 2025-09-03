import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useOutletContext } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Cloud, Float } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { gameService } from '../services/api';
import { GameButton, GameCard, HealthBar, ParticleEffect } from '../components/GameUI';
import PixelAvatar from '../components/PixelAvatar';
import toast from 'react-hot-toast';
import {
  Swords, Shield, Heart, Zap, Star, Lock, 
  ChevronRight, Skull, Trophy, Clock, Target
} from 'lucide-react';

// Dungeon 3D Scene
function DungeonScene({ dungeon }) {
  return (
    <Canvas camera={{ position: [0, 5, 10], fov: 45 }}>
      <ambientLight intensity={0.2} />
      <pointLight position={[10, 10, 10]} intensity={0.5} />
      <pointLight position={[-10, 10, -10]} intensity={0.3} color="#8A2BE2" />
      
      <Stars radius={100} depth={50} count={1000} factor={4} />
      
      <Float speed={2} rotationIntensity={0.2}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2, 3, 2]} />
          <meshStandardMaterial 
            color={dungeon?.difficulty === 'HARD' ? '#8B0000' : '#4B0082'} 
            emissive={dungeon?.difficulty === 'HARD' ? '#FF0000' : '#8A2BE2'}
            emissiveIntensity={0.2}
          />
        </mesh>
      </Float>
      
      <Cloud
        opacity={0.5}
        speed={0.4}
        width={10}
        depth={1.5}
        segments={20}
      />
      
      <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.5} />
    </Canvas>
  );
}

// Battle Component
function BattleMode({ dungeon, onComplete, onExit }) {
  const { t } = useTranslation();
  const [playerHP, setPlayerHP] = useState(100);
  const [enemyHP, setEnemyHP] = useState(100);
  const [turn, setTurn] = useState('player');
  const [battleLog, setBattleLog] = useState([]);
  const [skills, setSkills] = useState([
    { id: 1, name: 'Attack', damage: 20, cooldown: 0, icon: '⚔️' },
    { id: 2, name: 'Magic Bolt', damage: 30, cooldown: 2, icon: '✨' },
    { id: 3, name: 'Heal', heal: 25, cooldown: 3, icon: '💚' },
    { id: 4, name: 'Critical Strike', damage: 45, cooldown: 4, icon: '💥' },
  ]);
  
  const battleRef = useRef();
  
  useEffect(() => {
    if (enemyHP <= 0) {
      handleVictory();
    } else if (playerHP <= 0) {
      handleDefeat();
    } else if (turn === 'enemy') {
      setTimeout(enemyTurn, 1000);
    }
  }, [playerHP, enemyHP, turn]);
  
  const useSkill = (skill) => {
    if (turn !== 'player' || skill.cooldown > 0) return;
    
    let message = '';
    if (skill.damage) {
      const damage = skill.damage + Math.floor(Math.random() * 10);
      setEnemyHP(prev => Math.max(0, prev - damage));
      message = `You used ${skill.name} for ${damage} damage!`;
      
      // Add hit effect
      gsap.to(battleRef.current, {
        x: 10,
        duration: 0.1,
        yoyo: true,
        repeat: 3,
        ease: "power2.inOut"
      });
    } else if (skill.heal) {
      setPlayerHP(prev => Math.min(100, prev + skill.heal));
      message = `You healed for ${skill.heal} HP!`;
    }
    
    setBattleLog(prev => [...prev, message]);
    
    // Set cooldown
    setSkills(prev => prev.map(s => 
      s.id === skill.id ? { ...s, cooldown: s.id === 1 ? 0 : s.id } : s
    ));
    
    setTurn('enemy');
  };
  
  const enemyTurn = () => {
    const damage = 15 + Math.floor(Math.random() * 15);
    setPlayerHP(prev => Math.max(0, prev - damage));
    setBattleLog(prev => [...prev, `Enemy attacks for ${damage} damage!`]);
    
    // Reduce cooldowns
    setSkills(prev => prev.map(s => ({
      ...s,
      cooldown: Math.max(0, s.cooldown - 1)
    })));
    
    setTurn('player');
  };
  
  const handleVictory = () => {
    toast.success('Victory! You cleared the challenge!');
    onComplete();
  };
  
  const handleDefeat = () => {
    toast.error('Defeated! Try again!');
    onExit();
  };
  
  return (
    <motion.div
      ref={battleRef}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
    >
      <div className="max-w-4xl w-full">
        <GameCard rarity="epic" className="relative">
          {/* Battle Arena */}
          <div className="grid grid-cols-2 gap-8 mb-6">
            {/* Player Side */}
            <div className="text-center">
              <h3 className="text-xl font-bold mb-2 text-green-400">You</h3>
              <HealthBar current={playerHP} max={100} className="mb-4" />
              <div className="relative inline-block">
                <PixelAvatar size={150} />
                {turn === 'player' && (
                  <div className="absolute -top-2 -right-2">
                    <div className="bg-green-500 text-white text-xs px-2 py-1 rounded animate-bounce">
                      Your Turn
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Enemy Side */}
            <div className="text-center">
              <h3 className="text-xl font-bold mb-2 text-red-400">Dungeon Guardian</h3>
              <HealthBar current={enemyHP} max={100} className="mb-4" />
              <div className="relative inline-block">
                <div className="w-[150px] h-[150px] bg-gradient-to-br from-red-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Skull className="w-20 h-20 text-white" />
                </div>
                {turn === 'enemy' && (
                  <div className="absolute -top-2 -right-2">
                    <div className="bg-red-500 text-white text-xs px-2 py-1 rounded animate-bounce">
                      Enemy Turn
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Skills */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            {skills.map((skill) => (
              <GameButton
                key={skill.id}
                onClick={() => useSkill(skill)}
                disabled={turn !== 'player' || skill.cooldown > 0}
                variant={skill.heal ? 'success' : 'danger'}
                className="relative"
              >
                <div className="flex flex-col items-center">
                  <span className="text-2xl mb-1">{skill.icon}</span>
                  <span className="text-xs">{skill.name}</span>
                  {skill.cooldown > 0 && (
                    <div className="absolute inset-0 bg-black/60 rounded-lg flex items-center justify-center">
                      <span className="text-white font-bold">{skill.cooldown}</span>
                    </div>
                  )}
                </div>
              </GameButton>
            ))}
          </div>
          
          {/* Battle Log */}
          <div className="bg-black/50 rounded-lg p-3 h-24 overflow-y-auto">
            <div className="space-y-1">
              {battleLog.slice(-4).map((log, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-sm text-gray-300"
                >
                  {log}
                </motion.div>
              ))}
            </div>
          </div>
          
          {/* Exit Button */}
          <button
            onClick={onExit}
            className="absolute top-4 right-4 text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </GameCard>
      </div>
    </motion.div>
  );
}

function Dungeons() {
  const { t } = useTranslation();
  const { profile } = useOutletContext();
  const [dungeons, setDungeons] = useState([]);
  const [selectedDungeon, setSelectedDungeon] = useState(null);
  const [inBattle, setInBattle] = useState(false);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchDungeons();
  }, []);
  
  const fetchDungeons = async () => {
    try {
      const response = await gameService.getDungeons(null, localStorage.getItem('language') || 'en');
      setDungeons(response.data);
    } catch (error) {
      // Use sample data
      setDungeons([
        {
          id: 1,
          name: 'Crystal Caverns',
          description: 'A mysterious cave filled with magical crystals',
          difficulty: 'EASY',
          required_level: 1,
          experience_reward: 500,
          coin_reward: 100,
          gem_reward: 5,
          is_completed: false,
          can_enter: true,
        },
        {
          id: 2,
          name: 'Shadow Fortress',
          description: 'Dark castle ruled by the Shadow Lord',
          difficulty: 'MEDIUM',
          required_level: 5,
          experience_reward: 1500,
          coin_reward: 300,
          gem_reward: 15,
          is_completed: false,
          can_enter: true,
        },
        {
          id: 3,
          name: 'Dragon\'s Lair',
          description: 'The ancient dragon\'s treasure vault',
          difficulty: 'HARD',
          required_level: 10,
          experience_reward: 3000,
          coin_reward: 800,
          gem_reward: 30,
          is_completed: false,
          can_enter: false,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };
  
  const enterDungeon = async (dungeon) => {
    if (!dungeon.can_enter) {
      toast.error(`Required Level: ${dungeon.required_level}`);
      return;
    }
    
    setSelectedDungeon(dungeon);
    setInBattle(true);
  };
  
  const handleBattleComplete = () => {
    toast.success(`Dungeon cleared! +${selectedDungeon.experience_reward} XP`);
    setInBattle(false);
    setSelectedDungeon(null);
    fetchDungeons();
  };
  
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'EASY': return 'text-green-400 border-green-400';
      case 'MEDIUM': return 'text-yellow-400 border-yellow-400';
      case 'HARD': return 'text-red-400 border-red-400';
      case 'EXTREME': return 'text-purple-400 border-purple-400';
      default: return 'text-gray-400 border-gray-400';
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          {t('dungeons')}
        </h1>
        <p className="text-gray-400">Challenge powerful enemies and earn epic rewards!</p>
      </motion.div>
      
      {/* 3D Preview */}
      {selectedDungeon && !inBattle && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="h-64 rounded-xl overflow-hidden border-2 border-purple-500"
        >
          <DungeonScene dungeon={selectedDungeon} />
        </motion.div>
      )}
      
      {/* Dungeon List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin text-4xl">⚔️</div>
          <p className="mt-4 text-gray-400">Loading dungeons...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {dungeons.map((dungeon, index) => (
            <motion.div
              key={dungeon.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GameCard
                rarity={
                  dungeon.difficulty === 'HARD' ? 'epic' :
                  dungeon.difficulty === 'MEDIUM' ? 'rare' : 'uncommon'
                }
                className={`relative ${!dungeon.can_enter ? 'opacity-60' : ''}`}
              >
                {/* Completion Badge */}
                {dungeon.is_completed && (
                  <div className="absolute -top-3 -right-3 bg-green-500 rounded-full p-2">
                    <Trophy className="w-5 h-5 text-white" />
                  </div>
                )}
                
                {/* Dungeon Image */}
                <div className="aspect-video bg-gradient-to-br from-purple-900 to-blue-900 rounded-lg mb-4 relative overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center">
                    {dungeon.can_enter ? (
                      <Swords className="w-16 h-16 text-white/30" />
                    ) : (
                      <Lock className="w-16 h-16 text-white/30" />
                    )}
                  </div>
                  <ParticleEffect type="sparkle" count={5} />
                </div>
                
                {/* Dungeon Info */}
                <h3 className="text-xl font-bold mb-2">{dungeon.name}</h3>
                <p className="text-sm text-gray-400 mb-3">{dungeon.description}</p>
                
                {/* Difficulty Badge */}
                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-xs px-2 py-1 border rounded ${getDifficultyColor(dungeon.difficulty)}`}>
                    {dungeon.difficulty}
                  </span>
                  <span className="text-xs text-gray-400">
                    Lv.{dungeon.required_level} Required
                  </span>
                </div>
                
                {/* Rewards */}
                <div className="grid grid-cols-3 gap-2 mb-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Zap className="w-4 h-4 text-purple-400" />
                    <span>{dungeon.experience_reward}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-400">🪙</span>
                    <span>{dungeon.coin_reward}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-cyan-400">💎</span>
                    <span>{dungeon.gem_reward}</span>
                  </div>
                </div>
                
                {/* Action Button */}
                <GameButton
                  onClick={() => enterDungeon(dungeon)}
                  variant={dungeon.can_enter ? 'primary' : 'secondary'}
                  disabled={!dungeon.can_enter}
                  className="w-full"
                  glowing={dungeon.can_enter && !dungeon.is_completed}
                >
                  {dungeon.is_completed ? 'Enter Again' : 
                   dungeon.can_enter ? 'Enter Dungeon' : 
                   `Unlock at Lv.${dungeon.required_level}`}
                </GameButton>
              </GameCard>
            </motion.div>
          ))}
        </div>
      )}
      
      {/* Battle Mode */}
      <AnimatePresence>
        {inBattle && selectedDungeon && (
          <BattleMode
            dungeon={selectedDungeon}
            onComplete={handleBattleComplete}
            onExit={() => setInBattle(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default Dungeons;