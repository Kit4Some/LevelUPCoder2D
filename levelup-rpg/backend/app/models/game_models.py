from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text, JSON, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
import enum
from ..database import Base


class DifficultyLevel(enum.Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"
    EXTREME = "extreme"
    LEGENDARY = "legendary"


class GameMode(enum.Enum):
    CODING = "coding"
    DUNGEON = "dungeon"
    CTF = "ctf"
    COMMIT = "commit"
    BUG_BOUNTY = "bug_bounty"
    SYSTEM_DESIGN = "system_design"


class QuestType(enum.Enum):
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    SPECIAL = "special"


class ItemType(enum.Enum):
    HAT = "hat"
    CLOTHES = "clothes"
    WEAPON = "weapon"
    ACCESSORY = "accessory"
    BACKGROUND = "background"
    EFFECT = "effect"
    PET = "pet"


class UserProfile(Base):
    __tablename__ = "user_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    
    level = Column(Integer, default=1)
    experience = Column(Integer, default=0)
    total_experience = Column(Integer, default=0)
    coins = Column(Integer, default=100)
    gems = Column(Integer, default=10)
    
    coding_streak = Column(Integer, default=0)
    last_coding_date = Column(DateTime, nullable=True)
    total_coding_time = Column(Integer, default=0)
    
    preferred_language = Column(String(10), default="en")
    
    avatar_data = Column(JSON, default={})
    achievements = Column(JSON, default=[])
    statistics = Column(JSON, default={})
    
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, onupdate=func.now())
    
    user = relationship("User", back_populates="profile", foreign_keys=[user_id])
    coding_sessions = relationship("CodingSession", back_populates="user_profile")
    dungeon_progress = relationship("DungeonProgress", back_populates="user_profile")
    quest_progress = relationship("QuestProgress", back_populates="user_profile")
    inventory = relationship("UserInventory", back_populates="user_profile")
    challenge_completions = relationship("ChallengeCompletion", back_populates="user_profile")


class CodingSession(Base):
    __tablename__ = "coding_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_profile_id = Column(Integer, ForeignKey("user_profiles.id"))
    
    start_time = Column(DateTime, server_default=func.now())
    end_time = Column(DateTime, nullable=True)
    duration_minutes = Column(Integer, default=0)
    
    lines_written = Column(Integer, default=0)
    characters_typed = Column(Integer, default=0)
    files_modified = Column(Integer, default=0)
    
    experience_gained = Column(Integer, default=0)
    coins_earned = Column(Integer, default=0)
    
    language = Column(String(50), nullable=True)
    project_name = Column(String(255), nullable=True)
    
    user_profile = relationship("UserProfile", back_populates="coding_sessions")


class Dungeon(Base):
    __tablename__ = "dungeons"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255))
    description = Column(Text)
    difficulty = Column(SQLEnum(DifficultyLevel))
    
    required_level = Column(Integer, default=1)
    experience_reward = Column(Integer)
    coin_reward = Column(Integer)
    gem_reward = Column(Integer, default=0)
    
    challenges = Column(JSON)
    time_limit_minutes = Column(Integer, nullable=True)
    
    created_at = Column(DateTime, server_default=func.now())
    active = Column(Boolean, default=True)
    
    progress = relationship("DungeonProgress", back_populates="dungeon")


class DungeonProgress(Base):
    __tablename__ = "dungeon_progress"
    
    id = Column(Integer, primary_key=True, index=True)
    user_profile_id = Column(Integer, ForeignKey("user_profiles.id"))
    dungeon_id = Column(Integer, ForeignKey("dungeons.id"))
    
    started_at = Column(DateTime, server_default=func.now())
    completed_at = Column(DateTime, nullable=True)
    
    challenges_completed = Column(JSON, default=[])
    is_completed = Column(Boolean, default=False)
    score = Column(Integer, default=0)
    
    user_profile = relationship("UserProfile", back_populates="dungeon_progress")
    dungeon = relationship("Dungeon", back_populates="progress")


class Challenge(Base):
    __tablename__ = "challenges"
    
    id = Column(Integer, primary_key=True, index=True)
    type = Column(SQLEnum(GameMode))
    title = Column(String(255))
    description = Column(Text)
    difficulty = Column(SQLEnum(DifficultyLevel))
    
    problem_statement = Column(Text)
    test_cases = Column(JSON)
    solution_template = Column(Text, nullable=True)
    hints = Column(JSON, default=[])
    
    experience_reward = Column(Integer)
    coin_reward = Column(Integer)
    time_limit_minutes = Column(Integer, nullable=True)
    
    category = Column(String(100))
    tags = Column(JSON, default=[])
    
    created_at = Column(DateTime, server_default=func.now())
    active = Column(Boolean, default=True)
    
    completions = relationship("ChallengeCompletion", back_populates="challenge")


class ChallengeCompletion(Base):
    __tablename__ = "challenge_completions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_profile_id = Column(Integer, ForeignKey("user_profiles.id"))
    challenge_id = Column(Integer, ForeignKey("challenges.id"))
    
    completed_at = Column(DateTime, server_default=func.now())
    time_taken_minutes = Column(Integer)
    score = Column(Integer)
    solution = Column(Text)
    
    user_profile = relationship("UserProfile", back_populates="challenge_completions")
    challenge = relationship("Challenge", back_populates="completions")


class Quest(Base):
    __tablename__ = "quests"
    
    id = Column(Integer, primary_key=True, index=True)
    type = Column(SQLEnum(QuestType))
    title = Column(String(255))
    description = Column(Text)
    
    requirements = Column(JSON)
    
    coin_reward = Column(Integer)
    gem_reward = Column(Integer, default=0)
    experience_reward = Column(Integer)
    item_rewards = Column(JSON, default=[])
    
    start_date = Column(DateTime)
    end_date = Column(DateTime)
    
    active = Column(Boolean, default=True)
    
    progress = relationship("QuestProgress", back_populates="quest")


class QuestProgress(Base):
    __tablename__ = "quest_progress"
    
    id = Column(Integer, primary_key=True, index=True)
    user_profile_id = Column(Integer, ForeignKey("user_profiles.id"))
    quest_id = Column(Integer, ForeignKey("quests.id"))
    
    started_at = Column(DateTime, server_default=func.now())
    completed_at = Column(DateTime, nullable=True)
    
    progress_data = Column(JSON, default={})
    is_completed = Column(Boolean, default=False)
    claimed = Column(Boolean, default=False)
    
    user_profile = relationship("UserProfile", back_populates="quest_progress")
    quest = relationship("Quest", back_populates="progress")


class ShopItem(Base):
    __tablename__ = "shop_items"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255))
    description = Column(Text)
    type = Column(SQLEnum(ItemType))
    
    price_coins = Column(Integer)
    price_gems = Column(Integer, nullable=True)
    
    rarity = Column(String(50))
    
    model_data = Column(JSON)
    preview_image = Column(String(500))
    
    required_level = Column(Integer, default=1)
    limited_edition = Column(Boolean, default=False)
    stock = Column(Integer, nullable=True)
    
    created_at = Column(DateTime, server_default=func.now())
    active = Column(Boolean, default=True)
    
    inventories = relationship("UserInventory", back_populates="item")


class UserInventory(Base):
    __tablename__ = "user_inventory"
    
    id = Column(Integer, primary_key=True, index=True)
    user_profile_id = Column(Integer, ForeignKey("user_profiles.id"))
    item_id = Column(Integer, ForeignKey("shop_items.id"))
    
    purchased_at = Column(DateTime, server_default=func.now())
    equipped = Column(Boolean, default=False)
    quantity = Column(Integer, default=1)
    
    user_profile = relationship("UserProfile", back_populates="inventory")
    item = relationship("ShopItem", back_populates="inventories")


class GitActivity(Base):
    __tablename__ = "git_activities"
    
    id = Column(Integer, primary_key=True, index=True)
    user_profile_id = Column(Integer, ForeignKey("user_profiles.id"))
    
    commit_hash = Column(String(100))
    repository = Column(String(255))
    message = Column(Text)
    
    files_changed = Column(Integer)
    additions = Column(Integer)
    deletions = Column(Integer)
    
    experience_gained = Column(Integer)
    timestamp = Column(DateTime, server_default=func.now())


class BugBounty(Base):
    __tablename__ = "bug_bounties"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255))
    description = Column(Text)
    severity = Column(SQLEnum(DifficultyLevel))
    
    repository_url = Column(String(500))
    issue_number = Column(Integer, nullable=True)
    
    coin_reward = Column(Integer)
    gem_reward = Column(Integer, default=0)
    experience_reward = Column(Integer)
    
    deadline = Column(DateTime, nullable=True)
    active = Column(Boolean, default=True)
    
    submissions = relationship("BugBountySubmission", back_populates="bounty")


class BugBountySubmission(Base):
    __tablename__ = "bug_bounty_submissions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_profile_id = Column(Integer, ForeignKey("user_profiles.id"))
    bounty_id = Column(Integer, ForeignKey("bug_bounties.id"))
    
    description = Column(Text)
    pull_request_url = Column(String(500), nullable=True)
    
    submitted_at = Column(DateTime, server_default=func.now())
    reviewed_at = Column(DateTime, nullable=True)
    
    status = Column(String(50), default="pending")
    reviewer_feedback = Column(Text, nullable=True)
    
    bounty = relationship("BugBounty", back_populates="submissions")