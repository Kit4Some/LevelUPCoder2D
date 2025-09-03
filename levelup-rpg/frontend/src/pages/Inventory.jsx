import { useTranslation } from 'react-i18next';

function Inventory() {
  const { t } = useTranslation();
  
  return (
    <div className="card">
      <h1 className="text-2xl font-bold mb-4">{t('inventory')}</h1>
      <p className="text-gray-400">Inventory system coming soon...</p>
    </div>
  );
}

export default Inventory;