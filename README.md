# LevelUP Coder - Architecture Documentation

## Overview

LevelUP Coder is a gamified coding education platform that transforms programming practice into an engaging RPG experience. The system combines real-time coding tracking, achievement systems, and interactive challenges with immersive 2D pixel art aesthetics.

## System Architecture

### Technology Stack

#### Backend
- **Framework**: FastAPI (Python 3.13+)
- **Database**: SQLite with SQLAlchemy ORM
- **Authentication**: JWT-based authentication
- **WebSocket**: Real-time communication for live updates
- **API Documentation**: Auto-generated OpenAPI/Swagger

#### Frontend
- **Framework**: React 19 with Vite
- **State Management**: Zustand
- **Routing**: React Router v6
- **Styling**: Tailwind CSS with custom pixel art components
- **3D Graphics**: Three.js with React Three Fiber
- **Animations**: GSAP and Framer Motion
- **Internationalization**: i18next (KO, EN, JA, ZH)
- **Real-time**: Socket.io client

## Core Components

### 1. Authentication System

```
Flow: User Registration → JWT Token Generation → Protected Routes
```

- **User Model**: Stores credentials and basic info
- **JWT Tokens**: 24-hour expiration with HS256 algorithm
- **Password Security**: Bcrypt hashing
- **Session Management**: Token refresh on activity

### 2. Game Mechanics Engine

#### Experience System
- **Base XP Calculation**: 1 XP per line of code
- **Multipliers**: Language-specific bonuses
- **Level Progression**: Exponential curve (level^2 * 100)

#### Currency System
- **Coins**: Earned through coding and quests
- **Gems**: Premium currency for special items
- **Exchange Rate**: 100 coins = 1 gem

### 3. Real-time Communication

```
WebSocket Architecture:
Client → WS Connection → ConnectionManager → Event Handlers
```

- **Connection Management**: User-specific channels
- **Event Types**:
  - `coding_update`: Track real-time coding progress
  - `xp_update`: Notify XP gains
  - `achievement_unlocked`: Instant achievement notifications
  - `battle_update`: Dungeon battle state changes

## Database Schema

### Core Tables

```sql
users
├── id (PK)
├── username (unique)
├── email (unique)
├── hashed_password
└── created_at

user_profiles
├── id (PK)
├── user_id (FK → users)
├── level
├── experience
├── coins
├── gems
├── coding_streak
├── avatar_data (JSON)
└── statistics (JSON)

coding_sessions
├── id (PK)
├── user_id (FK → users)
├── start_time
├── end_time
├── lines_written
├── xp_earned
└── project_name
```

### Game Content Tables

```sql
dungeons
├── id (PK)
├── name
├── difficulty
├── required_level
├── enemies (JSON)
└── rewards (JSON)

challenges
├── id (PK)
├── type (CTF, BUG_BOUNTY, SYSTEM_DESIGN)
├── difficulty
├── xp_reward
├── coin_reward
└── solution_hash

quests
├── id (PK)
├── type (DAILY, WEEKLY)
├── requirements (JSON)
├── rewards (JSON)
└── expiry_date
```

## Application Flow

### 1. User Journey

```
Entry → Authentication → Dashboard → Game Modes → Progress Tracking
```

1. **Registration/Login**
   - Form validation
   - API authentication
   - Token storage
   - Profile initialization

2. **Dashboard Access**
   - Load user profile
   - Fetch active quests
   - Display statistics
   - Initialize WebSocket

3. **Game Mode Selection**
   - Coding Mode: Real-time XP tracking
   - Dungeons: Turn-based battles
   - Challenges: CTF, Bug Bounty, System Design
   - Quests: Daily/Weekly objectives

### 2. Coding Session Flow

```python
Start Session → Track Activity → Calculate XP → Update Profile → End Session
```

1. **Session Initialization**
   ```python
   POST /api/game/coding/start
   → Create session record
   → Return session_id
   ```

2. **Real-time Tracking**
   ```javascript
   WebSocket: coding_update event
   → Lines of code counter
   → Character tracking
   → File modification count
   ```

3. **Session Completion**
   ```python
   POST /api/game/coding/end
   → Calculate total XP
   → Update user level
   → Check achievements
   → Return rewards
   ```

### 3. Battle System (Dungeons)

```
Select Dungeon → Initialize Battle → Turn-based Combat → Victory/Defeat → Rewards
```

1. **Battle Initialization**
   - Load enemy data
   - Set player stats
   - Initialize turn order

2. **Combat Loop**
   ```python
   while not battle_ended:
       player_action = await get_player_action()
       execute_action(player_action)
       enemy_action = calculate_enemy_action()
       execute_action(enemy_action)
       check_battle_status()
   ```

3. **Damage Calculation**
   ```python
   damage = base_damage * type_multiplier * critical_modifier
   # Type advantages: Fire > Grass > Water > Fire
   ```

## API Structure

### Authentication Endpoints
```
POST /api/auth/register     - User registration
POST /api/auth/login        - User login
GET  /api/auth/me           - Current user info
POST /api/auth/refresh      - Token refresh
```

### Game Endpoints
```
GET  /api/game/profile      - User game profile
POST /api/game/coding/start - Start coding session
POST /api/game/coding/end   - End coding session
GET  /api/game/dungeons     - Available dungeons
POST /api/game/dungeons/battle - Dungeon battle action
GET  /api/game/challenges   - Available challenges
POST /api/game/challenges/submit - Submit challenge solution
GET  /api/game/quests       - Active quests
POST /api/game/quests/complete - Complete quest
GET  /api/game/shop         - Shop inventory
POST /api/game/shop/purchase - Purchase item
GET  /api/game/inventory    - User inventory
POST /api/game/inventory/equip - Equip/unequip item
GET  /api/game/leaderboard  - Global rankings
```

## Frontend Architecture

### Component Hierarchy

```
App
├── AuthProvider (Context)
│   └── Router
│       ├── Public Routes
│       │   ├── Login
│       │   └── Register
│       └── Protected Routes
│           └── PixelLayout
│               ├── Header (Stats Bar)
│               ├── Navigation
│               └── Page Components
│                   ├── Dashboard
│                   ├── CodingMode
│                   ├── Dungeons
│                   ├── Challenges
│                   ├── Quests
│                   ├── Shop
│                   ├── Inventory
│                   ├── Leaderboard
│                   └── Profile
```

### State Management

```javascript
// Zustand Store Structure
gameStore
├── user
│   ├── profile
│   ├── stats
│   └── preferences
├── session
│   ├── currentSession
│   ├── sessionHistory
│   └── realTimeStats
├── game
│   ├── dungeons
│   ├── challenges
│   ├── quests
│   └── inventory
└── ui
    ├── notifications
    ├── modals
    └── loading
```

### Component Design Patterns

1. **Pixel Art Components**
   ```jsx
   // Consistent pixel art styling
   const PixelButton = ({ children, onClick }) => (
     <button className="pixel-button" onClick={onClick}>
       {children}
     </button>
   );
   ```

2. **Real-time Updates**
   ```javascript
   useEffect(() => {
     const ws = new WebSocket(WS_URL);
     ws.onmessage = (event) => {
       const data = JSON.parse(event.data);
       updateGameState(data);
     };
     return () => ws.close();
   }, []);
   ```

3. **Lazy Loading**
   ```javascript
   const Dungeons = lazy(() => import('./pages/Dungeons'));
   ```

## Performance Optimization

### Backend Optimizations
- **Database Indexing**: Indexed columns for frequent queries
- **Connection Pooling**: SQLAlchemy connection pool
- **Async Operations**: FastAPI async endpoints
- **Caching**: In-memory caching for static game data

### Frontend Optimizations
- **Code Splitting**: Route-based lazy loading
- **Memoization**: React.memo for expensive components
- **Virtual Scrolling**: For leaderboard and inventory lists
- **Asset Optimization**: Compressed images and lazy loading

## Security Measures

### Authentication Security
- **JWT Token Security**: Short expiration, secure storage
- **Password Policy**: Minimum 8 characters, bcrypt hashing
- **Rate Limiting**: API endpoint throttling
- **CORS Configuration**: Whitelisted origins only

### Data Validation
- **Input Sanitization**: Pydantic models for request validation
- **SQL Injection Prevention**: SQLAlchemy ORM parameterized queries
- **XSS Protection**: React's automatic escaping

## Deployment Architecture

### Development Environment
```
Backend:  http://localhost:8000
Frontend: http://localhost:5176
Database: SQLite (local file)
```

### Production Considerations
```
Backend:  HTTPS with SSL certificate
Frontend: CDN deployment (Vercel/Netlify)
Database: PostgreSQL with replication
Cache:    Redis for session management
Monitor:  Logging and error tracking
```

## Monitoring and Analytics

### Metrics Tracked
- **User Engagement**: Daily active users, session duration
- **Game Metrics**: XP earned, levels gained, items purchased
- **Performance**: API response times, error rates
- **System Health**: CPU usage, memory consumption, database queries

### Error Handling
```python
try:
    # Game logic
except GameException as e:
    log_error(e)
    return error_response(e.message)
except Exception as e:
    log_critical(e)
    return generic_error_response()
```

## Future Scalability

### Microservices Architecture
```
API Gateway
├── Auth Service
├── Game Service
├── Battle Service
├── Achievement Service
└── Analytics Service
```

### Database Sharding
- User data sharding by user_id
- Game content replication
- Read replicas for leaderboards

### Real-time Scaling
- WebSocket server clustering
- Redis pub/sub for inter-server communication
- Load balancing with sticky sessions

## Development Workflow

### Local Development
```bash
# Backend
cd backend
pip install -r requirements.txt
python -m app.main

# Frontend
cd frontend
npm install
npm run dev
```

### Testing Strategy
- **Unit Tests**: Individual function testing
- **Integration Tests**: API endpoint testing
- **E2E Tests**: User journey testing
- **Performance Tests**: Load testing with multiple users

### CI/CD Pipeline
```yaml
Pipeline:
  - Lint & Format
  - Run Tests
  - Build Application
  - Deploy to Staging
  - Run E2E Tests
  - Deploy to Production
```

## Conclusion

LevelUP Coder demonstrates a robust architecture combining modern web technologies with gamification principles. The system's modular design allows for easy feature additions and scaling while maintaining code quality and performance standards.