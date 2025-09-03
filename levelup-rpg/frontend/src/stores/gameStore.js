import { create } from 'zustand';

export const useGameStore = create((set, get) => ({
  // Settings
  soundEnabled: true,
  musicEnabled: true,
  
  // Player state
  player: {
    level: 1,
    experience: 0,
    expProgress: 0,
    coins: 100,
    gems: 10,
    health: 100,
    maxHealth: 100,
    defense: 10,
    attack: 15,
    position: { x: 0, z: 0 },
    animation: 'idle',
    avatar: {
      hair: 'default',
      outfit: 'basic',
      accessory: null,
      color: '#8b5cf6'
    },
    recentXP: null
  },

  // Game state
  gameMode: 'exploration', // exploration, battle, coding, menu
  activeEffects: [],
  particles: [],
  notifications: [],
  combatLog: [],
  
  // Inventory
  inventory: [],
  equipment: {
    weapon: null,
    armor: null,
    accessory: null
  },

  // Skills and abilities
  skills: [],
  activeSkills: [],
  skillPoints: 0,

  // Pet system
  pets: [],
  activePet: null,

  // Actions
  setPlayer: (playerData) => set((state) => ({
    player: { ...state.player, ...playerData }
  })),

  updatePosition: (position) => set((state) => ({
    player: { ...state.player, position }
  })),

  setAnimation: (animation) => set((state) => ({
    player: { ...state.player, animation }
  })),

  gainExperience: (amount) => set((state) => {
    const newExp = state.player.experience + amount;
    const expNeeded = state.player.level * 100;
    const levelUp = newExp >= expNeeded;
    
    return {
      player: {
        ...state.player,
        experience: levelUp ? newExp - expNeeded : newExp,
        expProgress: levelUp ? 0 : (newExp / expNeeded) * 100,
        level: levelUp ? state.player.level + 1 : state.player.level,
        recentXP: amount
      },
      notifications: levelUp ? 
        [...state.notifications, { type: 'levelup', message: `Level Up! You are now level ${state.player.level + 1}!` }] :
        state.notifications
    };
  }),

  updateCurrency: (coins, gems) => set((state) => ({
    player: {
      ...state.player,
      coins: state.player.coins + (coins || 0),
      gems: state.player.gems + (gems || 0)
    }
  })),

  takeDamage: (damage) => set((state) => {
    const actualDamage = Math.max(1, damage - state.player.defense);
    const newHealth = Math.max(0, state.player.health - actualDamage);
    
    return {
      player: {
        ...state.player,
        health: newHealth
      },
      combatLog: [...state.combatLog, {
        type: 'damage',
        amount: actualDamage,
        timestamp: Date.now()
      }]
    };
  }),

  heal: (amount) => set((state) => ({
    player: {
      ...state.player,
      health: Math.min(state.player.maxHealth, state.player.health + amount)
    },
    combatLog: [...state.combatLog, {
      type: 'heal',
      amount,
      timestamp: Date.now()
    }]
  })),

  setGameMode: (mode) => set({ gameMode: mode }),

  addEffect: (effect) => set((state) => ({
    activeEffects: [...state.activeEffects, { ...effect, id: Date.now() }]
  })),

  removeEffect: (effectId) => set((state) => ({
    activeEffects: state.activeEffects.filter(e => e.id !== effectId)
  })),

  addParticle: (particle) => set((state) => ({
    particles: [...state.particles, { ...particle, id: Date.now() }]
  })),

  clearParticles: () => set({ particles: [] }),

  addNotification: (notification) => set((state) => ({
    notifications: [...state.notifications, { ...notification, id: Date.now() }]
  })),

  removeNotification: (notificationId) => set((state) => ({
    notifications: state.notifications.filter(n => n.id !== notificationId)
  })),

  // Inventory management
  addItem: (item) => set((state) => ({
    inventory: [...state.inventory, { ...item, id: Date.now() }]
  })),

  removeItem: (itemId) => set((state) => ({
    inventory: state.inventory.filter(i => i.id !== itemId)
  })),

  equipItem: (item, slot) => set((state) => ({
    equipment: {
      ...state.equipment,
      [slot]: item
    },
    inventory: state.inventory.filter(i => i.id !== item.id)
  })),

  unequipItem: (slot) => set((state) => {
    const item = state.equipment[slot];
    if (!item) return state;
    
    return {
      equipment: {
        ...state.equipment,
        [slot]: null
      },
      inventory: [...state.inventory, item]
    };
  }),

  // Pet management
  addPet: (pet) => set((state) => ({
    pets: [...state.pets, { ...pet, id: Date.now() }]
  })),

  setActivePet: (petId) => set((state) => ({
    activePet: state.pets.find(p => p.id === petId) || null
  })),

  // Skill management
  learnSkill: (skill) => set((state) => ({
    skills: [...state.skills, skill],
    skillPoints: state.skillPoints - (skill.cost || 1)
  })),

  activateSkill: (skillId) => set((state) => {
    const skill = state.skills.find(s => s.id === skillId);
    if (!skill) return state;
    
    return {
      activeSkills: [...state.activeSkills, skill],
      player: {
        ...state.player,
        animation: 'cast'
      }
    };
  }),

  // Settings management
  toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
  toggleMusic: () => set((state) => ({ musicEnabled: !state.musicEnabled })),
  
  // Reset functions
  resetCombatLog: () => set({ combatLog: [] }),
  
  resetGame: () => set({
    player: {
      level: 1,
      experience: 0,
      expProgress: 0,
      coins: 100,
      gems: 10,
      health: 100,
      maxHealth: 100,
      defense: 10,
      attack: 15,
      position: { x: 0, z: 0 },
      animation: 'idle',
      avatar: {
        hair: 'default',
        outfit: 'basic',
        accessory: null,
        color: '#8b5cf6'
      },
      recentXP: null
    },
    gameMode: 'exploration',
    activeEffects: [],
    particles: [],
    notifications: [],
    combatLog: [],
    inventory: [],
    equipment: {
      weapon: null,
      armor: null,
      accessory: null
    },
    skills: [],
    activeSkills: [],
    skillPoints: 0,
    pets: [],
    activePet: null
  })
}));