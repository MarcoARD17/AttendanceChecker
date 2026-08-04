from flask import Blueprint
from flask import request
from flask import jsonify

from app.controllers.user_face_controller import (
    add_faces,
    get_user_faces,
    delete_face
)

user_face_bp = Blueprint(
    "faces",
    __name__,
    url_prefix="/faces"
)


@user_face_bp.route("/<int:user_id>", methods=["GET"])
def get_faces(user_id):

    faces = get_user_faces(user_id)

    return jsonify(
        [face.to_dict() for face in faces]
    )


@user_face_bp.route("/add/<int:user_id>", methods=["POST"])
def add(user_id):

    images = request.files.getlist("faces")

    faces = add_faces(user_id, images)

    return jsonify({
        "msg":"Faces added successfully.",
        "saved":len(faces)
    })


@user_face_bp.route("/delete/<int:face_id>", methods=["DELETE"])
def delete(face_id):

    face = delete_face(face_id)

    if face:

        return jsonify({
            "msg":"Face deleted."
        }),200

    return jsonify({
        "msg":"Face not found."
    }),404