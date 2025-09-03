import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { gameService } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Calendar, Clock, Target, CheckCircle, Gift, 
  Coins, Gem, Zap, Star, TrendingUp, Award
} from 'lucide-react';

function Quests() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('daily');
  const [quests, setQuests] = useState({
    daily: [],
    weekly: [],
    monthly: [],
    special: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuests();
  }, []);

  const fetchQuests = async () => {
    setLoading(true);
    try {
      const types = ['DAILY', 'WEEKLY', 'MONTHLY', 'SPECIAL'];
      const promises = types.map(type => 
        gameService.getQuests(type, localStorage.getItem('language') || 'en')
      );
      
      const results = await Promise.all(promises);
      
      setQuests({
        daily: results[0].data || [],
        weekly: results[1].data || [],
        monthly: results[2].data || [],
        special: results[3].data || []
      });
    } catch (error) {
      console.error('Failed to fetch quests:', error);
      // Set sample quests for demo
      setSampleQuests();
    } finally {
      setLoading(false);
    }
  };

  const setSampleQuests = () => {
    const now = new Date();
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59);
    const endOfWeek = new Date(now);
    endOfWeek.setDate(now.getDate() + (7 - now.getDay()));
    
    setQuests({
      daily: [
        {
          id: 1,
          title: 'Code for 30 Minutes',
          description: 'Spend at least 30 minutes coding today',
          requirements: { coding_minutes: 30 },
          progress_data: { coding_minutes: 15 },
          coin_reward: 100,
          gem_reward: 2,
          experience_reward: 200,
          is_completed: false,
          claimed: false,
          end_date: endOfDay.toISOString()
        },
        {
          id: 2,
          title: 'Complete 3 Challenges',
          description: 'Complete any 3 challenges',
          requirements: { challenges_completed: 3 },
          progress_data: { challenges_completed: 1 },
          coin_reward: 150,
          gem_reward: 3,
          experience_reward: 300,
          is_completed: false,
          claimed: false,
          end_date: endOfDay.toISOString()
        },
        {
          id: 3,
          title: 'Submit 5 Commits',
          description: 'Make 5 Git commits',
          requirements: { commits: 5 },
          progress_data: { commits: 2 },
          coin_reward: 200,
          gem_reward: 5,
          experience_reward: 400,
          is_completed: true,
          claimed: false,
          end_date: endOfDay.toISOString()
        }
      ],
      weekly: [
        {
          id: 4,
          title: '7-Day Coding Streak',
          description: 'Code every day for a week',
          requirements: { streak_days: 7 },
          progress_data: { streak_days: 3 },
          coin_reward: 1000,
          gem_reward: 20,
          experience_reward: 2000,
          is_completed: false,
          claimed: false,
          end_date: endOfWeek.toISOString()
        },
        {
          id: 5,
          title: 'Clear 3 Dungeons',
          description: 'Complete 3 different dungeons',
          requirements: { dungeons_cleared: 3 },
          progress_data: { dungeons_cleared: 1 },
          coin_reward: 800,
          gem_reward: 15,
          experience_reward: 1500,
          is_completed: false,
          claimed: false,
          end_date: endOfWeek.toISOString()
        },
        {
          id: 6,
          title: 'Earn 5000 XP',
          description: 'Accumulate 5000 experience points',
          requirements: { xp_earned: 5000 },
          progress_data: { xp_earned: 2100 },
          coin_reward: 1200,
          gem_reward: 25,
          experience_reward: 2500,
          is_completed: false,
          claimed: false,
          end_date: endOfWeek.toISOString()
        }
      ],
      monthly: [],
      special: []
    });
  };

  const handleClaimReward = async (questId) => {
    try {
      const response = await gameService.claimQuestReward(questId);
      toast.success(`Claimed ${response.data.coins_earned} coins and ${response.data.experience_gained} XP!`);
      fetchQuests();
    } catch (error) {
      toast.error('Failed to claim reward');
    }
  };

  const getProgress = (quest) => {
    const requirement = Object.keys(quest.requirements)[0];
    const current = quest.progress_data[requirement] || 0;
    const total = quest.requirements[requirement];
    return { current, total, percentage: (current / total) * 100 };
  };

  const getTimeRemaining = (endDate) => {
    const now = new Date();
    const end = new Date(endDate);
    const diff = end - now;
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days} day${days > 1 ? 's' : ''} remaining`;
    }
    
    return `${hours}h ${minutes}m remaining`;
  };

  const tabs = [
    { id: 'daily', label: t('quest.daily'), icon: Calendar, color: 'text-blue-500' },
    { id: 'weekly', label: t('quest.weekly'), icon: Clock, color: 'text-purple-500' },
    { id: 'monthly', label: t('quest.monthly'), icon: Star, color: 'text-yellow-500' },
    { id: 'special', label: t('quest.special'), icon: Award, color: 'text-red-500' }
  ];

  const getQuestIcon = (quest) => {
    if (quest.title.toLowerCase().includes('code')) return Code;
    if (quest.title.toLowerCase().includes('challenge')) return Trophy;
    if (quest.title.toLowerCase().includes('dungeon')) return Swords;
    if (quest.title.toLowerCase().includes('commit')) return GitBranch;
    if (quest.title.toLowerCase().includes('streak')) return Zap;
    return Target;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <h1 className="text-2xl font-bold mb-4">{t('quests')}</h1>
        
        {/* Tab Navigation */}
        <div className="flex gap-2 border-b border-gray-700">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const count = quests[tab.id].filter(q => !q.claimed).length;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-game-primary text-white'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${tab.color}`} />
                <span>{tab.label}</span>
                {count > 0 && (
                  <span className="bg-game-primary text-white text-xs px-2 py-0.5 rounded-full">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Quest List */}
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="card"
          >
            <div className="text-center py-12 text-gray-400">
              Loading quests...
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid gap-4"
          >
            {quests[activeTab].length === 0 ? (
              <div className="card text-center py-12 text-gray-400">
                No {activeTab} quests available
              </div>
            ) : (
              quests[activeTab].map((quest, index) => {
                const progress = getProgress(quest);
                const QuestIcon = getQuestIcon(quest);
                
                return (
                  <motion.div
                    key={quest.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`card ${quest.is_completed ? 'border-green-500/50' : ''}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg ${
                        quest.is_completed ? 'bg-green-500/20' : 'bg-gray-800'
                      }`}>
                        {quest.is_completed ? (
                          <CheckCircle className="w-6 h-6 text-green-500" />
                        ) : (
                          <Target className="w-6 h-6 text-gray-400" />
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-bold text-lg">{quest.title}</h3>
                            <p className="text-gray-400 mt-1">{quest.description}</p>
                          </div>
                          
                          {quest.is_completed && !quest.claimed && (
                            <button
                              onClick={() => handleClaimReward(quest.id)}
                              className="btn-success flex items-center gap-2"
                            >
                              <Gift className="w-4 h-4" />
                              {t('quest.claim')}
                            </button>
                          )}
                        </div>
                        
                        {/* Progress Bar */}
                        {!quest.is_completed && (
                          <div className="mt-4">
                            <div className="flex items-center justify-between text-sm mb-2">
                              <span className="text-gray-400">
                                {t('quest.progress')}: {progress.current}/{progress.total}
                              </span>
                              <span className="text-gray-400">
                                {Math.round(progress.percentage)}%
                              </span>
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-game-primary to-game-secondary h-2 rounded-full transition-all duration-500"
                                style={{ width: `${progress.percentage}%` }}
                              />
                            </div>
                          </div>
                        )}
                        
                        {/* Rewards */}
                        <div className="flex items-center gap-6 mt-4">
                          <div className="flex items-center gap-2">
                            <Coins className="w-4 h-4 text-yellow-500" />
                            <span className="text-sm">{quest.coin_reward}</span>
                          </div>
                          {quest.gem_reward > 0 && (
                            <div className="flex items-center gap-2">
                              <Gem className="w-4 h-4 text-cyan-500" />
                              <span className="text-sm">{quest.gem_reward}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-purple-500" />
                            <span className="text-sm">{quest.experience_reward} XP</span>
                          </div>
                          
                          <div className="ml-auto flex items-center gap-2 text-sm text-gray-400">
                            <Clock className="w-4 h-4" />
                            <span>{getTimeRemaining(quest.end_date)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Add missing imports
import { Code, Trophy, Swords, GitBranch } from 'lucide-react';

export default Quests;