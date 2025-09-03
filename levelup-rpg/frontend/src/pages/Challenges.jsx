import { useTranslation } from 'react-i18next';

function Challenges() {
  const { t } = useTranslation();
  
  return (
    <div className="card">
      <h1 className="text-2xl font-bold mb-4">{t('challenges')}</h1>
      <p className="text-gray-400">Challenge system coming soon...</p>
    </div>
  );
}

export default Challenges;