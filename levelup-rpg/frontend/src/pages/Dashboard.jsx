import { useState, useEffect } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { gameService } from '../services/api';
import {
  TrendingUp, Target, Award, Clock, Code, Swords,
  Trophy, ScrollText, Zap, Calendar, Users, ChevronRight,
  Heart, Shield, Star
} from 'lucide-react';

function Dashboard() {
  const { t } = useTranslation();
  const { profile } = useOutletContext();
  const [recentActivity, setRecentActivity] = useState([]);
  const [dailyQuests, setDailyQuests] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [profile]);

  const fetchDashboardData = async () => {
    try {
      const [questsRes, leaderboardRes] = await Promise.all([
        gameService.getQuests('DAILY', localStorage.getItem('language') || 'en'),
        gameService.getLeaderboard(5)
      ]);
      
      setDailyQuests(questsRes.data.slice(0, 3));
      setLeaderboard(leaderboardRes.data);
      
      // Generate recent activity
      setRecentActivity([
        { type: 'level_up', title: 'Level Up!', description: 'Reached Level ' + (profile?.level || 1), time: '2m ago' },
        { type: 'achievement', title: 'First Steps', description: 'Completed your first quest', time: '15m ago' },
        { type: 'quest', title: 'Daily Quest', description: 'Write 100 lines of code', time: '1h ago' }
      ]);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = profile ? [
    {
      icon: TrendingUp,
      label: t('level'),
      value: profile.level,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      progress: (profile.experience / profile.experience_needed) * 100
    },
    {
      icon: Heart,
      label: 'HP',
      value: `${profile.health || 100}/100`,
      color: 'text-red-500',
      bgColor: 'bg-red-500/10',
      progress: 100
    },
    {
      icon: Shield,
      label: 'DEF',
      value: profile.defense || 10,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      progress: 75
    },
    {
      icon: Zap,
      label: t('coding.streak'),
      value: `${profile.coding_streak}`,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
      progress: Math.min(profile.coding_streak * 10, 100)
    }
  ] : [];

  const quickActions = [
    {
      title: t('codingMode'),
      description: 'Start coding and earn XP',
      icon: Code,
      href: '/coding',
      color: 'from-purple-600 to-purple-700'
    },
    {
      title: t('dungeons'),
      description: 'Complete challenges',
      icon: Swords,
      href: '/dungeons',
      color: 'from-green-600 to-green-700'
    },
    {
      title: t('challenges'),
      description: 'Test your skills',
      icon: Trophy,
      href: '/challenges',
      color: 'from-orange-600 to-orange-700'
    },
    {
      title: t('quests'),
      description: 'Complete daily tasks',
      icon: ScrollText,
      href: '/quests',
      color: 'from-blue-600 to-blue-700'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6">
        <h1 className="text-2xl font-bold text-white mb-2">
          {t('welcome')}, {profile?.username || 'Coder'}!
        </h1>
        <p className="text-purple-100">
          Level {profile?.level || 1} Developer • {profile?.coding_streak || 0} day streak
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-gray-800 rounded-lg p-4 border border-gray-700"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <span className="text-xl font-bold text-white">{stat.value}</span>
              </div>
              <p className="text-sm text-gray-400 mb-2">{stat.label}</p>
              <div className="w-full bg-gray-700 rounded-full h-1.5">
                <div 
                  className={`h-1.5 rounded-full bg-gradient-to-r ${stat.color.replace('text', 'from')}-500 to-${stat.color.replace('text-', '')}-600`}
                  style={{ width: `${stat.progress}%` }} 
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action, index) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              to={action.href}
              className="block"
            >
              <div className={`bg-gradient-to-br ${action.color} rounded-lg p-5 hover:shadow-lg transition-shadow cursor-pointer`}>
                <Icon className="w-8 h-8 text-white mb-3" />
                <h3 className="font-semibold text-white mb-1">{action.title}</h3>
                <p className="text-sm text-white/80">{action.description}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Quests */}
        <div className="bg-gray-800 rounded-lg p-5 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-500" />
              {t('quest.daily')}
            </h2>
            <Link to="/quests" className="text-sm text-purple-500 hover:text-purple-400">
              View All →
            </Link>
          </div>
          
          {loading ? (
            <div className="text-center py-8 text-gray-400">Loading quests...</div>
          ) : dailyQuests.length > 0 ? (
            <div className="space-y-3">
              {dailyQuests.map((quest) => (
                <div
                  key={quest.id}
                  className="bg-gray-700/50 rounded-lg p-4 border border-gray-600"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-white">{quest.title}</h3>
                      <p className="text-sm text-gray-400 mt-1">{quest.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm">
                        <span className="text-yellow-500">+{quest.coin_reward} coins</span>
                        <span className="text-purple-500">+{quest.experience_reward} XP</span>
                      </div>
                    </div>
                    {quest.is_completed && !quest.claimed && (
                      <button className="bg-green-600 hover:bg-green-700 text-white text-sm px-3 py-1 rounded transition-colors">
                        Claim
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">No daily quests available</div>
          )}
        </div>

        {/* Leaderboard */}
        <div className="bg-gray-800 rounded-lg p-5 border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              {t('leaderboard')}
            </h2>
            <Link to="/leaderboard" className="text-sm text-purple-500 hover:text-purple-400">
              View All →
            </Link>
          </div>
          
          {loading ? (
            <div className="text-center py-8 text-gray-400">Loading leaderboard...</div>
          ) : (
            <div className="space-y-2">
              {leaderboard.map((player) => (
                <div
                  key={player.rank}
                  className="flex items-center gap-3 p-3 bg-gray-700/50 rounded-lg"
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                    player.rank === 1 ? 'bg-yellow-500 text-black' :
                    player.rank === 2 ? 'bg-gray-400 text-black' :
                    player.rank === 3 ? 'bg-orange-600 text-white' :
                    'bg-gray-600 text-gray-300'
                  }`}>
                    {player.rank}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-white">{player.username}</p>
                    <p className="text-xs text-gray-400">Level {player.level} • {player.coding_streak} day streak</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-purple-400">{player.total_experience} XP</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-gray-800 rounded-lg p-5 border border-gray-700">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-500" />
          Recent Activity
        </h2>
        <div className="space-y-2">
          {recentActivity.map((activity, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-3 bg-gray-700/30 rounded-lg"
            >
              <div className={`w-2 h-2 rounded-full ${
                activity.type === 'achievement' ? 'bg-purple-500' :
                activity.type === 'level_up' ? 'bg-green-500' :
                'bg-blue-500'
              }`} />
              <div className="flex-1">
                <p className="text-sm font-medium text-white">{activity.title}</p>
                <p className="text-xs text-gray-400">{activity.description}</p>
              </div>
              <span className="text-xs text-gray-500">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;