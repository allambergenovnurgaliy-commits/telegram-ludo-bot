from typing import Dict, List, Optional, Any
import random
from dataclasses import dataclass, field

COLORS = ["red", "green", "yellow", "blue"]

@dataclass
class Piece:
    color: str
    id: int
    home_position: int
    position: Optional[int] = None
    is_home: bool = True
    is_finished: bool = False

@dataclass
class Player:
    user_id: int
    color: str
    pieces: List[Piece] = field(default_factory=list)

    def __post_init__(self):
        for i in range(4):
            self.pieces.append(Piece(color=self.color, id=i, home_position=i))

class LudoGame:
    def init(self):
        self.board_length: int = 52
        self.players: Dict[str, Player] = {}
        self.turn_order: List[str] = COLORS.copy()
        
        self.current_turn_index: int = 0
        self.winners: List[Player] = []

    def add_player(self, user_id: int, color: str) -> Optional[Player]:
        if color not in self.players and len(self.players) < 4:
            player = Player(user_id=user_id, color=color)
            self.players[color] = player
            return player
        return None

    def roll_dice(self) -> int:
        return random.randint(1, 6)

    def get_current_player(self) -> Optional[Player]:
        if not self.players:
            return None
        current_color = self.turn_order[self.current_turn_index]
        return self.players.get(current_color)

    def move_piece(self, player: Player, piece_id: int, steps: int) -> bool:
        piece = next((p for p in player.pieces if p.id == piece_id), None)
        if not piece:
            return False

        if piece.is_home:
            if steps != 6:
                return False
            piece.is_home = False
            piece.position = 0
            return True

        new_pos = piece.position + steps
        if new_pos > 51:
            return False
        if new_pos == 51:
            piece.position = 51
            piece.is_finished = True
            return True
        piece.position = new_pos
        return True

    def get_game_state(self) -> Dict[str, Any]:
        state = {
            "board_length": self.board_length,
            "players": {},
            "current_turn": self.get_current_player().color if self.get_current_player() else None,
            "winners": [p.color for p in self.winners],
        }
        for color, player in self.players.items():
            state["players"][color] = {
                "user_id": player.user_id,
                "pieces": [
                    {
                        "id": p.id,
                        "color": p.color,
                        "position": p.position,
                        "is_home": p.is_home,
                        "is_finished": p.is_finished,
                    }
                    for p in player.pieces
                ],
            }
        return state
