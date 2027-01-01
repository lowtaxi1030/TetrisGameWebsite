from __future__ import annotations

# import time
import os
from pathlib import Path

import flask
from dotenv import load_dotenv

load_dotenv()

DATABASE_TYPE = os.getenv("DATABASE_TYPE", "sqlite").lower()

if DATABASE_TYPE == "sqlite":
    from .database import sqlite_db as db
elif DATABASE_TYPE == "postgres":
    from .database import postgres_db as db
else:
    raise ValueError(f"不支援的資料庫類型：{DATABASE_TYPE}")

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app = flask.Flask(
    __name__,
    template_folder=FRONTEND_DIR / "templates",
    static_folder=FRONTEND_DIR / "static",
)

db.init_db()


# 註冊路由
@app.route("/")
def index():
    return flask.render_template("index.html")


@app.route("/settings")
def settings_page():
    return flask.render_template("settings.html")


@app.route("/normal/grid_size_select")
def grid_size_select_page():
    return flask.render_template("normal/grid_size_select.html")


@app.route("/normal/difficulty_select")
def difficulty_select_page():
    return flask.render_template("normal/difficulty_select.html")


@app.route("/normal/game")
def game_page():
    return flask.render_template("normal/game.html")


@app.route("/upgrade")
def upgrade_index_page():
    return flask.render_template("upgrade/index.html")


@app.route("/upgrade/game")
def upgrade_game_page():
    return flask.render_template("upgrade/game.html")

@app.route("/upgrade/shop")
def upgrade_shop_page():
    return flask.render_template("upgrade/shop.html")

@app.route("/upgrade/market")
def upgrade_market_page():
    return flask.render_template("upgrade/market.html")

@app.route("/upgrade/collection")
def upgrade_collection_page():
    return flask.render_template("upgrade/collection.html")



@app.route("/api/highest-scores", methods=["GET"])
def get_highest_scores():
    return db.get_all_highest_scores()


@app.route("/api/highest-scores", methods=["POST"])
def update_highest_score():
    result = flask.request.get_json()
    if not isinstance(result, dict):
        flask.abort(400, "Expected a JSON object")

    grid_size = result.get("grid_size")
    score = result.get("score")
    if type(grid_size) is not int or grid_size <= 0:
        flask.abort(400, "grid_size must be a positive integer")
    if type(score) is not int or score < 0:
        flask.abort(400, "score must be a non-negative integer")

    difficulty = result.get("difficulty")
    if not isinstance(difficulty, str):
        flask.abort(400, "difficulty must be a string")

    db.update_highest_score(grid_size, difficulty, score)
    return {"highest_score": db.get_highest_score(grid_size, difficulty)}


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
