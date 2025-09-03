import { useState, useEffect } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { gameService } from '../services/api';
import PixelAvatar2D from '../components/PixelAvatar2D';
import PixelItem from '../components/PixelItem';
import '../styles/pixel-rpg.css';

function PixelDashboard() {
  const { t } = useTranslation();
  const { profile } = useOutletContext();
  const [dailyQuests, setDailyQuests] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [animation, setAnimation] = useState('idle');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    // Simulate animation changes
    const interval = setInterval(() => {
      setAnimation(prev => prev === 'idle' ? 'walk' : 'idle');
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const questsRes = await gameService.getQuests('DAILY', localStorage.getItem('language') || 'en');
      setDailyQuests(questsRes.data.slice(0, 3));
      
      // Mock inventory items
      setInventory([
        { id: 1, type: 'sword', rarity: 'uncommon', count: 1 },
        { id: 2, type: 'potion_red', rarity: 'common', count: 5 },
        { id: 3, type: 'potion_blue', rarity: 'common', count: 3 },
        { id: 4, type: 'gem_red', rarity: 'rare', count: 2 },
        { id: 5, type: 'coin', rarity: 'common', count: 150 },
        { id: 6, type: 'helmet', rarity: 'epic', count: 1 },
        { id: 7, type: 'scroll', rarity: 'uncommon', count: 2 },
        { id: 8, type: 'staff', rarity: 'legendary', count: 1 }
      ]);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-4" style={{ backgroundColor: 'var(--pixel-dark-gray)' }}>
      {/* Header with pixel style */}
      <div className="pixel-window">
        <div className="pixel-window-title">LEVELUP CODER - DASHBOARD</div>
        
        {/* Character and Stats Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Character Display */}
          <div className="pixel-window">
            <div className="text-center">
              <h3 className="pixel-font text-xs mb-4" style={{ color: 'var(--pixel-yellow)' }}>
                YOUR AVATAR
              </h3>
              <div className="flex justify-center mb-4">
                <PixelAvatar2D 
                  size={128} 
                  animation={animation}
                  showStats={false}
                />
              </div>
              
              {/* Character Stats */}
              <div className="space-y-2">
                <div className="pixel-stat">
                  <span className="pixel-font" style={{ color: 'var(--pixel-white)' }}>
                    {profile?.username || 'PLAYER'}
                  </span>
                </div>
                
                <div className="pixel-level mx-auto">
                  {profile?.level || 1}
                </div>
                
                {/* HP Bar */}
                <div className="pixel-bar pixel-bar-hp">
                  <div className="pixel-bar-fill" style={{ width: '85%' }}></div>
                  <span className="pixel-bar-text">HP: 85/100</span>
                </div>
                
                {/* MP Bar */}
                <div className="pixel-bar pixel-bar-mp">
                  <div className="pixel-bar-fill" style={{ width: '60%' }}></div>
                  <span className="pixel-bar-text">MP: 30/50</span>
                </div>
                
                {/* XP Bar */}
                <div className="pixel-bar pixel-bar-xp">
                  <div className="pixel-bar-fill" style={{ width: `${profile?.experience_progress || 0}%` }}></div>
                  <span className="pixel-bar-text">
                    XP: {profile?.experience || 0}/{profile?.experience_needed || 100}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Panel */}
          <div className="pixel-window">
            <h3 className="pixel-font text-xs mb-4" style={{ color: 'var(--pixel-yellow)' }}>
              STATS
            </h3>
            
            <div className="space-y-3">
              <div className="pixel-stat">
                <span className="pixel-font" style={{ fontSize: '8px' }}>ATK</span>
                <span className="pixel-stat-value">25</span>
              </div>
              <div className="pixel-stat">
                <span className="pixel-font" style={{ fontSize: '8px' }}>DEF</span>
                <span className="pixel-stat-value">18</span>
              </div>
              <div className="pixel-stat">
                <span className="pixel-font" style={{ fontSize: '8px' }}>SPD</span>
                <span className="pixel-stat-value">12</span>
              </div>
              <div className="pixel-stat">
                <span className="pixel-font" style={{ fontSize: '8px' }}>INT</span>
                <span className="pixel-stat-value">30</span>
              </div>
              <div className="pixel-stat">
                <span className="pixel-font" style={{ fontSize: '8px' }}>LCK</span>
                <span className="pixel-stat-value">15</span>
              </div>
            </div>
            
            {/* Currency Display */}
            <div className="mt-4 space-y-2">
              <div className="pixel-currency">
                <span className="pixel-coin">⬡ {profile?.coins || 100}</span>
              </div>
              <div className="pixel-currency">
                <span className="pixel-gem">◆ {profile?.gems || 10}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions Menu */}
          <div className="pixel-window">
            <h3 className="pixel-font text-xs mb-4" style={{ color: 'var(--pixel-yellow)' }}>
              MENU
            </h3>
            
            <ul className="pixel-menu">
              <li className="pixel-menu-item">
                <Link to="/myroom">▶ MY ROOM</Link>
              </li>
              <li className="pixel-menu-item">
                <Link to="/coding">▶ CODING MODE</Link>
              </li>
              <li className="pixel-menu-item">
                <Link to="/dungeons">▶ DUNGEONS</Link>
              </li>
              <li className="pixel-menu-item">
                <Link to="/challenges">▶ CHALLENGES</Link>
              </li>
              <li className="pixel-menu-item">
                <Link to="/quests">▶ QUESTS</Link>
              </li>
              <li className="pixel-menu-item">
                <Link to="/shop">▶ SHOP</Link>
              </li>
              <li className="pixel-menu-item">
                <Link to="/inventory">▶ INVENTORY</Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Inventory Preview */}
        <div className="pixel-window mt-4">
          <h3 className="pixel-font text-xs mb-4" style={{ color: 'var(--pixel-yellow)' }}>
            INVENTORY
          </h3>
          
          <div className="pixel-inventory">
            {inventory.map(item => (
              <PixelItem
                key={item.id}
                type={item.type}
                size={48}
                count={item.count}
                rarity={item.rarity}
                onClick={() => console.log('Item clicked:', item)}
              />
            ))}
            
            {/* Empty slots */}
            {[...Array(16 - inventory.length)].map((_, i) => (
              <div key={`empty-${i}`} className="pixel-item-slot" />
            ))}
          </div>
        </div>

        {/* Daily Quests */}
        <div className="pixel-window mt-4">
          <h3 className="pixel-font text-xs mb-4" style={{ color: 'var(--pixel-yellow)' }}>
            DAILY QUESTS
          </h3>
          
          {loading ? (
            <p className="pixel-font text-center" style={{ color: 'var(--pixel-light-gray)' }}>
              LOADING...
            </p>
          ) : dailyQuests.length > 0 ? (
            <div className="space-y-3">
              {dailyQuests.map((quest) => (
                <div key={quest.id} className="pixel-dialog">
                  <h4 className="pixel-font text-xs mb-2" style={{ color: 'var(--pixel-white)' }}>
                    {quest.title}
                  </h4>
                  <p className="text-xs mb-2" style={{ color: 'var(--pixel-light-gray)' }}>
                    {quest.description}
                  </p>
                  <div className="flex items-center gap-4">
                    <span className="pixel-font text-xs pixel-coin">
                      +{quest.coin_reward}
                    </span>
                    <span className="pixel-font text-xs" style={{ color: 'var(--pixel-green)' }}>
                      +{quest.experience_reward} XP
                    </span>
                    {quest.is_completed && !quest.claimed && (
                      <button className="pixel-btn pixel-btn-primary ml-auto">
                        CLAIM
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="pixel-font text-center" style={{ color: 'var(--pixel-light-gray)' }}>
              NO QUESTS AVAILABLE
            </p>
          )}
        </div>

        {/* Messages/Dialog Box */}
        <div className="pixel-window mt-4">
          <div className="pixel-dialog">
            <p className="pixel-font mb-2" style={{ color: 'var(--pixel-cyan)' }}>
              SYSTEM MESSAGE:
            </p>
            <p className="pixel-font text-xs" style={{ color: 'var(--pixel-white)' }}>
              WELCOME BACK, CODER! YOUR CODING STREAK IS {profile?.coding_streak || 0} DAYS.
              KEEP UP THE GREAT WORK!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PixelDashboard;