import os
import random
from dataclasses import dataclass, field
from typing import Dict, List, Optional
from aiogram import Router

tournament_router = Router()

@tournament_router.message(Command(commands=["start_tournament"]))
async def cmd_start_tournament(message: Message) -> None:
    # Turnir boshlash mantigʻi
    await message.answer(
        "Turnir boshlandi! Barcha ishtirokchilar ro‘yxatga olinmoqda. \n\nEslatma: Turnir 10 daqiqa ichida yoki 64 ta odam qo‘shilgandan so‘ng avtomatik ishga tushadi!"
    )
