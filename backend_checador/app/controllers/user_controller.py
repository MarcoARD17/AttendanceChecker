from app.models.user_model import User
from app.database.db import db

from werkzeug.security import check_password_hash, generate_password_hash
from flask_jwt_extended import create_access_token
import os
from uuid import uuid4
from datetime import datetime

from app.controllers.user_face_controller import delete_user_faces


# ===========================
# Authentication
# ===========================

from flask_jwt_extended import create_access_token

def login_user(email, password):
    user = User.query.filter_by(email=email).first()
    
    if user and check_password_hash(user.password, password):
        # Asegurar que identity sea string
        access_token = create_access_token(identity=str(user.id))
        return access_token
    
    return None


# ===========================
# Create User
# ===========================
def create_user(data):

    user = User(
        name=data["name"],
        email=data["email"],
        password=generate_password_hash(data["password"]),
        embedding_path="",
        role=data.get("role", "employee"),
        state="active",
        schedule_id=data["schedule_id"],
        area_id=data["area_id"]
    )

    db.session.add(user)
    db.session.commit()

    return user


# ===========================
# Update User
# ===========================

def update_user(user_id, updated_data):

    user = User.query.get(user_id)

    if not user:
        return None

    for key, value in updated_data.items():

        if key == "password":
            setattr(user, key, generate_password_hash(value))

        else:
            setattr(user, key, value)

    db.session.commit()

    return user


# ===========================
# Update Face
# ===========================
#De momento, no usarlos
""" def update_face(user_id, image_file):

    user = User.query.get(user_id)

    if not user:
        return None

    image_name = f"{uuid4()}.jpg"

    image_folder = os.path.join("storage", "faces")

    os.makedirs(image_folder, exist_ok=True)

    image_path = os.path.join(image_folder, image_name)

    image_file.save(image_path)

    user.faces = image_path

    db.session.commit()

    return user """


# ===========================
# Change User Status
# ===========================

def toggle_user_status(user_id, state):

    user = User.query.get(user_id)

    if not user:
        return None

    user.state = state

    db.session.commit()

    return user


# ===========================
# Get Users
# ===========================

def get_users():

    return User.query.all()


def get_user(user_id):

    return User.query.get(user_id)


# ===========================
# Delete User
# ===========================

def delete_user(user_id):

    user = User.query.get(user_id)

    if not user:
        return None


    delete_user_faces(user_id)
    db.session.delete(user)
    db.session.commit()

    return user