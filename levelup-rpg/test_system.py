#!/usr/bin/env python3
"""
System Integration Test for LevelUP Coder
Tests all major features and endpoints
"""

import requests
import json
import time
import random
from datetime import datetime

BASE_URL = "http://localhost:8000"
API_URL = f"{BASE_URL}/api"

def print_success(msg):
    print(f"[SUCCESS] {msg}")

def print_error(msg):
    print(f"[ERROR] {msg}")

def print_info(msg):
    print(f"[INFO] {msg}")

def test_health():
    """Test health endpoint"""
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            print_success("Health check passed")
            return True
    except Exception as e:
        print_error(f"Health check failed: {e}")
    return False

def test_auth():
    """Test authentication flow"""
    username = f"testuser_{random.randint(1000, 9999)}"
    email = f"{username}@test.com"
    password = "testpass123"
    
    # Register
    try:
        response = requests.post(
            f"{API_URL}/auth/register",
            json={"username": username, "email": email, "password": password}
        )
        if response.status_code == 200:
            print_success(f"Registration successful for {username}")
        else:
            print_error(f"Registration failed: {response.text}")
            return None, None
    except Exception as e:
        print_error(f"Registration error: {e}")
        return None, None
    
    # Login
    try:
        response = requests.post(
            f"{API_URL}/auth/login",
            data={"username": username, "password": password}
        )
        if response.status_code == 200:
            token = response.json()["access_token"]
            print_success("Login successful")
            return token, username
        else:
            print_error(f"Login failed: {response.text}")
    except Exception as e:
        print_error(f"Login error: {e}")
    
    return None, None

def test_game_features(token):
    """Test game features"""
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test profile
    try:
        response = requests.get(f"{API_URL}/game/profile", headers=headers)
        if response.status_code == 200:
            profile = response.json()["profile"]
            print_success(f"Profile retrieved - Level {profile['level']}, XP: {profile['experience']}")
        else:
            print_error(f"Profile fetch failed: {response.text}")
    except Exception as e:
        print_error(f"Profile error: {e}")
    
    # Test coding session
    try:
        # Start session
        response = requests.post(
            f"{API_URL}/game/coding/start",
            json={"language": "python"},
            headers=headers
        )
        if response.status_code == 200:
            session = response.json()["session"]
            session_id = session["id"]
            print_success(f"Coding session started: {session_id}")
            
            # Simulate coding
            time.sleep(2)
            
            # End session
            response = requests.post(
                f"{API_URL}/game/coding/end/{session_id}",
                json={"lines_written": 50},
                headers=headers
            )
            if response.status_code == 200:
                result = response.json()
                print_success(f"Coding session ended - XP gained: {result['experience_gained']}")
        else:
            print_error(f"Coding session failed: {response.text}")
    except Exception as e:
        print_error(f"Coding session error: {e}")
    
    # Test dungeons
    try:
        response = requests.get(f"{API_URL}/game/dungeons", headers=headers)
        if response.status_code == 200:
            dungeons = response.json()["dungeons"]
            print_success(f"Retrieved {len(dungeons)} dungeons")
            
            if dungeons:
                # Enter first dungeon
                dungeon_id = dungeons[0]["id"]
                response = requests.post(
                    f"{API_URL}/game/dungeons/{dungeon_id}/enter",
                    headers=headers
                )
                if response.status_code == 200:
                    print_success(f"Entered dungeon: {dungeons[0]['name']}")
        else:
            print_error(f"Dungeons fetch failed: {response.text}")
    except Exception as e:
        print_error(f"Dungeons error: {e}")
    
    # Test quests
    try:
        response = requests.get(f"{API_URL}/game/quests", headers=headers)
        if response.status_code == 200:
            quests = response.json()
            print_success(f"Retrieved {len(quests['daily'])} daily and {len(quests['weekly'])} weekly quests")
        else:
            print_error(f"Quests fetch failed: {response.text}")
    except Exception as e:
        print_error(f"Quests error: {e}")
    
    # Test shop
    try:
        response = requests.get(f"{API_URL}/game/shop", headers=headers)
        if response.status_code == 200:
            items = response.json()["items"]
            print_success(f"Shop has {len(items)} items available")
        else:
            print_error(f"Shop fetch failed: {response.text}")
    except Exception as e:
        print_error(f"Shop error: {e}")
    
    # Test leaderboard
    try:
        response = requests.get(f"{API_URL}/game/leaderboard", headers=headers)
        if response.status_code == 200:
            leaderboard = response.json()["leaderboard"]
            print_success(f"Leaderboard has {len(leaderboard)} players")
        else:
            print_error(f"Leaderboard fetch failed: {response.text}")
    except Exception as e:
        print_error(f"Leaderboard error: {e}")

def main():
    print("=" * 50)
    print("LevelUP Coder System Integration Test")
    print("=" * 50)
    print()
    
    print_info("Testing backend connectivity...")
    if not test_health():
        print_error("Backend is not running! Start it with: cd levelup-rpg/backend && python -m app.main")
        return
    
    print()
    print_info("Testing authentication system...")
    token, username = test_auth()
    if not token:
        print_error("Authentication failed!")
        return
    
    print()
    print_info("Testing game features...")
    test_game_features(token)
    
    print()
    print("=" * 50)
    print_success("System test complete!")
    print()
    print_info("Frontend URL: http://localhost:5176")
    print_info("Backend URL: http://localhost:8000")
    print_info("API Docs: http://localhost:8000/docs")
    print()
    print_info(f"Test user created: {username} / testpass123")
    print("=" * 50)

if __name__ == "__main__":
    main()