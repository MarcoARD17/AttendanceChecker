from flask import Blueprint, jsonify, request

from app.controllers.attendance_controller import (
    get_attendance,
    get_user_attendance,
    update_attendance,
    delete_attendance
)

attendance_bp = Blueprint(
    "attendance",
    __name__,
    url_prefix="/attendance"
)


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