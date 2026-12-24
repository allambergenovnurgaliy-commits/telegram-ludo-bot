import os
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from game import LudoGame
games = {}
app = FastAPI(title="Ludo Bot Server")

class MoveRequest(BaseModel):
    user_id: int
    color: str
    piece_id: int
    steps: int

games["default"] = LudoGame()

@app.get("/game/state")
async def get_state() -> Dict[str, Any]:
    return games["default"].get_game_state()

@app.post("/game/add_player")
async def add_player(payload: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    user_id = payload.get("user_id")
    color = payload.get("color")
    if not user_id or not color:
        raise HTTPException(status_code=400, detail="Missing user_id or color")
    game = games.get("default")
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    player = game.add_player(user_id=int(user_id), color=color)
    if not player:
        raise HTTPException(status_code=400, detail="Invalid or duplicate color")
    return {"status": "added", "player": {"user_id": player.user_id, "color": player.color}}

@app.post("/game/roll")
async def roll_dice(payload: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    user_id = payload.get("user_id")
    if not user_id:
        raise HTTPException(status_code=400, detail="Missing user_id")
    game = games.get("default")
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    current_player = game.get_current_player()
    if not current_player or current_player.user_id != int(user_id):
        raise HTTPException(status_code=403, detail="Not your turn")
    steps = game.roll_dice()
    return {"status": "rolled", "steps": steps}

@app.post("/game/move")
async def move_piece(payload: MoveRequest) -> Optional[Dict[str, Any]]:
    game = games.get("default")
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    player = game.get_current_player()
    if not player or player.user_id != payload.user_id:
        raise HTTPException(status_code=403, detail="Not your turn")
    success = game.move_piece(
        player=player,
        piece_id=payload.piece_id,
        steps=payload.steps,
    )
    if not success:
        raise HTTPException(status_code=400, detail="Invalid move")
    return {"status": "moved", "success": True}

if __name__ == "__main__":
    
 uvicorn.run("server:app", host="0.0.0.0", port=10000)  
