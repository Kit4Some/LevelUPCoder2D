import { useTranslation } from 'react-i18next';

function Profile() {
  const { t } = useTranslation();
  
  return (
    <div className="card">
      <h1 className="text-2xl font-bold mb-4">{t('profile')}</h1>
      <p className="text-gray-400">Profile page coming soon...</p>
    </div>
  );
}

export default Profile;