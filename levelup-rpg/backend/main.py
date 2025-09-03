from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional, List
import uvicorn
from pydantic import BaseModel
from passlib.context import CryptContext
import jwt
from jwt.exceptions import InvalidTokenError
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="LevelUp RPG API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-here-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

class UserBase(BaseModel):
    username: str
    email: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    level: int = 1
    experience: int = 0
    class_type: str = "Novice"
    avatar_config: dict = {}
    github_username: Optional[str] = None
    created_at: datetime

class Character(BaseModel):
    user_id: int
    sprite_config: dict
    equipment: dict = {}
    skills: List[dict] = []
    achievements: List[dict] = []

class ExperienceGain(BaseModel):
    user_id: int
    amount: int
    source: str
    description: str

class ClassChange(BaseModel):
    user_id: int
    new_class: str

@app.get("/")
async def root():
    return {"message": "LevelUp RPG API", "version": "1.0.0"}

@app.post("/api/users/register", response_model=User)
async def register(user: UserCreate):
    return {"id": 1, **user.dict(), "level": 1, "experience": 0, "class_type": "Novice", "created_at": datetime.now()}

@app.post("/api/users/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": form_data.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/users/{user_id}", response_model=User)
async def get_user(user_id: int):
    return {
        "id": user_id,
        "username": "testuser",
        "email": "test@example.com",
        "level": 1,
        "experience": 0,
        "class_type": "Novice",
        "avatar_config": {},
        "created_at": datetime.now()
    }

@app.post("/api/experience/add")
async def add_experience(exp_gain: ExperienceGain):
    return {"success": True, "new_level": 1, "new_experience": exp_gain.amount}

@app.post("/api/class/change")
async def change_class(class_change: ClassChange):
    available_classes = ["Warrior", "Mage", "Rogue", "Healer", "Architect", "Bug Hunter"]
    if class_change.new_class not in available_classes:
        raise HTTPException(status_code=400, detail="Invalid class type")
    return {"success": True, "new_class": class_change.new_class}

@app.get("/api/leaderboard")
async def get_leaderboard():
    return [
        {"rank": 1, "username": "coder1", "level": 42, "class": "Architect"},
        {"rank": 2, "username": "hacker2", "level": 38, "class": "Bug Hunter"},
        {"rank": 3, "username": "dev3", "level": 35, "class": "Warrior"},
    ]

@app.post("/api/github/sync")
async def sync_github(username: str):
    return {"success": True, "commits_synced": 150, "experience_gained": 1500}

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)