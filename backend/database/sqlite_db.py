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
            connection.execute("""
                CREATE TABLE IF NOT EXISTS highest_scores (
                    grid_size INTEGER PRIMARY KEY,
                    score INTEGER NOT NULL
                );
            """)

            connection.execute(
                """
                INSERT INTO highest_scores (grid_size, score)
                VALUES (?, ?)
                ON CONFLICT (grid_size) DO NOTHING;
                """,
                (config.GRID_SIZE, 0),
            )


def get_highest_score(grid_size: int) -> int:
    with closing(get_connection()) as connection:
        with connection:
            cursor = connection.execute(
                """
                SELECT score FROM highest_scores
                WHERE grid_size = ?;
                """,
                (grid_size,),
            )

            result = cursor.fetchone()
            return result["score"] if result is not None else 0


def get_all_highest_scores():
    with closing(get_connection()) as connection:

        with connection:
            cursor = connection.execute(
                """
                SELECT grid_size, score
                FROM highest_scores
                ORDER BY grid_size;
                """,
            )
            result = cursor.fetchall()
            return [{"grid_size": row["grid_size"], "score": row["score"]} for row in result]


def update_highest_score(grid_size: int, score: int):
    with closing(get_connection()) as connection:
        with connection:
            connection.execute(
                """
                INSERT INTO highest_scores (grid_size, score)
                VALUES (?, ?)
                ON CONFLICT (grid_size)
                DO UPDATE SET
                    score = MAX(highest_scores.score, EXCLUDED.score);
                """,
                (grid_size, score),
            )
