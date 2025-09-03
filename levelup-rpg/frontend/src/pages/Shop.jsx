import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { gameService } from '../services/api';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  ShoppingBag, Coins, Gem, Lock, Check, Star,
  Sparkles, Shield, Swords, Cat, Palette, Wand2
} from 'lucide-react';

function Shop() {
  const { t } = useTranslation();
  const { profile, fetchProfile } = useOutletContext();
  const [activeCategory, setActiveCategory] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const categories = [
    { id: 'all', name: t('shop.all'), icon: ShoppingBag },
    { id: 'HAT', name: t('shop.hats'), icon: Shield },
    { id: 'CLOTHES', name: t('shop.clothes'), icon: Palette },
    { id: 'WEAPON', name: t('shop.weapons'), icon: Swords },
    { id: 'ACCESSORY', name: t('shop.accessories'), icon: Sparkles },
    { id: 'BACKGROUND', name: t('shop.backgrounds'), icon: Wand2 },
    { id: 'EFFECT', name: t('shop.effects'), icon: Star },
    { id: 'PET', name: t('shop.pets'), icon: Cat }
  ];

  useEffect(() => {
    fetchShopItems();
  }, [activeCategory]);

  const fetchShopItems = async () => {
    setLoading(true);
    try {
      const itemType = activeCategory === 'all' ? null : activeCategory;
      const response = await gameService.getShopItems(
        itemType,
        localStorage.getItem('language') || 'en'
      );
      setItems(response.data.items);
    } catch (error) {
      console.error('Failed to fetch shop items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (item) => {
    const useGems = item.price_gems && !item.price_coins;
    
    try {
      await gameService.purchaseItem({
        item_id: item.id,
        use_gems: useGems
      });
      
      toast.success(t('shop.purchaseSuccess'));
      fetchShopItems();
      fetchProfile();
    } catch (error) {
      toast.error(t('shop.insufficientFunds'));
    }
  };

  const getRarityColor = (rarity) => {
    switch (rarity?.toLowerCase()) {
      case 'legendary': return 'border-yellow-500 bg-yellow-500/10';
      case 'epic': return 'border-purple-500 bg-purple-500/10';
      case 'rare': return 'border-blue-500 bg-blue-500/10';
      case 'uncommon': return 'border-green-500 bg-green-500/10';
      default: return 'border-gray-600 bg-gray-600/10';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Balance */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{t('shop')}</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-yellow-500/20 px-4 py-2 rounded-lg">
              <Coins className="w-5 h-5 text-yellow-500" />
              <span className="font-bold">{profile?.coins || 0}</span>
            </div>
            <div className="flex items-center gap-2 bg-cyan-500/20 px-4 py-2 rounded-lg">
              <Gem className="w-5 h-5 text-cyan-500" />
              <span className="font-bold">{profile?.gems || 0}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all ${
                activeCategory === category.id
                  ? 'bg-game-primary text-white'
                  : 'bg-game-dark text-gray-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{category.name}</span>
            </button>
          );
        })}
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="card text-center py-12 text-gray-400">
          Loading shop items...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`shop-item ${getRarityColor(item.rarity)} ${
                !item.can_purchase ? 'opacity-50' : ''
              }`}
            >
              {/* Item Image/Preview */}
              <div className="aspect-square bg-gray-800 rounded-lg mb-3 flex items-center justify-center">
                {item.preview_image ? (
                  <img 
                    src={item.preview_image} 
                    alt={item.name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <ShoppingBag className="w-16 h-16 text-gray-600" />
                )}
                
                {item.owned && (
                  <div className="absolute top-2 right-2 bg-green-500 rounded-full p-1">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>

              {/* Item Info */}
              <h3 className="font-bold text-lg mb-1">{item.name}</h3>
              <p className="text-sm text-gray-400 mb-3">{item.description}</p>
              
              {/* Rarity Badge */}
              <div className="flex items-center gap-2 mb-3">
                <span className={`text-xs px-2 py-1 rounded ${
                  item.rarity === 'legendary' ? 'bg-yellow-500/20 text-yellow-500' :
                  item.rarity === 'epic' ? 'bg-purple-500/20 text-purple-500' :
                  item.rarity === 'rare' ? 'bg-blue-500/20 text-blue-500' :
                  item.rarity === 'uncommon' ? 'bg-green-500/20 text-green-500' :
                  'bg-gray-500/20 text-gray-500'
                }`}>
                  {item.rarity}
                </span>
                
                {item.required_level > (profile?.level || 1) && (
                  <span className="text-xs text-red-500 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Lv.{item.required_level}
                  </span>
                )}
              </div>

              {/* Price and Action */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {item.price_coins && (
                    <div className="flex items-center gap-1">
                      <Coins className="w-4 h-4 text-yellow-500" />
                      <span className="font-bold">{item.price_coins}</span>
                    </div>
                  )}
                  {item.price_gems && (
                    <div className="flex items-center gap-1">
                      <Gem className="w-4 h-4 text-cyan-500" />
                      <span className="font-bold">{item.price_gems}</span>
                    </div>
                  )}
                </div>
                
                {item.owned ? (
                  <span className="text-green-500 text-sm">{t('shop.owned')}</span>
                ) : (
                  <button
                    onClick={() => handlePurchase(item)}
                    disabled={!item.can_purchase}
                    className={`px-3 py-1 rounded text-sm font-medium transition-all ${
                      item.can_purchase
                        ? 'bg-game-primary hover:bg-purple-700 text-white'
                        : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {t('shop.purchase')}
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Shop;