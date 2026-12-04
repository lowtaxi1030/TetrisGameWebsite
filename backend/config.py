from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

DATABASE_PATH = BASE_DIR / "data" / "game.db"
DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)

GRID_SIZE = 15
