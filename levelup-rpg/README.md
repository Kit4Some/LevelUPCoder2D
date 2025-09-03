# 🎮 LevelUP Coder - Gamified Coding Platform

A revolutionary gamified coding education platform with RPG elements, real-time XP tracking, and immersive 2D pixel art graphics powered by Three.js and GSAP.

## 🌟 Features

### Core Gaming Systems
- **Real-time XP Tracking**: Gain experience points while coding
- **Level System**: Progress through levels with increasing challenges
- **Avatar Customization**: 2D pixel art avatars with extensive customization
- **Currency System**: Earn coins and gems to purchase items
- **Achievement System**: Unlock achievements for various accomplishments
- **Pet System**: Collect and train coding companions

### Game Modes
- **Coding Mode**: Real-time XP accumulation during coding sessions
- **Dungeon System**: Turn-based battles with difficulty tiers
- **Challenge Modes**:
  - CTF (Capture The Flag)
  - Bug Bounty
  - System Design
  - Commit Tracking
- **Quest System**: Daily and weekly quests with rewards
- **Guild System**: Team up with other coders

### Technical Features
- **Multi-language Support**: Korean, English, Japanese, Chinese
- **3D Effects**: Smooth animations with Three.js
- **Real-time Updates**: WebSocket connections for live data
- **Responsive Design**: Works on all devices
- **Sound System**: Immersive sound effects and background music

## 🚀 Quick Start

### Prerequisites
- Python 3.13+
- Node.js 18+
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd LevelUPCoder/levelup-rpg
```

2. **Backend Setup**
```bash
cd backend
pip install -r requirements.txt
python -m app.main
```
The backend will run on http://localhost:8000

3. **Frontend Setup**
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on http://localhost:5176

### Default Credentials
For testing, you can register a new account or use:
- Visit http://localhost:5176
- Click "Register" to create a new account
- Or use the test script to create a test user

## 📁 Project Structure

```
levelup-rpg/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── models/         # Database models
│   │   ├── routers/        # API routes
│   │   ├── services/       # Business logic
│   │   └── main.py         # Entry point
│   └── requirements.txt
│
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Page components
│   │   ├── stores/        # Zustand stores
│   │   ├── services/      # API services
│   │   └── locales/       # i18n translations
│   ├── package.json
│   └── vite.config.js
│
└── test_system.py         # System integration test
```

## 🎮 Game Mechanics

### Experience System
- **Coding XP**: 1 XP per line of code
- **Challenge XP**: Variable based on difficulty
- **Quest XP**: Fixed rewards for completion
- **Dungeon XP**: Based on enemy difficulty

### Currency
- **Coins**: Primary currency for shop items
- **Gems**: Premium currency for special items
- **Earned through**: Quests, challenges, achievements

### Battle System (Dungeons)
- Turn-based combat
- Type advantages (Fire > Grass > Water > Fire)
- Skills and abilities
- Boss battles with special mechanics

## 🔧 API Documentation

Visit http://localhost:8000/docs for interactive API documentation

### Key Endpoints
- `/api/auth/*` - Authentication
- `/api/game/profile` - User profile
- `/api/game/coding/*` - Coding sessions
- `/api/game/dungeons/*` - Dungeon system
- `/api/game/challenges/*` - Challenge modes
- `/api/game/quests/*` - Quest system
- `/api/game/shop/*` - Item shop
- `/api/game/leaderboard` - Rankings

## 🌐 Internationalization

Supported languages:
- 🇺🇸 English (en)
- 🇰🇷 Korean (ko)
- 🇯🇵 Japanese (ja)
- 🇨🇳 Chinese (zh)

Language can be changed in the app settings or via the language selector.

## 🛠️ Development

### Running Tests
```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test

# System integration test
python test_system.py
```

### Environment Variables
Create `.env` files in both backend and frontend directories:

**Backend `.env`:**
```
DATABASE_URL=sqlite:///./game.db
SECRET_KEY=your-secret-key-here
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
```

**Frontend `.env`:**
```
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```

## 🎨 Customization

### Adding New Avatar Items
1. Add item definition in `backend/app/models/game_models.py`
2. Create 3D model in `frontend/src/components/PixelAvatar.jsx`
3. Add to shop in `backend/app/routers/game.py`

### Creating New Quests
1. Define quest in `backend/app/services/quest_service.py`
2. Add quest UI in `frontend/src/pages/Quests.jsx`
3. Implement completion logic

### Adding Game Modes
1. Create new router in `backend/app/routers/`
2. Add frontend page in `frontend/src/pages/`
3. Update navigation in `frontend/src/components/Layout.jsx`

## 📊 Database Schema

The platform uses SQLite with SQLAlchemy ORM. Key models:
- `User` - Authentication and basic info
- `UserProfile` - Game statistics and progress
- `CodingSession` - Coding activity tracking
- `Dungeon` - Dungeon definitions
- `Challenge` - Challenge modes
- `Quest` - Daily/weekly quests
- `ShopItem` - Purchasable items
- `UserInventory` - User's items

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   - Backend: Change port in `app/main.py`
   - Frontend: Vite will auto-select next available port

2. **Database errors**
   - Delete `game.db` and restart backend to recreate

3. **Module not found**
   - Backend: `pip install -r requirements.txt`
   - Frontend: `npm install`

4. **CORS errors**
   - Ensure backend CORS settings match frontend URL

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📜 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Three.js for 3D graphics
- GSAP for animations
- FastAPI for backend framework
- React for frontend framework
- Tailwind CSS for styling

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check the API docs at http://localhost:8000/docs
- Review the test script for usage examples

---

Made with ❤️ for developers who love gaming and coding!