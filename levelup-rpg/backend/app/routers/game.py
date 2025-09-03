from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta
from ..database import get_db
from ..models.game_models import (
    UserProfile, CodingSession, Dungeon, DungeonProgress,
    Challenge, ChallengeCompletion, Quest, QuestProgress,
    ShopItem, UserInventory, GitActivity, BugBounty,
    BugBountySubmission, DifficultyLevel, GameMode, QuestType, ItemType
)
from ..models.models import User
from ..auth import get_current_user
from ..i18n.translations import get_translation
from pydantic import BaseModel
import json
import random


router = APIRouter(prefix="/api/game", tags=["game"])


class CodingSessionStart(BaseModel):
    project_name: Optional[str] = None
    language: Optional[str] = None


class CodingSessionEnd(BaseModel):
    session_id: int
    lines_written: int
    characters_typed: int
    files_modified: int


class ChallengeSubmission(BaseModel):
    challenge_id: int
    solution: str
    time_taken_minutes: int


class PurchaseRequest(BaseModel):
    item_id: int
    use_gems: bool = False


class EquipRequest(BaseModel):
    item_id: int
    equip: bool = True


@router.get("/profile")
async def get_user_profile(
    lang: str = Query("en"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        profile = UserProfile(
            user_id=current_user.id,
            preferred_language=lang,
            avatar_data={
                "base": "default",
                "equipped": {}
            }
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)
    
    xp_for_next_level = calculate_xp_for_level(profile.level + 1)
    xp_progress = profile.experience / xp_for_next_level * 100
    
    return {
        "profile": {
            "id": profile.id,
            "level": profile.level,
            "experience": profile.experience,
            "experience_progress": xp_progress,
            "experience_needed": xp_for_next_level,
            "coins": profile.coins,
            "gems": profile.gems,
            "coding_streak": profile.coding_streak,
            "avatar_data": profile.avatar_data,
            "statistics": profile.statistics
        },
        "translations": {
            "level": get_translation(lang, "level"),
            "experience": get_translation(lang, "experience"),
            "coins": get_translation(lang, "coins"),
            "gems": get_translation(lang, "gems")
        }
    }


@router.post("/coding/start")
async def start_coding_session(
    session_data: CodingSessionStart,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    session = CodingSession(
        user_profile_id=profile.id,
        project_name=session_data.project_name,
        language=session_data.language
    )
    db.add(session)
    
    today = datetime.now().date()
    if profile.last_coding_date:
        last_date = profile.last_coding_date.date()
        if last_date == today - timedelta(days=1):
            profile.coding_streak += 1
        elif last_date != today:
            profile.coding_streak = 1
    else:
        profile.coding_streak = 1
    
    profile.last_coding_date = datetime.now()
    
    db.commit()
    db.refresh(session)
    
    return {
        "session_id": session.id,
        "message": get_translation(profile.preferred_language, "coding.session_started"),
        "streak": profile.coding_streak
    }


@router.post("/coding/end")
async def end_coding_session(
    session_data: CodingSessionEnd,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    session = db.query(CodingSession).filter(
        CodingSession.id == session_data.session_id,
        CodingSession.user_profile_id == profile.id
    ).first()
    
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session.end_time = datetime.now()
    duration = (session.end_time - session.start_time).total_seconds() / 60
    session.duration_minutes = int(duration)
    session.lines_written = session_data.lines_written
    session.characters_typed = session_data.characters_typed
    session.files_modified = session_data.files_modified
    
    xp_earned = calculate_coding_xp(duration, session_data.lines_written, session_data.characters_typed)
    coins_earned = int(xp_earned * 0.5)
    
    if profile.coding_streak > 7:
        xp_earned = int(xp_earned * 1.5)
        coins_earned = int(coins_earned * 1.5)
    
    session.experience_gained = xp_earned
    session.coins_earned = coins_earned
    
    profile.experience += xp_earned
    profile.total_experience += xp_earned
    profile.coins += coins_earned
    profile.total_coding_time += session.duration_minutes
    
    check_level_up(profile, db)
    
    db.commit()
    
    return {
        "experience_gained": xp_earned,
        "coins_earned": coins_earned,
        "total_experience": profile.experience,
        "level": profile.level,
        "message": get_translation(
            profile.preferred_language,
            "coding.session_ended",
            xp=xp_earned,
            coins=coins_earned
        )
    }


@router.get("/dungeons")
async def get_dungeons(
    difficulty: Optional[DifficultyLevel] = None,
    lang: str = Query("en"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Dungeon).filter(Dungeon.active == True)
    if difficulty:
        query = query.filter(Dungeon.difficulty == difficulty)
    
    dungeons = query.all()
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    
    dungeon_list = []
    for dungeon in dungeons:
        progress = db.query(DungeonProgress).filter(
            DungeonProgress.user_profile_id == profile.id,
            DungeonProgress.dungeon_id == dungeon.id
        ).first()
        
        dungeon_list.append({
            "id": dungeon.id,
            "name": dungeon.name,
            "description": dungeon.description,
            "difficulty": get_translation(lang, f"difficulty.{dungeon.difficulty.value}"),
            "required_level": dungeon.required_level,
            "experience_reward": dungeon.experience_reward,
            "coin_reward": dungeon.coin_reward,
            "gem_reward": dungeon.gem_reward,
            "is_completed": progress.is_completed if progress else False,
            "can_enter": profile.level >= dungeon.required_level
        })
    
    return dungeon_list


@router.post("/dungeons/{dungeon_id}/enter")
async def enter_dungeon(
    dungeon_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    dungeon = db.query(Dungeon).filter(Dungeon.id == dungeon_id).first()
    
    if not dungeon:
        raise HTTPException(status_code=404, detail="Dungeon not found")
    
    if profile.level < dungeon.required_level:
        raise HTTPException(status_code=403, detail="Level requirement not met")
    
    existing_progress = db.query(DungeonProgress).filter(
        DungeonProgress.user_profile_id == profile.id,
        DungeonProgress.dungeon_id == dungeon_id,
        DungeonProgress.is_completed == False
    ).first()
    
    if existing_progress:
        return {
            "progress_id": existing_progress.id,
            "challenges": dungeon.challenges,
            "challenges_completed": existing_progress.challenges_completed
        }
    
    progress = DungeonProgress(
        user_profile_id=profile.id,
        dungeon_id=dungeon_id
    )
    db.add(progress)
    db.commit()
    db.refresh(progress)
    
    return {
        "progress_id": progress.id,
        "challenges": dungeon.challenges,
        "time_limit": dungeon.time_limit_minutes
    }


@router.get("/challenges")
async def get_challenges(
    mode: Optional[GameMode] = None,
    difficulty: Optional[DifficultyLevel] = None,
    lang: str = Query("en"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Challenge).filter(Challenge.active == True)
    if mode:
        query = query.filter(Challenge.type == mode)
    if difficulty:
        query = query.filter(Challenge.difficulty == difficulty)
    
    challenges = query.all()
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    
    challenge_list = []
    for challenge in challenges:
        completion = db.query(ChallengeCompletion).filter(
            ChallengeCompletion.user_profile_id == profile.id,
            ChallengeCompletion.challenge_id == challenge.id
        ).first()
        
        challenge_list.append({
            "id": challenge.id,
            "type": get_translation(lang, f"modes.{challenge.type.value}"),
            "title": challenge.title,
            "description": challenge.description,
            "difficulty": get_translation(lang, f"difficulty.{challenge.difficulty.value}"),
            "experience_reward": challenge.experience_reward,
            "coin_reward": challenge.coin_reward,
            "category": challenge.category,
            "tags": challenge.tags,
            "is_completed": completion is not None,
            "best_score": completion.score if completion else None
        })
    
    return challenge_list


@router.post("/challenges/submit")
async def submit_challenge(
    submission: ChallengeSubmission,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    challenge = db.query(Challenge).filter(Challenge.id == submission.challenge_id).first()
    
    if not challenge:
        raise HTTPException(status_code=404, detail="Challenge not found")
    
    score = calculate_challenge_score(submission.time_taken_minutes, challenge.time_limit_minutes)
    
    completion = ChallengeCompletion(
        user_profile_id=profile.id,
        challenge_id=challenge.id,
        time_taken_minutes=submission.time_taken_minutes,
        score=score,
        solution=submission.solution
    )
    db.add(completion)
    
    profile.experience += challenge.experience_reward
    profile.total_experience += challenge.experience_reward
    profile.coins += challenge.coin_reward
    
    check_level_up(profile, db)
    
    db.commit()
    
    return {
        "score": score,
        "experience_gained": challenge.experience_reward,
        "coins_earned": challenge.coin_reward,
        "new_level": profile.level,
        "total_experience": profile.experience
    }


@router.get("/quests")
async def get_quests(
    quest_type: Optional[QuestType] = None,
    lang: str = Query("en"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    
    query = db.query(Quest).filter(
        Quest.active == True,
        Quest.start_date <= datetime.now(),
        Quest.end_date >= datetime.now()
    )
    if quest_type:
        query = query.filter(Quest.type == quest_type)
    
    quests = query.all()
    
    quest_list = []
    for quest in quests:
        progress = db.query(QuestProgress).filter(
            QuestProgress.user_profile_id == profile.id,
            QuestProgress.quest_id == quest.id
        ).first()
        
        if not progress:
            progress = QuestProgress(
                user_profile_id=profile.id,
                quest_id=quest.id,
                progress_data={}
            )
            db.add(progress)
            db.commit()
            db.refresh(progress)
        
        quest_list.append({
            "id": quest.id,
            "type": get_translation(lang, f"quest.{quest.type.value}"),
            "title": quest.title,
            "description": quest.description,
            "requirements": quest.requirements,
            "coin_reward": quest.coin_reward,
            "gem_reward": quest.gem_reward,
            "experience_reward": quest.experience_reward,
            "progress": progress.progress_data,
            "is_completed": progress.is_completed,
            "claimed": progress.claimed,
            "end_date": quest.end_date.isoformat()
        })
    
    return quest_list


@router.post("/quests/{quest_id}/claim")
async def claim_quest_reward(
    quest_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    progress = db.query(QuestProgress).filter(
        QuestProgress.user_profile_id == profile.id,
        QuestProgress.quest_id == quest_id
    ).first()
    
    if not progress:
        raise HTTPException(status_code=404, detail="Quest progress not found")
    
    if not progress.is_completed:
        raise HTTPException(status_code=400, detail="Quest not completed")
    
    if progress.claimed:
        raise HTTPException(status_code=400, detail="Reward already claimed")
    
    quest = db.query(Quest).filter(Quest.id == quest_id).first()
    
    profile.coins += quest.coin_reward
    profile.gems += quest.gem_reward
    profile.experience += quest.experience_reward
    profile.total_experience += quest.experience_reward
    
    progress.claimed = True
    progress.completed_at = datetime.now()
    
    check_level_up(profile, db)
    
    db.commit()
    
    return {
        "coins_earned": quest.coin_reward,
        "gems_earned": quest.gem_reward,
        "experience_gained": quest.experience_reward,
        "new_level": profile.level
    }


@router.get("/shop")
async def get_shop_items(
    item_type: Optional[ItemType] = None,
    lang: str = Query("en"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    
    query = db.query(ShopItem).filter(ShopItem.active == True)
    if item_type:
        query = query.filter(ShopItem.type == item_type)
    
    items = query.all()
    
    item_list = []
    for item in items:
        owned = db.query(UserInventory).filter(
            UserInventory.user_profile_id == profile.id,
            UserInventory.item_id == item.id
        ).first()
        
        item_list.append({
            "id": item.id,
            "name": item.name,
            "description": item.description,
            "type": item.type.value,
            "price_coins": item.price_coins,
            "price_gems": item.price_gems,
            "rarity": item.rarity,
            "preview_image": item.preview_image,
            "required_level": item.required_level,
            "owned": owned is not None,
            "equipped": owned.equipped if owned else False,
            "can_purchase": profile.level >= item.required_level and (
                profile.coins >= item.price_coins if not item.price_gems
                else profile.gems >= item.price_gems
            )
        })
    
    return {
        "items": item_list,
        "user_coins": profile.coins,
        "user_gems": profile.gems
    }


@router.post("/shop/purchase")
async def purchase_item(
    purchase: PurchaseRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    item = db.query(ShopItem).filter(ShopItem.id == purchase.item_id).first()
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    if profile.level < item.required_level:
        raise HTTPException(status_code=403, detail="Level requirement not met")
    
    existing = db.query(UserInventory).filter(
        UserInventory.user_profile_id == profile.id,
        UserInventory.item_id == item.id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Item already owned")
    
    if purchase.use_gems and item.price_gems:
        if profile.gems < item.price_gems:
            raise HTTPException(status_code=400, detail="Insufficient gems")
        profile.gems -= item.price_gems
    else:
        if profile.coins < item.price_coins:
            raise HTTPException(status_code=400, detail="Insufficient coins")
        profile.coins -= item.price_coins
    
    inventory_item = UserInventory(
        user_profile_id=profile.id,
        item_id=item.id
    )
    db.add(inventory_item)
    
    if item.limited_edition and item.stock:
        item.stock -= 1
        if item.stock == 0:
            item.active = False
    
    db.commit()
    
    return {
        "success": True,
        "message": get_translation(profile.preferred_language, "shop.purchase_success"),
        "remaining_coins": profile.coins,
        "remaining_gems": profile.gems
    }


@router.post("/inventory/equip")
async def equip_item(
    equip_request: EquipRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    inventory_item = db.query(UserInventory).filter(
        UserInventory.user_profile_id == profile.id,
        UserInventory.item_id == equip_request.item_id
    ).first()
    
    if not inventory_item:
        raise HTTPException(status_code=404, detail="Item not found in inventory")
    
    item = db.query(ShopItem).filter(ShopItem.id == equip_request.item_id).first()
    
    if equip_request.equip:
        same_type_items = db.query(UserInventory).join(ShopItem).filter(
            UserInventory.user_profile_id == profile.id,
            ShopItem.type == item.type,
            UserInventory.equipped == True
        ).all()
        
        for other_item in same_type_items:
            other_item.equipped = False
        
        inventory_item.equipped = True
        
        avatar_data = profile.avatar_data or {"equipped": {}}
        avatar_data["equipped"][item.type.value] = item.model_data
        profile.avatar_data = avatar_data
    else:
        inventory_item.equipped = False
        
        avatar_data = profile.avatar_data or {"equipped": {}}
        if item.type.value in avatar_data["equipped"]:
            del avatar_data["equipped"][item.type.value]
        profile.avatar_data = avatar_data
    
    db.commit()
    
    return {
        "success": True,
        "message": get_translation(profile.preferred_language, "shop.item_equipped"),
        "avatar_data": profile.avatar_data
    }


@router.get("/leaderboard")
async def get_leaderboard(
    limit: int = Query(10, le=100),
    db: Session = Depends(get_db)
):
    top_users = db.query(UserProfile).order_by(
        UserProfile.total_experience.desc()
    ).limit(limit).all()
    
    leaderboard = []
    for rank, profile in enumerate(top_users, 1):
        user = db.query(User).filter(User.id == profile.user_id).first()
        leaderboard.append({
            "rank": rank,
            "username": user.username,
            "level": profile.level,
            "total_experience": profile.total_experience,
            "coding_streak": profile.coding_streak,
            "avatar_data": profile.avatar_data
        })
    
    return leaderboard


def calculate_xp_for_level(level: int) -> int:
    """Calculate XP required for a specific level."""
    return 100 * (level ** 2)


def calculate_coding_xp(minutes: float, lines: int, characters: int) -> int:
    """Calculate XP earned from a coding session."""
    time_xp = int(minutes * 2)
    lines_xp = lines * 5
    char_xp = int(characters * 0.1)
    return time_xp + lines_xp + char_xp


def calculate_challenge_score(time_taken: int, time_limit: Optional[int]) -> int:
    """Calculate score for challenge completion."""
    base_score = 1000
    if time_limit:
        time_bonus = max(0, (time_limit - time_taken) * 10)
        return base_score + time_bonus
    return base_score


def check_level_up(profile: UserProfile, db: Session):
    """Check if user has leveled up and update accordingly."""
    while profile.experience >= calculate_xp_for_level(profile.level + 1):
        profile.experience -= calculate_xp_for_level(profile.level + 1)
        profile.level += 1
        
        profile.gems += 5
        profile.coins += 100 * profile.level