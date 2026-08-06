from flask import Blueprint, jsonify, request
from checador_ia.core.face_service import FaceRecognitionService

from app.controllers.attendance_controller import (
    get_attendance,
    get_user_attendance,
    update_attendance,
    delete_attendance,

    create_attendance_in,
    update_attendance_out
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

    image = request.files["image"]

    result = identify_user(image)

    if not result["success"]:
        return jsonify(result), 401

    attendance = create_attendance_in({
        "user_id": result["user_id"]
    })

    if isinstance(attendance, dict):
        return jsonify({
            "msg": attendance["message"]
        }), 401

    return jsonify({
        "msg": "Attendance created successfully.",
        "attendance": attendance.to_dict()
    }), 201

@attendance_bp.route("/register/check-out", methods=["PUT"])
def register_checkout():

    image = request.files["image"]

    result = identify_user(image)

    if not result["success"]:
        return jsonify(result), 401

    attendance = update_attendance_out(
        result["user_id"]
    )

    if attendance is None:
        return jsonify({
            "msg": "No open attendance found."
        }), 404

    return jsonify({
        "msg": "Check-out registered successfully.",
        "attendance": attendance.to_dict()
    }), 200

@attendance_bp.route("/", methods=["GET"])
def get_all():

    attendance = get_attendance()

    return jsonify([
        item.to_dict() for item in attendance
    ]),200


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