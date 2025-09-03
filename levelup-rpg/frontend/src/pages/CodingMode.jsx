import { useState, useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { gameService, websocketService } from '../services/api';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Play, Square, Code, Clock, FileCode, Hash,
  TrendingUp, Zap, Award, Activity, Terminal
} from 'lucide-react';

function CodingMode() {
  const { t } = useTranslation();
  const { profile, fetchProfile } = useOutletContext();
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionData, setSessionData] = useState({
    id: null,
    startTime: null,
    projectName: '',
    language: '',
    linesWritten: 0,
    charactersTyped: 0,
    filesModified: 0
  });
  const [elapsedTime, setElapsedTime] = useState(0);
  const [realtimeXP, setRealtimeXP] = useState(0);
  const [ws, setWs] = useState(null);
  const intervalRef = useRef(null);

  const languages = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#',
    'TypeScript', 'Go', 'Rust', 'Ruby', 'PHP',
    'Swift', 'Kotlin', 'Dart', 'Scala', 'Other'
  ];

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (ws) {
        ws.close();
      }
    };
  }, [ws]);

  useEffect(() => {
    if (sessionActive && !intervalRef.current) {
      intervalRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
        // Calculate real-time XP based on time
        const minutesElapsed = Math.floor((Date.now() - sessionData.startTime) / 60000);
        const timeXP = minutesElapsed * 2;
        setRealtimeXP(timeXP);
      }, 1000);
    } else if (!sessionActive && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [sessionActive, sessionData.startTime]);

  const startSession = async () => {
    try {
      const response = await gameService.startCodingSession({
        project_name: sessionData.projectName || 'Untitled Project',
        language: sessionData.language || 'Other'
      });
      
      const sessionId = response.data.session_id;
      setSessionData(prev => ({
        ...prev,
        id: sessionId,
        startTime: Date.now()
      }));
      setSessionActive(true);
      setElapsedTime(0);
      
      // Connect WebSocket for real-time updates
      const userId = localStorage.getItem('userId');
      if (userId) {
        const websocket = websocketService.connect(userId);
        websocket.onmessage = (event) => {
          const data = JSON.parse(event.data);
          if (data.type === 'xp_update') {
            setRealtimeXP(prev => prev + data.xp_gained);
          }
        };
        setWs(websocket);
      }
      
      toast.success(t('coding.sessionStarted'));
    } catch (error) {
      toast.error('Failed to start coding session');
    }
  };

  const endSession = async () => {
    if (!sessionData.id) return;
    
    try {
      const response = await gameService.endCodingSession({
        session_id: sessionData.id,
        lines_written: sessionData.linesWritten,
        characters_typed: sessionData.charactersTyped,
        files_modified: sessionData.filesModified
      });
      
      const { experience_gained, coins_earned } = response.data;
      
      toast.success(
        t('coding.sessionEnded', { xp: experience_gained, coins: coins_earned })
      );
      
      // Reset session
      setSessionActive(false);
      setSessionData({
        id: null,
        startTime: null,
        projectName: '',
        language: '',
        linesWritten: 0,
        charactersTyped: 0,
        filesModified: 0
      });
      setElapsedTime(0);
      setRealtimeXP(0);
      
      // Close WebSocket
      if (ws) {
        ws.close();
        setWs(null);
      }
      
      // Refresh profile to update stats
      fetchProfile();
    } catch (error) {
      toast.error('Failed to end coding session');
    }
  };

  const updateSessionData = (field, value) => {
    setSessionData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Send real-time update via WebSocket
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'coding_update',
        xp: Math.floor(value * 0.1),
        total_xp: realtimeXP
      }));
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const calculateEstimatedXP = () => {
    const minutesElapsed = Math.floor(elapsedTime / 60);
    const timeXP = minutesElapsed * 2;
    const linesXP = sessionData.linesWritten * 5;
    const charXP = Math.floor(sessionData.charactersTyped * 0.1);
    
    return timeXP + linesXP + charXP;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">{t('codingMode')}</h1>
            <p className="text-gray-400">
              {sessionActive 
                ? t('coding.sessionActive') 
                : 'Start a coding session to earn XP and coins'}
            </p>
          </div>
          
          {!sessionActive ? (
            <button
              onClick={startSession}
              className="btn-primary flex items-center gap-2"
            >
              <Play className="w-5 h-5" />
              {t('coding.startSession')}
            </button>
          ) : (
            <button
              onClick={endSession}
              className="btn-danger flex items-center gap-2"
            >
              <Square className="w-5 h-5" />
              {t('coding.endSession')}
            </button>
          )}
        </div>
      </motion.div>

      {/* Session Configuration */}
      {!sessionActive && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div className="card">
            <label className="block text-sm font-medium mb-2">
              {t('coding.projectName')}
            </label>
            <input
              type="text"
              className="input-field"
              value={sessionData.projectName}
              onChange={(e) => setSessionData({ ...sessionData, projectName: e.target.value })}
              placeholder="Enter project name"
            />
          </div>
          
          <div className="card">
            <label className="block text-sm font-medium mb-2">
              {t('coding.language')}
            </label>
            <select
              className="input-field"
              value={sessionData.language}
              onChange={(e) => setSessionData({ ...sessionData, language: e.target.value })}
            >
              <option value="">Select language</option>
              {languages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>
        </motion.div>
      )}

      {/* Active Session Stats */}
      {sessionActive && (
        <>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-4"
          >
            <div className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">{t('coding.timeElapsed')}</p>
                  <p className="text-2xl font-bold font-mono">{formatTime(elapsedTime)}</p>
                </div>
                <Clock className="w-8 h-8 text-blue-500" />
              </div>
            </div>
            
            <div className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Estimated XP</p>
                  <p className="text-2xl font-bold text-purple-500">+{calculateEstimatedXP()}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-500" />
              </div>
            </div>
            
            <div className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">{t('coding.linesWritten')}</p>
                  <p className="text-2xl font-bold">{sessionData.linesWritten}</p>
                </div>
                <FileCode className="w-8 h-8 text-green-500" />
              </div>
            </div>
            
            <div className="stat-card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">{t('coding.filesModified')}</p>
                  <p className="text-2xl font-bold">{sessionData.filesModified}</p>
                </div>
                <Hash className="w-8 h-8 text-orange-500" />
              </div>
            </div>
          </motion.div>

          {/* Session Controls */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <h3 className="text-lg font-bold mb-4">Update Session Stats</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t('coding.linesWritten')}
                </label>
                <input
                  type="number"
                  className="input-field"
                  value={sessionData.linesWritten}
                  onChange={(e) => updateSessionData('linesWritten', parseInt(e.target.value) || 0)}
                  min="0"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t('coding.charactersTyped')}
                </label>
                <input
                  type="number"
                  className="input-field"
                  value={sessionData.charactersTyped}
                  onChange={(e) => updateSessionData('charactersTyped', parseInt(e.target.value) || 0)}
                  min="0"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">
                  {t('coding.filesModified')}
                </label>
                <input
                  type="number"
                  className="input-field"
                  value={sessionData.filesModified}
                  onChange={(e) => updateSessionData('filesModified', parseInt(e.target.value) || 0)}
                  min="0"
                />
              </div>
            </div>
          </motion.div>

          {/* Live Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card"
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-500" />
              Live Activity
            </h3>
            <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm space-y-2">
              <div className="text-green-400">
                <Terminal className="inline w-4 h-4 mr-2" />
                Session started - {sessionData.projectName || 'Untitled Project'}
              </div>
              {sessionData.linesWritten > 0 && (
                <div className="text-blue-400">
                  + {sessionData.linesWritten} lines written
                </div>
              )}
              {sessionData.filesModified > 0 && (
                <div className="text-yellow-400">
                  ~ {sessionData.filesModified} files modified
                </div>
              )}
              {realtimeXP > 0 && (
                <div className="text-purple-400">
                  ⚡ {realtimeXP} XP earned so far
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}

      {/* Coding Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card"
      >
        <h3 className="text-lg font-bold mb-4">Your Coding Stats</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <Zap className="w-8 h-8 text-orange-500 mx-auto mb-2" />
            <p className="text-2xl font-bold">{profile?.coding_streak || 0}</p>
            <p className="text-sm text-gray-400">{t('coding.streak')}</p>
          </div>
          <div className="text-center">
            <Clock className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <p className="text-2xl font-bold">0h</p>
            <p className="text-sm text-gray-400">{t('coding.todayTime')}</p>
          </div>
          <div className="text-center">
            <Award className="w-8 h-8 text-purple-500 mx-auto mb-2" />
            <p className="text-2xl font-bold">{profile?.total_experience || 0}</p>
            <p className="text-sm text-gray-400">Total XP</p>
          </div>
          <div className="text-center">
            <Code className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <p className="text-2xl font-bold">0</p>
            <p className="text-sm text-gray-400">Total Sessions</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default CodingMode;