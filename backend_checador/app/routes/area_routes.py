from flask import Blueprint, jsonify, request

from app.controllers.area_controller import (
    create_area,
    get_areas,
    get_area,
    update_area,
    delete_area
)

area_bp = Blueprint(
    "areas",
    __name__,
    url_prefix="/areas"
)


@area_bp.route("/", methods=["POST"])
def create():

    data = request.json

    area = create_area(data)

    return jsonify({
        "message": "Area created successfully.",
        "area": area.to_dict()
    }), 201


@area_bp.route("/", methods=["GET"])
def get_all():

    areas = get_areas()

    return jsonify([
        area.to_dict() for area in areas
    ]), 200


@area_bp.route("/<int:area_id>", methods=["GET"])
def get_one(area_id):

    area = get_area(area_id)

    if not area:

        return jsonify({
            "message": "Area not found."
        }),404

    return jsonify(area.to_dict()),200


@area_bp.route("/<int:area_id>", methods=["PUT"])
def update(area_id):

    data = request.json

    area = update_area(area_id, data)

    if not area:

        return jsonify({
            "message":"Area not found."
        }),404

    return jsonify({
        "message":"Area updated.",
        "area":area.to_dict()
    }),200


@area_bp.route("/<int:area_id>", methods=["DELETE"])
def delete(area_id):

    area = delete_area(area_id)

    if not area:

        return jsonify({
            "message":"Area not found."
        }),404

    return jsonify({
        "message":"Area deleted."
    }),200