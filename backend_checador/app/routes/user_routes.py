from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.models.user_model import User

from app.controllers.user_controller import (
    create_user,
    login_user,
    update_user,
    toggle_user_status,
    get_users,
    get_user,
    delete_user
)

from app.controllers.user_face_controller import add_faces, delete_user_faces
from core.face_service import FaceRecognitionService



user_bp = Blueprint("users", __name__, url_prefix="/users")
face_service=FaceRecognitionService()



# ===============================
# Create User
# ===============================

@user_bp.route("/register", methods=["POST"])
def register():
    data = request.form
    images = request.files.getlist("image")

    reply = face_service.validate_registration(images)
    if not reply["success"]:
        return jsonify({"error": reply["message"]}), 400

    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"error": "Email already exists."}), 400

    user = create_user(data)
    result = add_faces(user.id, user.name, images)   # ya guarda imágenes y embedding
    embedding_path = result["embedding_path"]

    # Actualizar usuario con la ruta del embedding
    update_user(user.id, {"embedding_path": embedding_path})

    return jsonify({
        "msg": "User created successfully.",
        "user": user.id
    }), 201


# ===============================
# Login con email y password
# ===============================

@user_bp.route("/login", methods=["POST"])
def login():

    data = request.json

    token = login_user(
        data["email"],
        data["password"]
    )

    if token:

        return jsonify({
            "access_token":token
        }),200

    return jsonify({
        "msg":"Invalid credentials."
    }),401


# ===============================
# Update User
# ===============================

@user_bp.route("/update/<int:user_id>", methods=["PUT"])
def update(user_id):

    data = request.json

    user = update_user(user_id, data)

    if user:

        return jsonify({
            "msg":"User updated.",
            "user":user.to_dict()
        }),200

    return jsonify({
        "msg":"User not found."
    }),404


# ===============================
# Change Status
# ===============================

@user_bp.route("/change/<int:user_id>/status", methods=["PATCH"])
def change_status(user_id):

    data = request.json

    user = toggle_user_status(
        user_id,
        data["state"]
    )

    if user:

        return jsonify({
            "msg":"Status updated.",
            "state":user.state
        }),200

    return jsonify({
        "msg":"User not found."
    }),404


# ===============================
# Get One User
# ===============================

@user_bp.route("/get/<int:user_id>", methods=["GET"])
def get(user_id):

    user = get_user(user_id)

    if user:

        return jsonify(user.to_dict()),200

    return jsonify({
        "msg":"User not found."
    }),404


# ===============================
# Get All Users
# ===============================

@user_bp.route("/get-all", methods=["GET"])
def get_all():

    users = get_users()

    return jsonify(
        [user.to_dict() for user in users]
    )


# ===============================
# Delete User
# ===============================

@user_bp.route("/delete/<int:user_id>", methods=["DELETE"])
def delete(user_id):

    user = delete_user(user_id)
    if user:       
        return jsonify({
            "msg":"User deleted."
        }),200
    

    return jsonify({
        "msg":"User not found."
    }),404

@user_bp.route("/me", methods=["GET"])
@jwt_required()  # Asegurar que está decorado
def get_current_user():
    try:
        user_id = get_jwt_identity()  # Esto devuelve string
        # Convertir a int para buscar en BD
        user = get_user(int(user_id))
        
        if not user:
            return jsonify({"msg": "User not found"}), 404
        
        return jsonify(user.to_dict()), 200
    except Exception as e:
        return jsonify({"msg": str(e)}), 401