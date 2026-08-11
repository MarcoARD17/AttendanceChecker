from flask import Blueprint, jsonify, request
from core.face_service import FaceRecognitionService

from app.controllers.attendance_controller import (
    get_attendance,
    get_user_attendance,
    update_attendance,
    delete_attendance,

    create_attendance_in,
    update_attendance_out,

    get_today_attendance,          # 👈 nuevo
    get_user_attendance_history,   # 👈 nuevo
    get_area_attendance_history,   # 👈 nuevo
)
from app.controllers.attendance_face_controller import identify_user
face_service=FaceRecognitionService()


attendance_bp = Blueprint(
    "attendance",
    __name__,
    url_prefix="/attendance"
)

@attendance_bp.route("/register/check-in", methods=["POST"])
def register_checkin():
    if "image" not in request.files:
        return jsonify({"success": False, "message": "No se recibió ninguna imagen."}), 400

    image = request.files["image"]

    try:
        result = identify_user(image)
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Error al procesar la imagen: {str(e)}"
        }), 500

    if not result["success"]:
        return jsonify(result), 401

    attendance = create_attendance_in({"user_id": result["user_id"]})

    if isinstance(attendance, dict):
        return jsonify({"msg": attendance["message"]}), 401

    return jsonify({
        "msg": "Attendance created successfully.",
        "attendance": attendance.to_dict()
    }), 201


@attendance_bp.route("/register/check-out", methods=["PUT"])
def register_checkout():
    if "image" not in request.files:
        return jsonify({"success": False, "message": "No se recibió ninguna imagen."}), 400

    image = request.files["image"]

    try:
        result = identify_user(image)
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Error al procesar la imagen: {str(e)}"
        }), 500

    if not result["success"]:
        return jsonify(result), 401

    attendance = update_attendance_out(result["user_id"])

    if attendance is None:
        return jsonify({"msg": "No open attendance found."}), 404

    return jsonify({
        "msg": "Check-out registered successfully.",
        "attendance": attendance.to_dict()
    }), 200


@attendance_bp.route("/user/<int:user_id>", methods=["GET"])
def get_user(user_id):

    attendance = get_user_attendance(user_id)

    return jsonify([
        item.to_dict() for item in attendance
    ]),200


@attendance_bp.route("/<int:attendance_id>", methods=["PUT"])
def update(attendance_id):

    data = request.json

    attendance = update_attendance(attendance_id, data)

    if not attendance:

        return jsonify({
            "message":"Attendance not found."
        }),404

    return jsonify({
        "message":"Attendance updated.",
        "attendance":attendance.to_dict()
    }),200


@attendance_bp.route("/<int:attendance_id>", methods=["DELETE"])
def delete(attendance_id):

    attendance = delete_attendance(attendance_id)

    if not attendance:

        return jsonify({
            "message":"Attendance not found."
        }),404

    return jsonify({
        "message":"Attendance deleted."
    }),200


# ... tus rutas existentes ...

@attendance_bp.route("/today", methods=["GET"])
def today():
    attendance = get_today_attendance()

    return jsonify([
        item.to_dict() for item in attendance
    ]), 200


@attendance_bp.route("/history/user/<int:user_id>", methods=["GET"])
def user_history(user_id):
    period = request.args.get("period", "month")
    attendance = get_user_attendance_history(user_id, period)

    return jsonify([
        item.to_dict() for item in attendance
    ]), 200


@attendance_bp.route("/history/area/<int:area_id>", methods=["GET"])
def area_history(area_id):
    period = request.args.get("period", "month")
    attendance = get_area_attendance_history(area_id, period)

    return jsonify([
        item.to_dict() for item in attendance
    ]), 200