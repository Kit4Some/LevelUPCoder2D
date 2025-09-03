from sqlalchemy import Column, Integer, String, DateTime, JSON, Float, ForeignKey, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    level = Column(Integer, default=1)
    experience = Column(Integer, default=0)
    experience_to_next_level = Column(Integer, default=100)
    class_type = Column(String, default="Novice")
    subclass = Column(String, nullable=True)
    github_username = Column(String, nullable=True)
    avatar_config = Column(JSON, default={})
    stats = Column(JSON, default={
        "strength": 10,
        "intelligence": 10,
        "agility": 10,
        "wisdom": 10,
        "charisma": 10
    })
    created_at = Column(DateTime, default=datetime.utcnow)
    last_active = Column(DateTime, default=datetime.utcnow)
    
    character = relationship("Character", back_populates="user", uselist=False)
    activities = relationship("Activity", back_populates="user")
    achievements = relationship("Achievement", back_populates="user")
    skills = relationship("Skill", back_populates="user")

class Character(Base):
    __tablename__ = "characters"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    sprite_config = Column(JSON, default={
        "body": "default",
        "hair": "style1",
        "hair_color": "#000000",
        "skin_tone": "#f5deb3",
        "outfit": "novice",
        "accessories": []
    })
    equipment = Column(JSON, default={
        "weapon": None,
        "armor": None,
        "accessory": None
    })
    
    user = relationship("User", back_populates="character")

class Activity(Base):
    __tablename__ = "activities"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    type = Column(String)
    source = Column(String)
    description = Column(String)
    experience_gained = Column(Integer)
    timestamp = Column(DateTime, default=datetime.utcnow)
    metadata = Column(JSON, default={})
    
    user = relationship("User", back_populates="activities")

class Achievement(Base):
    __tablename__ = "achievements"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String)
    description = Column(String)
    icon = Column(String)
    rarity = Column(String)
    unlocked_at = Column(DateTime, default=datetime.utcnow)
    
    user = relationship("User", back_populates="achievements")

class Skill(Base):
    __tablename__ = "skills"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String)
    category = Column(String)
    level = Column(Integer, default=1)
    experience = Column(Integer, default=0)
    max_level = Column(Integer, default=10)
    
    user = relationship("User", back_populates="skills")

class Quest(Base):
    __tablename__ = "quests"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    description = Column(String)
    type = Column(String)
    difficulty = Column(String)
    experience_reward = Column(Integer)
    requirements = Column(JSON, default={})
    is_daily = Column(Boolean, default=False)
    is_weekly = Column(Boolean, default=False)