from flask import Flask
from .config import Config
from .database.db import db
from flask_migrate import Migrate
from flask_cors import CORS
from flask_jwt_extended import JWTManager
import os
import sys

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PROJECT_ROOT = os.path.dirname(BASE_DIR)

if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

migrate= Migrate()
jwt = JWTManager()


def create_app():
    app= Flask(__name__)
    app.config.from_object(Config)
    from app.models.area_model import Area
    from app.models.attendance_model import Attendance
    from app.models.permission_model import Permission
    from app.models.schedule_model import Schedule
    from app.models.user_model import User
    from app.models.user_face_model import UserFace

   

    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)

    #RUTAS

    from app.routes.user_routes import user_bp
    app.register_blueprint(user_bp)

    from app.routes.user_face_routes import user_face_bp
    app.register_blueprint(user_face_bp)

    from app.routes.area_routes import area_bp
    app.register_blueprint(area_bp)

    from app.routes.attendance_routes import attendance_bp
    app.register_blueprint(attendance_bp)

    from app.routes.permission_routes import permission_bp
    app.register_blueprint(permission_bp)

    from app.routes.schedule_routes import schedule_bp
    app.register_blueprint(schedule_bp)


    CORS(app)
    return app