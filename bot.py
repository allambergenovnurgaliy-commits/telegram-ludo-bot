import asyncio
import os
import sys
from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command
from aiogram.types import Message, ChatMemberUpdated
from aiogram.fsm.storage.memory import MemoryStorage
from tournament import tournament_router

# Sozlamalar
API_TOKEN = os.getenv("BOT_TOKEN")

# Bot va dispatcherni ishga tushirish
bot = Bot(token=API_TOKEN)
dp = Dispatcher(storage=MemoryStorage())
dp.include_router(tournament_router)

async def main() -> None:
    await dp.start_polling(bot)

if name == "main":
    asyncio.run(main())
