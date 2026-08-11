from flask import Blueprint, jsonify, request

from app.controllers.permission_controller import (
    create_permission,
    get_permissions,
    get_user_permissions,
    update_permission,
    get_permission,
    delete_permission
)

permission_bp = Blueprint(
    "permissions",
    __name__,
    url_prefix="/permissions"
)


@permission_bp.route("/", methods=["POST"])
def create():

    data = request.json

    permission = create_permission(data)

    return jsonify({
        "message":"Permission created.",
        "permission":permission.to_dict()
    }),201


@permission_bp.route("/", methods=["GET"])
def get_all():

    permissions = get_permissions()

    return jsonify([
        permission.to_dict() for permission in permissions
    ]),200


@permission_bp.route("/user/<int:user_id>", methods=["GET"])
def get_by_user(user_id):

    permissions = get_user_permissions(user_id)

    return jsonify([
        permission.to_dict() for permission in permissions
    ]),200


@permission_bp.route("/<int:permission_id>", methods=["PUT"])
def update(permission_id):

    data = request.json

    permission = update_permission(permission_id, data)

    if not permission:

        return jsonify({
            "message":"Permission not found."
        }),404

    return jsonify({
        "message":"Permission updated.",
        "permission":permission.to_dict()
    }),200


@permission_bp.route("/<int:permission_id>", methods=["DELETE"])
def delete(permission_id):

    permission = delete_permission(permission_id)

    if not permission:

        return jsonify({
            "message":"Permission not found."
        }),404

    return jsonify({
        "message":"Permission deleted."
    }),200


@permission_bp.route("/<int:permission_id>", methods=["GET"])
def get_one(permission_id):
    permission = get_permission(permission_id)

    if not permission:
        return jsonify({"message": "Permission not found."}), 404

    return jsonify(permission.to_dict()), 200