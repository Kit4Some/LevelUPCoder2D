import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { gameService } from '../services/api';
import '../styles/pixel-rpg.css';

function PixelLayout() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const navigation = [
    { name: 'DASHBOARD', href: '/', icon: '🏠' },
    { name: 'MY ROOM', href: '/myroom', icon: '🏡' },
    { name: 'CODING', href: '/coding', icon: '⌨️' },
    { name: 'DUNGEONS', href: '/dungeons', icon: '⚔️' },
    { name: 'CHALLENGES', href: '/challenges', icon: '🏆' },
    { name: 'QUESTS', href: '/quests', icon: '📜' },
    { name: 'SHOP', href: '/shop', icon: '🛍️' },
    { name: 'INVENTORY', href: '/inventory', icon: '🎒' },
    { name: 'LEADERBOARD', href: '/leaderboard', icon: '👥' },
    { name: 'PROFILE', href: '/profile', icon: '👤' },
  ];

  useEffect(() => {
    fetchProfile();
  }, [i18n.language]);

  const fetchProfile = async () => {
    try {
      const response = await gameService.getProfile(i18n.language);
      setProfile(response.data.profile);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const handleLogout = async () => {
    await logout();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--pixel-dark-gray)' }}>
        <div className="pixel-font" style={{ color: 'var(--pixel-white)' }}>LOADING...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--pixel-dark-gray)' }}>
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Pixel Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 pixel-window transform ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out lg:translate-x-0`}
        style={{ 
          backgroundColor: 'var(--pixel-black)',
          borderRight: '4px solid var(--pixel-gray)'
        }}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-4" style={{ borderBottom: '4px solid var(--pixel-gray)' }}>
            <h1 className="pixel-font text-xs text-center" style={{ color: 'var(--pixel-cyan)' }}>
              LEVELUP
            </h1>
            <h2 className="pixel-font text-xs text-center" style={{ color: 'var(--pixel-yellow)' }}>
              CODER
            </h2>
            {sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden absolute top-4 right-4 pixel-font text-xs"
                style={{ color: 'var(--pixel-red)' }}
              >
                X
              </button>
            )}
          </div>

          {/* User Stats */}
          {profile && (
            <div className="p-4" style={{ borderBottom: '4px solid var(--pixel-gray)' }}>
              <div className="space-y-3">
                {/* Level */}
                <div className="text-center">
                  <div className="pixel-level mx-auto mb-2">
                    {profile.level}
                  </div>
                  <div className="pixel-font text-xs" style={{ color: 'var(--pixel-white)' }}>
                    {profile.username}
                  </div>
                </div>
                
                {/* XP Bar */}
                <div className="pixel-bar pixel-bar-xp">
                  <div className="pixel-bar-fill" style={{ width: `${profile.experience_progress || 0}%` }}></div>
                  <span className="pixel-bar-text">
                    {profile.experience}/{profile.experience_needed}
                  </span>
                </div>
                
                {/* Currency */}
                <div className="flex justify-around">
                  <div className="text-center">
                    <div className="pixel-font text-xs pixel-coin">⬡</div>
                    <div className="pixel-font text-xs" style={{ color: 'var(--pixel-yellow)' }}>
                      {profile.coins}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="pixel-font text-xs pixel-gem">◆</div>
                    <div className="pixel-font text-xs" style={{ color: 'var(--pixel-cyan)' }}>
                      {profile.gems}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="pixel-font text-xs" style={{ color: 'var(--pixel-orange)' }}>🔥</div>
                    <div className="pixel-font text-xs" style={{ color: 'var(--pixel-orange)' }}>
                      {profile.coding_streak}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto">
            <ul className="pixel-menu">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                
                return (
                  <li key={item.href}>
                    <Link
                      to={item.href}
                      className={`pixel-menu-item ${isActive ? 'active' : ''}`}
                      style={{
                        backgroundColor: isActive ? 'var(--pixel-purple)' : 'transparent',
                        color: isActive ? 'var(--pixel-yellow)' : 'var(--pixel-white)'
                      }}
                    >
                      <span className="mr-2">{item.icon}</span>
                      <span className="pixel-font text-xs">{item.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Bottom section */}
          <div className="p-4" style={{ borderTop: '4px solid var(--pixel-gray)' }}>
            {/* Language selector */}
            <div className="mb-3">
              <select
                value={i18n.language}
                onChange={(e) => changeLanguage(e.target.value)}
                className="pixel-font text-xs w-full p-2"
                style={{
                  backgroundColor: 'var(--pixel-gray)',
                  color: 'var(--pixel-white)',
                  border: '2px solid var(--pixel-black)'
                }}
              >
                <option value="en">ENGLISH</option>
                <option value="ko">한국어</option>
                <option value="ja">日本語</option>
                <option value="zh">中文</option>
              </select>
            </div>
            
            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="pixel-btn pixel-btn-danger w-full"
            >
              LOGOUT
            </button>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col">
        {/* Mobile header */}
        <header className="lg:hidden pixel-window p-4" style={{ borderBottom: '4px solid var(--pixel-gray)' }}>
          <button
            onClick={() => setSidebarOpen(true)}
            className="pixel-font text-xs"
            style={{ color: 'var(--pixel-white)' }}
          >
            ☰ MENU
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet context={{ profile, fetchProfile }} />
        </main>
      </div>
    </div>
  );
}

export default PixelLayout;