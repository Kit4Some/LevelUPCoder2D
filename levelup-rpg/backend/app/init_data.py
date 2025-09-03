from sqlalchemy.orm import Session
from .database import engine, SessionLocal, Base
from .models.models import User
from .models.game_models import (
    Dungeon, Challenge, Quest, ShopItem, BugBounty,
    DifficultyLevel, GameMode, QuestType, ItemType
)
from datetime import datetime, timedelta
import json


def init_sample_data():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    try:
        dungeons = [
            {
                "name": "Python Basics Dungeon",
                "description": "Master the fundamentals of Python programming",
                "difficulty": DifficultyLevel.EASY,
                "required_level": 1,
                "experience_reward": 500,
                "coin_reward": 100,
                "gem_reward": 5,
                "challenges": [
                    {"id": 1, "title": "Variable Declaration", "points": 100},
                    {"id": 2, "title": "Loop Mastery", "points": 150},
                    {"id": 3, "title": "Function Creation", "points": 200}
                ],
                "time_limit_minutes": 60
            },
            {
                "name": "Algorithm Tower",
                "description": "Conquer complex algorithmic challenges",
                "difficulty": DifficultyLevel.HARD,
                "required_level": 10,
                "experience_reward": 2000,
                "coin_reward": 500,
                "gem_reward": 20,
                "challenges": [
                    {"id": 1, "title": "Binary Search Implementation", "points": 300},
                    {"id": 2, "title": "Dynamic Programming", "points": 500},
                    {"id": 3, "title": "Graph Traversal", "points": 400}
                ],
                "time_limit_minutes": 120
            },
            {
                "name": "Security Fortress",
                "description": "CTF-style security challenges",
                "difficulty": DifficultyLevel.EXTREME,
                "required_level": 20,
                "experience_reward": 5000,
                "coin_reward": 1500,
                "gem_reward": 50,
                "challenges": [
                    {"id": 1, "title": "SQL Injection Prevention", "points": 600},
                    {"id": 2, "title": "XSS Vulnerability Fix", "points": 700},
                    {"id": 3, "title": "Encryption Implementation", "points": 800}
                ],
                "time_limit_minutes": 180
            }
        ]
        
        for dungeon_data in dungeons:
            existing = db.query(Dungeon).filter(Dungeon.name == dungeon_data["name"]).first()
            if not existing:
                dungeon = Dungeon(**dungeon_data)
                db.add(dungeon)
        
        challenges = [
            {
                "type": GameMode.CODING,
                "title": "FizzBuzz Challenge",
                "description": "Implement the classic FizzBuzz problem",
                "difficulty": DifficultyLevel.EASY,
                "problem_statement": "Write a program that prints numbers from 1 to 100...",
                "test_cases": [
                    {"input": "15", "output": "FizzBuzz"},
                    {"input": "3", "output": "Fizz"},
                    {"input": "5", "output": "Buzz"}
                ],
                "experience_reward": 100,
                "coin_reward": 50,
                "time_limit_minutes": 15,
                "category": "Basic Programming",
                "tags": ["loops", "conditions", "modulo"]
            },
            {
                "type": GameMode.CTF,
                "title": "Hidden Flag",
                "description": "Find the hidden flag in the code",
                "difficulty": DifficultyLevel.MEDIUM,
                "problem_statement": "Analyze the provided code and find the hidden flag...",
                "test_cases": [],
                "experience_reward": 500,
                "coin_reward": 200,
                "time_limit_minutes": 30,
                "category": "Security",
                "tags": ["reverse-engineering", "cryptography"]
            },
            {
                "type": GameMode.SYSTEM_DESIGN,
                "title": "Design URL Shortener",
                "description": "Design a scalable URL shortening service",
                "difficulty": DifficultyLevel.HARD,
                "problem_statement": "Design a system like bit.ly that can handle millions of requests...",
                "test_cases": [],
                "experience_reward": 1000,
                "coin_reward": 500,
                "time_limit_minutes": 60,
                "category": "System Design",
                "tags": ["scalability", "database", "caching"]
            }
        ]
        
        for challenge_data in challenges:
            existing = db.query(Challenge).filter(Challenge.title == challenge_data["title"]).first()
            if not existing:
                challenge = Challenge(**challenge_data)
                db.add(challenge)
        
        quests = [
            {
                "type": QuestType.DAILY,
                "title": "Code for 30 Minutes",
                "description": "Spend at least 30 minutes coding today",
                "requirements": {"coding_minutes": 30},
                "coin_reward": 100,
                "gem_reward": 2,
                "experience_reward": 200,
                "start_date": datetime.now(),
                "end_date": datetime.now() + timedelta(days=1)
            },
            {
                "type": QuestType.DAILY,
                "title": "Complete 3 Challenges",
                "description": "Complete any 3 challenges",
                "requirements": {"challenges_completed": 3},
                "coin_reward": 150,
                "gem_reward": 3,
                "experience_reward": 300,
                "start_date": datetime.now(),
                "end_date": datetime.now() + timedelta(days=1)
            },
            {
                "type": QuestType.WEEKLY,
                "title": "7-Day Coding Streak",
                "description": "Code every day for a week",
                "requirements": {"streak_days": 7},
                "coin_reward": 1000,
                "gem_reward": 20,
                "experience_reward": 2000,
                "start_date": datetime.now(),
                "end_date": datetime.now() + timedelta(days=7)
            }
        ]
        
        for quest_data in quests:
            existing = db.query(Quest).filter(Quest.title == quest_data["title"]).first()
            if not existing:
                quest = Quest(**quest_data)
                db.add(quest)
        
        shop_items = [
            {
                "name": "Developer Cap",
                "description": "A stylish cap for dedicated developers",
                "type": ItemType.HAT,
                "price_coins": 100,
                "rarity": "common",
                "model_data": {"model": "cap_01", "color": "#2563eb"},
                "preview_image": "/assets/items/dev_cap.png",
                "required_level": 1
            },
            {
                "name": "Ninja Mask",
                "description": "For stealthy bug hunters",
                "type": ItemType.ACCESSORY,
                "price_coins": 500,
                "rarity": "rare",
                "model_data": {"model": "mask_ninja", "color": "#000000"},
                "preview_image": "/assets/items/ninja_mask.png",
                "required_level": 5
            },
            {
                "name": "Golden Keyboard",
                "description": "The ultimate coding weapon",
                "type": ItemType.WEAPON,
                "price_gems": 50,
                "rarity": "legendary",
                "model_data": {"model": "keyboard_gold", "effects": ["sparkle"]},
                "preview_image": "/assets/items/golden_keyboard.png",
                "required_level": 20
            },
            {
                "name": "Matrix Background",
                "description": "Digital rain background effect",
                "type": ItemType.BACKGROUND,
                "price_coins": 300,
                "rarity": "uncommon",
                "model_data": {"effect": "matrix_rain", "color": "#00ff00"},
                "preview_image": "/assets/items/matrix_bg.png",
                "required_level": 3
            },
            {
                "name": "Debug Duck",
                "description": "Your rubber duck debugging companion",
                "type": ItemType.PET,
                "price_coins": 1000,
                "rarity": "epic",
                "model_data": {"model": "duck_01", "animations": ["idle", "happy"]},
                "preview_image": "/assets/items/debug_duck.png",
                "required_level": 10
            },
            {
                "name": "Hacker Hoodie",
                "description": "Classic hacker style hoodie",
                "type": ItemType.CLOTHES,
                "price_coins": 250,
                "rarity": "common",
                "model_data": {"model": "hoodie_01", "color": "#1f2937"},
                "preview_image": "/assets/items/hacker_hoodie.png",
                "required_level": 2
            },
            {
                "name": "Lightning Effect",
                "description": "Electrifying coding aura",
                "type": ItemType.EFFECT,
                "price_gems": 30,
                "rarity": "rare",
                "model_data": {"effect": "lightning", "intensity": "medium"},
                "preview_image": "/assets/items/lightning_effect.png",
                "required_level": 15
            }
        ]
        
        for item_data in shop_items:
            existing = db.query(ShopItem).filter(ShopItem.name == item_data["name"]).first()
            if not existing:
                item = ShopItem(**item_data)
                db.add(item)
        
        bug_bounties = [
            {
                "title": "Fix Memory Leak in User Service",
                "description": "Identify and fix the memory leak causing performance issues",
                "severity": DifficultyLevel.MEDIUM,
                "repository_url": "https://github.com/levelup/user-service",
                "issue_number": 42,
                "coin_reward": 1000,
                "gem_reward": 10,
                "experience_reward": 1500,
                "deadline": datetime.now() + timedelta(days=7)
            },
            {
                "title": "Security Audit - Authentication Module",
                "description": "Review and improve security in the auth module",
                "severity": DifficultyLevel.HARD,
                "repository_url": "https://github.com/levelup/auth",
                "issue_number": 15,
                "coin_reward": 2000,
                "gem_reward": 25,
                "experience_reward": 3000,
                "deadline": datetime.now() + timedelta(days=14)
            }
        ]
        
        for bounty_data in bug_bounties:
            existing = db.query(BugBounty).filter(BugBounty.title == bounty_data["title"]).first()
            if not existing:
                bounty = BugBounty(**bounty_data)
                db.add(bounty)
        
        db.commit()
        print("Sample data initialized successfully!")
        
    except Exception as e:
        print(f"Error initializing data: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    init_sample_data()