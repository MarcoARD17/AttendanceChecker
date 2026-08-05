from flask import Blueprint, jsonify, request

from app.controllers.schedule_controller import (
    create_schedule,
    get_schedules,
    get_user_schedule,
    update_schedule,
    delete_schedule
)

schedule_bp = Blueprint(
    "schedules",
    __name__,
    url_prefix="/schedules"
)


@schedule_bp.route("/", methods=["POST"])
def create():

    data = request.json

    schedule = create_schedule(data)

    return jsonify({
        "message":"Schedule created.",
        "schedule":schedule.to_dict()
    }),201


@schedule_bp.route("/", methods=["GET"])
def get_all():

    schedules = get_schedules()

    return jsonify([
        schedule.to_dict() for schedule in schedules
    ]),200


@schedule_bp.route("/user/<int:user_id>", methods=["GET"])
def get_by_user(user_id):

    schedules = get_user_schedule(user_id)

    return jsonify([
        schedule.to_dict() for schedule in schedules
    ]),200


@schedule_bp.route("/<int:schedule_id>", methods=["PUT"])
def update(schedule_id):

    data = request.json

    schedule = update_schedule(schedule_id, data)

    if not schedule:

        return jsonify({
            "message":"Schedule not found."
        }),404

    return jsonify({
        "message":"Schedule updated.",
        "schedule":schedule.to_dict()
    }),200


@schedule_bp.route("/<int:schedule_id>", methods=["DELETE"])
def delete(schedule_id):

    schedule = delete_schedule(schedule_id)

    if not schedule:

        return jsonify({
            "message":"Schedule not found."
        }),404

    return jsonify({
        "message":"Schedule deleted."
    }),200