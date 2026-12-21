import sqlite3
from contextlib import closing

from .. import config


def get_connection():
    conn = sqlite3.connect(config.DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with closing(get_connection()) as connection:
        with connection:
            connection.execute(
                """
                CREATE TABLE IF NOT EXISTS highest_scores (
                    grid_size INTEGER NOT NULL,
                    difficulty TEXT NOT NULL,
                    score INTEGER NOT NULL,
                    PRIMARY KEY (grid_size, difficulty)
                );
                """,
            )


def get_highest_score(grid_size: int, difficulty: str) -> int:
    with closing(get_connection()) as connection:
        with connection:
            cursor = connection.execute(
                """
                SELECT score FROM highest_scores
                WHERE grid_size = ? AND difficulty = ?;
                """,
                (grid_size, difficulty),
            )

            result = cursor.fetchone()
            return result["score"] if result is not None else 0


def get_all_highest_scores():
    with closing(get_connection()) as connection:

        with connection:
            cursor = connection.execute(
                """
                SELECT grid_size, difficulty, score
                FROM highest_scores
                ORDER BY grid_size, difficulty;
                """,
            )
            result = cursor.fetchall()
        result_dict = {"scores": []}
        for r in result:
            if not result_dict["scores"] or all(item["grid_size"] != r["grid_size"] for item in result_dict["scores"]):
                result_dict["scores"].append(
                    {
                        "grid_size": r["grid_size"],
                        "difficulties": {
                            r["difficulty"]: r["score"],
                        },
                    }
                )
            else:
                score_item = next(item for item in result_dict["scores"] if r["grid_size"] == item["grid_size"])
                score_item["difficulties"][r["difficulty"]] = r["score"]
        return result_dict


def update_highest_score(grid_size: int, difficulty: str, score: int):
    with closing(get_connection()) as connection:
        with connection:
            connection.execute(
                """
                INSERT INTO highest_scores (grid_size, difficulty, score)
                VALUES (?, ?, ?)
                ON CONFLICT (grid_size, difficulty)
                DO UPDATE SET
                    score = MAX(highest_scores.score, EXCLUDED.score);
                """,
                (grid_size, difficulty, score),
            )
