"""Seed database with default categories, achievements, and optional test users."""

import asyncio

from passlib.context import CryptContext
from sqlalchemy import select

from app.database import async_session, engine, Base
from app.models import Category, Achievement, User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

CATEGORIES = [
    # NEEDS (40%)
    {"name": "Rent", "icon": "🏠", "budget_type": "need", "monthly_budget": 3000000, "is_system": True},
    {"name": "Groceries", "icon": "🛒", "budget_type": "need", "monthly_budget": 1000000, "is_system": True},
    {"name": "Utilities", "icon": "💡", "budget_type": "need", "monthly_budget": 500000, "is_system": True},
    {"name": "Transport", "icon": "🚗", "budget_type": "need", "monthly_budget": 300000, "is_system": True},
    {"name": "Insurance", "icon": "🛡️", "budget_type": "need", "monthly_budget": 400000, "is_system": True},
    {"name": "Medical", "icon": "🏥", "budget_type": "need", "monthly_budget": 200000, "is_system": True},
    {"name": "EMIs", "icon": "🏦", "budget_type": "need", "monthly_budget": 0, "is_system": True},
    # WANTS (20%)
    {"name": "Dining Out", "icon": "🍕", "budget_type": "want", "monthly_budget": 800000, "is_system": True},
    {"name": "Entertainment", "icon": "🎬", "budget_type": "want", "monthly_budget": 300000, "is_system": True},
    {"name": "Shopping", "icon": "🛍️", "budget_type": "want", "monthly_budget": 500000, "is_system": True},
    {"name": "Subscriptions", "icon": "📱", "budget_type": "want", "monthly_budget": 150000, "is_system": True},
    {"name": "Personal Care", "icon": "💇", "budget_type": "want", "monthly_budget": 200000, "is_system": True},
    # SAVINGS (40%)
    {"name": "Emergency Fund", "icon": "🚨", "budget_type": "save", "monthly_budget": 0, "is_system": True},
    {"name": "Investments", "icon": "📈", "budget_type": "save", "monthly_budget": 0, "is_system": True},
    {"name": "PPF", "icon": "🏛️", "budget_type": "save", "monthly_budget": 0, "is_system": True},
    {"name": "Mutual Funds", "icon": "📊", "budget_type": "save", "monthly_budget": 0, "is_system": True},
]

ACHIEVEMENTS = [
    # COMMON
    {"code": "first_transaction", "name": "First Step", "description": "Log your first transaction", "icon": "👣", "category": "milestone", "rarity": "common", "points": 10},
    {"code": "first_sms_import", "name": "Inbox Inspector", "description": "Import transactions from SMS or email", "icon": "📩", "category": "milestone", "rarity": "common", "points": 10},
    {"code": "first_goal", "name": "Dream Planner", "description": "Set your first financial goal", "icon": "🎯", "category": "milestone", "rarity": "common", "points": 10},
    {"code": "first_challenge", "name": "Challenger Approaching", "description": "Complete your first challenge", "icon": "⚔️", "category": "challenge", "rarity": "common", "points": 20},
    {"code": "streak_3", "name": "Three's Company", "description": "3-day logging streak", "icon": "🔥", "category": "streak", "rarity": "common", "points": 15},
    {"code": "first_review", "name": "Mirror Mirror", "description": "Complete your first weekly review", "icon": "🪞", "category": "milestone", "rarity": "common", "points": 10},
    {"code": "ten_transactions", "name": "Getting Started", "description": "Log 10 transactions", "icon": "🔟", "category": "milestone", "rarity": "common", "points": 20},
    # UNCOMMON
    {"code": "streak_7", "name": "Week Warrior", "description": "7-day logging streak", "icon": "🗡️", "category": "streak", "rarity": "uncommon", "points": 50},
    {"code": "no_spend_3", "name": "Monk Mode", "description": "3 no-spend days in a week", "icon": "🧘", "category": "frugal", "rarity": "uncommon", "points": 50},
    {"code": "under_budget_all", "name": "Budget Ninja", "description": "All categories under budget in a month", "icon": "🥷", "category": "frugal", "rarity": "uncommon", "points": 100},
    {"code": "saved_1l", "name": "One Down", "description": "Save 1 lakh towards emergency fund", "icon": "💰", "category": "saving", "rarity": "uncommon", "points": 75},
    {"code": "challenge_won_3", "name": "Hat Trick", "description": "Win 3 challenges", "icon": "🎩", "category": "challenge", "rarity": "uncommon", "points": 75},
    {"code": "streak_21", "name": "Habit Forming", "description": "21-day logging streak", "icon": "🌱", "category": "streak", "rarity": "uncommon", "points": 100},
    {"code": "side_income_first", "name": "Hustle Begins", "description": "Log your first side income", "icon": "💼", "category": "milestone", "rarity": "uncommon", "points": 30},
    # RARE
    {"code": "streak_30", "name": "Monthly Master", "description": "30-day logging streak", "icon": "📅", "category": "streak", "rarity": "rare", "points": 200},
    {"code": "saved_3l", "name": "Quarter There", "description": "3 lakh emergency fund", "icon": "🏔️", "category": "saving", "rarity": "rare", "points": 150},
    {"code": "savings_rate_50", "name": "Half In", "description": "50% savings rate in a month", "icon": "🎯", "category": "saving", "rarity": "rare", "points": 200},
    {"code": "challenge_won_10", "name": "Veteran", "description": "Win 10 challenges", "icon": "🎖️", "category": "challenge", "rarity": "rare", "points": 200},
    {"code": "streak_66", "name": "Habit Locked", "description": "66-day streak - science says habit formed!", "icon": "🔒", "category": "streak", "rarity": "rare", "points": 300},
    {"code": "revenue_3_streams", "name": "Diversified", "description": "3+ active revenue streams", "icon": "🌊", "category": "milestone", "rarity": "rare", "points": 150},
    {"code": "season_won_3", "name": "Three-peat", "description": "Win 3 monthly seasons", "icon": "👑", "category": "challenge", "rarity": "rare", "points": 300},
    # EPIC
    {"code": "saved_6l", "name": "Halfway Hero", "description": "6 lakh emergency fund", "icon": "🦸", "category": "saving", "rarity": "epic", "points": 500},
    {"code": "streak_100", "name": "Centurion", "description": "100-day logging streak", "icon": "💯", "category": "streak", "rarity": "epic", "points": 500},
    {"code": "savings_rate_50_x3", "name": "Consistent Saver", "description": "50% savings rate for 3 consecutive months", "icon": "📈", "category": "saving", "rarity": "epic", "points": 500},
    {"code": "total_points_10k", "name": "Point Machine", "description": "Earn 10,000 total points", "icon": "⚡", "category": "milestone", "rarity": "epic", "points": 500},
    # LEGENDARY
    {"code": "saved_12l", "name": "Fort Knox", "description": "12 lakh emergency fund complete! Phase 1 done!", "icon": "🏰", "category": "saving", "rarity": "legendary", "points": 2000},
    {"code": "streak_365", "name": "Year of Discipline", "description": "365-day logging streak", "icon": "🌟", "category": "streak", "rarity": "legendary", "points": 2000},
    {"code": "fire_started", "name": "FIRE Lit", "description": "Begin Phase 2 investing", "icon": "🔥", "category": "milestone", "rarity": "legendary", "points": 1000},
    {"code": "season_won_6", "name": "Half Year Monarch", "description": "Win 6 monthly seasons", "icon": "🏆", "category": "challenge", "rarity": "legendary", "points": 1500},
    # SECRET
    {"code": "secret_sync", "name": "Monkey See Monkey Do", "description": "Both log within 60 seconds of each other", "icon": "🐒", "category": "secret", "rarity": "rare", "points": 100},
]


async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as session:
        # Seed categories
        existing = await session.execute(select(Category).limit(1))
        if not existing.scalar_one_or_none():
            for cat_data in CATEGORIES:
                session.add(Category(**cat_data))
            print(f"Seeded {len(CATEGORIES)} categories")

        # Seed achievements
        existing = await session.execute(select(Achievement).limit(1))
        if not existing.scalar_one_or_none():
            for ach_data in ACHIEVEMENTS:
                session.add(Achievement(**ach_data))
            print(f"Seeded {len(ACHIEVEMENTS)} achievements")

        await session.commit()
        print("Seed complete!")


if __name__ == "__main__":
    asyncio.run(seed())
