import os

from psycopg_pool import ConnectionPool

# from .. import config

pool = ConnectionPool(
    conninfo=os.environ["DATABASE_URL"],
    min_size=1,
    max_size=5,
)


def init_db():
    with pool.connection() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS highest_scores (
                grid_size INTEGER NOT NULL,
                difficulty TEXT NOT NULL,
                score INTEGER NOT NULL,
                PRIMARY KEY (grid_size, difficulty)
            );
        """)


def get_highest_score(grid_size: int, difficulty: str) -> int:
    with pool.connection() as connection:
        cursor = connection.execute(
            """
            SELECT score FROM highest_scores
            WHERE grid_size = %s AND difficulty = %s;
            """,
            (grid_size, difficulty),
        )

        result = cursor.fetchone()
        return result[0] if result is not None else 0


def get_all_highest_scores():
    with pool.connection() as connection:
        with connection.cursor() as cursor:
            cursor.execute(
                """
                SELECT grid_size, difficulty, score
                FROM highest_scores
                ORDER BY grid_size, difficulty;
                """,
            )
            result = cursor.fetchall()
            """[
                {"grid_size": 10, "difficulty": "easy", "score": 100},
                {"grid_size": 10, "difficulty": "hard", "score": 300},
                {"grid_size": 15, "difficulty": "easy", "score": 200},
            ]"""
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
    with pool.connection() as connection:
        connection.execute(
            """
            INSERT INTO highest_scores (grid_size, difficulty, score)
            VALUES (%s, %s, %s)
            ON CONFLICT (grid_size, difficulty)
            DO UPDATE SET
                score = GREATEST(highest_scores.score, EXCLUDED.score);
            """,
            (grid_size, difficulty, score),
        )
