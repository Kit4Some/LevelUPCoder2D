import { useState, useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { gameService } from '../services/api';
import toast from 'react-hot-toast';
import '../styles/pixel-rpg.css';

// Real coding challenge dungeons
const DUNGEONS = {
  algorithm: {
    name: 'ALGORITHM FORTRESS',
    difficulty: 'MEDIUM',
    floors: 5,
    icon: '🏰',
    color: '#4169e1',
    challenges: [
      { name: 'Array Manipulation', type: 'array', xp: 100 },
      { name: 'String Processing', type: 'string', xp: 120 },
      { name: 'Sorting Algorithms', type: 'sort', xp: 150 },
      { name: 'Search Algorithms', type: 'search', xp: 150 },
      { name: 'Dynamic Programming', type: 'dp', xp: 200 }
    ]
  },
  dataStructure: {
    name: 'DATA STRUCTURE CAVERN',
    difficulty: 'HARD',
    floors: 7,
    icon: '⛰️',
    color: '#228b22',
    challenges: [
      { name: 'Linked Lists', type: 'linkedlist', xp: 130 },
      { name: 'Binary Trees', type: 'tree', xp: 160 },
      { name: 'Hash Tables', type: 'hash', xp: 140 },
      { name: 'Graphs', type: 'graph', xp: 180 },
      { name: 'Heaps', type: 'heap', xp: 170 },
      { name: 'Tries', type: 'trie', xp: 190 },
      { name: 'Advanced Trees', type: 'advanced', xp: 250 }
    ]
  },
  webDev: {
    name: 'WEB DEV TEMPLE',
    difficulty: 'EASY',
    floors: 4,
    icon: '⛩️',
    color: '#ff6b6b',
    challenges: [
      { name: 'HTML/CSS Basics', type: 'html', xp: 80 },
      { name: 'JavaScript DOM', type: 'dom', xp: 100 },
      { name: 'API Integration', type: 'api', xp: 120 },
      { name: 'React Components', type: 'react', xp: 140 }
    ]
  },
  database: {
    name: 'DATABASE DUNGEON',
    difficulty: 'MEDIUM',
    floors: 5,
    icon: '🗿',
    color: '#9370db',
    challenges: [
      { name: 'SQL Queries', type: 'sql', xp: 110 },
      { name: 'Joins & Relations', type: 'joins', xp: 130 },
      { name: 'Indexing', type: 'index', xp: 140 },
      { name: 'Transactions', type: 'transaction', xp: 150 },
      { name: 'NoSQL', type: 'nosql', xp: 160 }
    ]
  },
  security: {
    name: 'SECURITY CRYPT',
    difficulty: 'EXPERT',
    floors: 6,
    icon: '🔒',
    color: '#dc143c',
    challenges: [
      { name: 'Encryption', type: 'crypto', xp: 170 },
      { name: 'Authentication', type: 'auth', xp: 180 },
      { name: 'XSS Prevention', type: 'xss', xp: 190 },
      { name: 'SQL Injection', type: 'sqli', xp: 200 },
      { name: 'CSRF Protection', type: 'csrf', xp: 210 },
      { name: 'Security Headers', type: 'headers', xp: 220 }
    ]
  }
};

// Challenge templates with real coding problems
const CHALLENGE_TEMPLATES = {
  array: {
    title: 'Array Challenge',
    description: 'Find the maximum sum of a contiguous subarray',
    starter: `function maxSubarraySum(arr) {
  // Your code here
  
}`,
    tests: [
      { input: [1, 2, 3, 4, 5], expected: 15 },
      { input: [-1, -2, -3], expected: -1 },
      { input: [5, -3, 5], expected: 7 }
    ]
  },
  string: {
    title: 'String Challenge',
    description: 'Check if a string is a palindrome',
    starter: `function isPalindrome(str) {
  // Your code here
  
}`,
    tests: [
      { input: 'racecar', expected: true },
      { input: 'hello', expected: false },
      { input: 'A man a plan a canal Panama', expected: true }
    ]
  },
  sort: {
    title: 'Sorting Challenge',
    description: 'Implement quicksort algorithm',
    starter: `function quickSort(arr) {
  // Your code here
  
}`,
    tests: [
      { input: [3, 1, 4, 1, 5], expected: [1, 1, 3, 4, 5] },
      { input: [5, 4, 3, 2, 1], expected: [1, 2, 3, 4, 5] }
    ]
  }
};

function PixelDungeons() {
  const { t } = useTranslation();
  const { profile } = useOutletContext();
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  
  const [selectedDungeon, setSelectedDungeon] = useState(null);
  const [currentFloor, setCurrentFloor] = useState(1);
  const [currentChallenge, setCurrentChallenge] = useState(null);
  const [code, setCode] = useState('');
  const [testResults, setTestResults] = useState([]);
  const [dungeonProgress, setDungeonProgress] = useState({});
  const [heroPosition, setHeroPosition] = useState({ x: 50, y: 200 });
  const [enemies, setEnemies] = useState([]);
  const [battleActive, setBattleActive] = useState(false);
  const [heroHP, setHeroHP] = useState(100);

  // Dungeon visualization
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    
    let frame = 0;
    
    const drawDungeon = () => {
      // Clear canvas
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      if (!selectedDungeon) {
        // Draw dungeon selection screen
        ctx.fillStyle = '#2a2a2a';
        const dungeonKeys = Object.keys(DUNGEONS);
        const cols = 3;
        const cardWidth = 200;
        const cardHeight = 150;
        const spacing = 20;
        
        dungeonKeys.forEach((key, index) => {
          const dungeon = DUNGEONS[key];
          const col = index % cols;
          const row = Math.floor(index / cols);
          const x = 50 + col * (cardWidth + spacing);
          const y = 50 + row * (cardHeight + spacing);
          
          // Dungeon card
          ctx.fillStyle = dungeon.color;
          ctx.globalAlpha = 0.3;
          ctx.fillRect(x, y, cardWidth, cardHeight);
          ctx.globalAlpha = 1;
          
          ctx.strokeStyle = dungeon.color;
          ctx.lineWidth = 3;
          ctx.strokeRect(x, y, cardWidth, cardHeight);
          
          // Icon
          ctx.font = '40px sans-serif';
          ctx.fillText(dungeon.icon, x + 80, y + 50);
          
          // Name
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 12px "Press Start 2P"';
          ctx.fillText(dungeon.name, x + 10, y + 80);
          
          // Difficulty
          ctx.font = '10px "Press Start 2P"';
          const diffColor = dungeon.difficulty === 'EASY' ? '#00ff00' :
                           dungeon.difficulty === 'MEDIUM' ? '#ffff00' :
                           dungeon.difficulty === 'HARD' ? '#ff8800' : '#ff0000';
          ctx.fillStyle = diffColor;
          ctx.fillText(dungeon.difficulty, x + 10, y + 100);
          
          // Floors
          ctx.fillStyle = '#aaa';
          ctx.font = '8px "Press Start 2P"';
          ctx.fillText(`${dungeon.floors} FLOORS`, x + 10, y + 120);
          
          // Progress bar
          const progress = dungeonProgress[key] || 0;
          ctx.fillStyle = '#333';
          ctx.fillRect(x + 10, y + 130, cardWidth - 20, 10);
          ctx.fillStyle = '#00ff00';
          ctx.fillRect(x + 10, y + 130, (cardWidth - 20) * progress, 10);
        });
      } else {
        // Draw active dungeon
        const dungeon = DUNGEONS[selectedDungeon];
        
        // Dungeon background pattern
        ctx.fillStyle = dungeon.color;
        ctx.globalAlpha = 0.1;
        for (let x = 0; x < canvas.width; x += 40) {
          for (let y = 0; y < canvas.height; y += 40) {
            if ((x + y) % 80 === 0) {
              ctx.fillRect(x, y, 40, 40);
            }
          }
        }
        ctx.globalAlpha = 1;
        
        // Floor indicator
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px "Press Start 2P"';
        ctx.fillText(`FLOOR ${currentFloor}/${dungeon.floors}`, 20, 30);
        
        // Draw dungeon path
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();
        
        // Draw floor tiles
        for (let x = 0; x < canvas.width; x += 30) {
          ctx.strokeStyle = '#444';
          ctx.strokeRect(x, canvas.height / 2 - 20, 30, 40);
        }
        
        // Draw hero
        const bobOffset = Math.sin(frame * 0.1) * 2;
        ctx.fillStyle = '#4169e1';
        ctx.fillRect(heroPosition.x - 10, heroPosition.y - 30 + bobOffset, 20, 30);
        
        // Hero details
        ctx.fillStyle = '#ffdbac';
        ctx.fillRect(heroPosition.x - 8, heroPosition.y - 28 + bobOffset, 16, 10);
        ctx.fillStyle = '#000';
        ctx.fillRect(heroPosition.x - 5, heroPosition.y - 25 + bobOffset, 3, 3);
        ctx.fillRect(heroPosition.x + 2, heroPosition.y - 25 + bobOffset, 3, 3);
        
        // HP Bar
        ctx.fillStyle = '#333';
        ctx.fillRect(heroPosition.x - 15, heroPosition.y - 40 + bobOffset, 30, 4);
        ctx.fillStyle = heroHP > 50 ? '#00ff00' : heroHP > 25 ? '#ffff00' : '#ff0000';
        ctx.fillRect(heroPosition.x - 15, heroPosition.y - 40 + bobOffset, 30 * (heroHP / 100), 4);
        
        // Draw enemies (coding bugs)
        enemies.forEach((enemy, index) => {
          const enemyBob = Math.sin(frame * 0.15 + index) * 3;
          
          // Bug body
          ctx.fillStyle = '#ff0000';
          ctx.beginPath();
          ctx.arc(enemy.x, enemy.y + enemyBob, 12, 0, Math.PI * 2);
          ctx.fill();
          
          // Bug legs
          ctx.strokeStyle = '#ff0000';
          ctx.lineWidth = 2;
          for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(enemy.x, enemy.y + enemyBob);
            ctx.lineTo(
              enemy.x + Math.cos(angle) * 20,
              enemy.y + enemyBob + Math.sin(angle) * 10
            );
            ctx.stroke();
          }
          
          // Bug eyes
          ctx.fillStyle = '#fff';
          ctx.fillRect(enemy.x - 6, enemy.y - 3 + enemyBob, 4, 4);
          ctx.fillRect(enemy.x + 2, enemy.y - 3 + enemyBob, 4, 4);
          
          // Bug label
          ctx.fillStyle = '#ff0000';
          ctx.font = '8px "Press Start 2P"';
          ctx.fillText('BUG', enemy.x - 12, enemy.y - 20 + enemyBob);
        });
        
        // Battle effect
        if (battleActive) {
          ctx.strokeStyle = '#ff0000';
          ctx.lineWidth = 3;
          const flashRadius = 20 + Math.sin(frame * 0.3) * 10;
          ctx.beginPath();
          ctx.arc(heroPosition.x, heroPosition.y - 15, flashRadius, 0, Math.PI * 2);
          ctx.stroke();
        }
        
        // Challenge indicator
        if (currentChallenge) {
          ctx.fillStyle = '#ffd700';
          ctx.font = '12px "Press Start 2P"';
          ctx.fillText('⚔️ CHALLENGE ACTIVE ⚔️', canvas.width / 2 - 100, 50);
        }
      }
    };
    
    const animate = () => {
      drawDungeon();
      frame++;
      
      // Move hero forward when not in battle
      if (selectedDungeon && !battleActive && heroPosition.x < canvas.width - 100) {
        setHeroPosition(prev => ({ ...prev, x: prev.x + 0.5 }));
        
        // Check for enemy encounters
        enemies.forEach((enemy, index) => {
          const distance = Math.abs(enemy.x - heroPosition.x);
          if (distance < 30 && !enemy.defeated) {
            setBattleActive(true);
            // Trigger challenge
            const dungeon = DUNGEONS[selectedDungeon];
            const challenge = dungeon.challenges[currentFloor - 1];
            if (challenge) {
              startChallenge(challenge);
            }
          }
        });
      }
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [selectedDungeon, currentFloor, heroPosition, enemies, battleActive, heroHP, currentChallenge]);

  const enterDungeon = (dungeonKey) => {
    setSelectedDungeon(dungeonKey);
    setCurrentFloor(1);
    setHeroPosition({ x: 50, y: 200 });
    setHeroHP(100);
    
    // Generate enemies for floor
    const newEnemies = [];
    for (let i = 0; i < 3; i++) {
      newEnemies.push({
        x: 200 + i * 150,
        y: 200,
        defeated: false,
        type: 'bug'
      });
    }
    setEnemies(newEnemies);
    
    toast(`Entering ${DUNGEONS[dungeonKey].name}!`, {
      icon: '⚔️',
      style: {
        background: '#4b0082',
        color: '#fff',
        fontFamily: 'Press Start 2P',
        fontSize: '10px'
      }
    });
  };

  const startChallenge = (challenge) => {
    setCurrentChallenge(challenge);
    const template = CHALLENGE_TEMPLATES[challenge.type] || CHALLENGE_TEMPLATES.array;
    setCode(template.starter);
    
    toast(`Challenge: ${challenge.name}`, {
      icon: '💻',
      style: {
        background: '#ff6b6b',
        color: '#fff',
        fontFamily: 'Press Start 2P',
        fontSize: '10px'
      }
    });
  };

  const runTests = () => {
    if (!currentChallenge) return;
    
    const template = CHALLENGE_TEMPLATES[currentChallenge.type] || CHALLENGE_TEMPLATES.array;
    const results = [];
    
    try {
      // Create function from user code
      const func = new Function('return ' + code)();
      
      template.tests.forEach((test, index) => {
        try {
          const result = func(test.input);
          const passed = JSON.stringify(result) === JSON.stringify(test.expected);
          results.push({
            index,
            input: test.input,
            expected: test.expected,
            actual: result,
            passed
          });
        } catch (error) {
          results.push({
            index,
            input: test.input,
            expected: test.expected,
            error: error.message,
            passed: false
          });
        }
      });
    } catch (error) {
      toast.error(`Code error: ${error.message}`);
      return;
    }
    
    setTestResults(results);
    
    // Check if all tests passed
    const allPassed = results.every(r => r.passed);
    if (allPassed) {
      defeatEnemy();
    }
  };

  const defeatEnemy = () => {
    // Mark current enemy as defeated
    const currentEnemyIndex = enemies.findIndex(e => 
      Math.abs(e.x - heroPosition.x) < 30 && !e.defeated
    );
    
    if (currentEnemyIndex >= 0) {
      const newEnemies = [...enemies];
      newEnemies[currentEnemyIndex].defeated = true;
      setEnemies(newEnemies);
    }
    
    setBattleActive(false);
    setCurrentChallenge(null);
    setCode('');
    setTestResults([]);
    
    // Award XP
    const xpGained = currentChallenge.xp;
    toast.success(`Victory! +${xpGained} XP`, {
      icon: '🎉',
      style: {
        background: '#00ff00',
        color: '#000',
        fontFamily: 'Press Start 2P',
        fontSize: '10px'
      }
    });
    
    // Check if floor completed
    if (enemies.every(e => e.defeated)) {
      completeFloor();
    }
  };

  const completeFloor = () => {
    const dungeon = DUNGEONS[selectedDungeon];
    
    if (currentFloor < dungeon.floors) {
      // Go to next floor
      setCurrentFloor(prev => prev + 1);
      setHeroPosition({ x: 50, y: 200 });
      
      // Generate new enemies
      const newEnemies = [];
      for (let i = 0; i < 3 + currentFloor; i++) {
        newEnemies.push({
          x: 200 + i * 120,
          y: 200,
          defeated: false,
          type: 'bug'
        });
      }
      setEnemies(newEnemies);
      
      toast(`Floor ${currentFloor} complete! Advancing...`, {
        icon: '🆙',
        style: {
          background: '#4169e1',
          color: '#fff',
          fontFamily: 'Press Start 2P',
          fontSize: '10px'
        }
      });
    } else {
      // Dungeon complete
      completeDungeon();
    }
  };

  const completeDungeon = () => {
    const dungeon = DUNGEONS[selectedDungeon];
    
    toast.success(`${dungeon.name} CONQUERED!`, {
      icon: '🏆',
      duration: 5000,
      style: {
        background: '#ffd700',
        color: '#000',
        fontFamily: 'Press Start 2P',
        fontSize: '12px'
      }
    });
    
    // Update progress
    setDungeonProgress(prev => ({
      ...prev,
      [selectedDungeon]: 1
    }));
    
    // Return to dungeon selection
    setSelectedDungeon(null);
    setCurrentFloor(1);
    setEnemies([]);
  };

  const exitDungeon = () => {
    setSelectedDungeon(null);
    setCurrentFloor(1);
    setCurrentChallenge(null);
    setEnemies([]);
    setBattleActive(false);
    setCode('');
    setTestResults([]);
  };

  return (
    <div className="p-4" style={{ backgroundColor: 'var(--pixel-dark-gray)' }}>
      <div className="pixel-window">
        <div className="pixel-window-title">
          CODING DUNGEONS - DEFEAT BUGS WITH CODE
        </div>
        
        {/* Dungeon Canvas */}
        <div className="pixel-window mb-4">
          <canvas
            ref={canvasRef}
            width={900}
            height={400}
            className="w-full cursor-pointer"
            style={{ imageRendering: 'pixelated' }}
            onClick={(e) => {
              if (!selectedDungeon) {
                const rect = canvasRef.current.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                // Check which dungeon was clicked
                const dungeonKeys = Object.keys(DUNGEONS);
                const cols = 3;
                const cardWidth = 200;
                const cardHeight = 150;
                const spacing = 20;
                
                dungeonKeys.forEach((key, index) => {
                  const col = index % cols;
                  const row = Math.floor(index / cols);
                  const cardX = 50 + col * (cardWidth + spacing);
                  const cardY = 50 + row * (cardHeight + spacing);
                  
                  if (x >= cardX && x <= cardX + cardWidth &&
                      y >= cardY && y <= cardY + cardHeight) {
                    enterDungeon(key);
                  }
                });
              }
            }}
          />
          
          {selectedDungeon && (
            <button
              onClick={exitDungeon}
              className="pixel-btn pixel-btn-danger mt-2"
              style={{ fontSize: '10px' }}
            >
              EXIT DUNGEON
            </button>
          )}
        </div>
        
        {/* Challenge Interface */}
        {currentChallenge && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Code Editor */}
            <div className="pixel-window">
              <h3 className="pixel-font text-xs mb-2" style={{ color: 'var(--pixel-yellow)' }}>
                {CHALLENGE_TEMPLATES[currentChallenge.type]?.title || 'CHALLENGE'}
              </h3>
              <p className="pixel-font text-xs mb-4" style={{ color: 'var(--pixel-white)' }}>
                {CHALLENGE_TEMPLATES[currentChallenge.type]?.description}
              </p>
              
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full p-4"
                style={{
                  minHeight: '200px',
                  backgroundColor: '#0a0a0a',
                  color: '#0f0',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  border: '2px solid var(--pixel-black)',
                  outline: 'none'
                }}
                spellCheck={false}
              />
              
              <div className="flex gap-2 mt-4">
                <button
                  onClick={runTests}
                  className="pixel-btn pixel-btn-primary"
                  style={{ fontSize: '10px' }}
                >
                  RUN TESTS
                </button>
                <button
                  onClick={() => {
                    setBattleActive(false);
                    setCurrentChallenge(null);
                    setHeroHP(prev => Math.max(0, prev - 20));
                  }}
                  className="pixel-btn pixel-btn-danger"
                  style={{ fontSize: '10px' }}
                >
                  FLEE (-20 HP)
                </button>
              </div>
            </div>
            
            {/* Test Results */}
            <div className="pixel-window">
              <h3 className="pixel-font text-xs mb-4" style={{ color: 'var(--pixel-yellow)' }}>
                TEST RESULTS
              </h3>
              
              <div className="space-y-2">
                {testResults.map((result, index) => (
                  <div
                    key={index}
                    className="pixel-dialog p-2"
                    style={{
                      backgroundColor: result.passed ? 'var(--pixel-green)' : 'var(--pixel-red)',
                      opacity: result.passed ? 0.8 : 0.6
                    }}
                  >
                    <div className="pixel-font" style={{ fontSize: '8px', color: '#000' }}>
                      TEST {index + 1}: {result.passed ? 'PASSED ✓' : 'FAILED ✗'}
                    </div>
                    <div className="pixel-font" style={{ fontSize: '6px', color: '#000' }}>
                      Input: {JSON.stringify(result.input)}
                    </div>
                    <div className="pixel-font" style={{ fontSize: '6px', color: '#000' }}>
                      Expected: {JSON.stringify(result.expected)}
                    </div>
                    {result.error ? (
                      <div className="pixel-font" style={{ fontSize: '6px', color: '#000' }}>
                        Error: {result.error}
                      </div>
                    ) : (
                      <div className="pixel-font" style={{ fontSize: '6px', color: '#000' }}>
                        Got: {JSON.stringify(result.actual)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {/* Instructions when no dungeon selected */}
        {!selectedDungeon && (
          <div className="pixel-dialog">
            <p className="pixel-font text-xs mb-2" style={{ color: 'var(--pixel-cyan)' }}>
              HOW TO PLAY:
            </p>
            <ul className="space-y-1">
              <li className="pixel-font" style={{ fontSize: '8px', color: 'var(--pixel-white)' }}>
                ▸ CLICK A DUNGEON TO ENTER
              </li>
              <li className="pixel-font" style={{ fontSize: '8px', color: 'var(--pixel-white)' }}>
                ▸ DEFEAT BUGS BY SOLVING CODE CHALLENGES
              </li>
              <li className="pixel-font" style={{ fontSize: '8px', color: 'var(--pixel-white)' }}>
                ▸ COMPLETE ALL FLOORS TO CONQUER THE DUNGEON
              </li>
              <li className="pixel-font" style={{ fontSize: '8px', color: 'var(--pixel-white)' }}>
                ▸ EARN XP AND UNLOCK ACHIEVEMENTS
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default PixelDungeons;