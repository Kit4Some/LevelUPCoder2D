import { useTranslation } from 'react-i18next';

function Leaderboard() {
  const { t } = useTranslation();
  
  return (
    <div className="card">
      <h1 className="text-2xl font-bold mb-4">{t('leaderboard')}</h1>
      <p className="text-gray-400">Leaderboard coming soon...</p>
    </div>
  );
}

export default Leaderboard;