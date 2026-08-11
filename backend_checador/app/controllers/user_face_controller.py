from app.models.user_face_model import UserFace
from app.database.db import db
import os
from uuid import uuid4
from core.embeddings import build_user_embedding
import shutil  # 👈 agregar este import arriba del archivo


# ==================================
# Add one face
# ==================================
#No creo usar este de momento
def add_face(user_id,  image_file):

    image_name = f"{uuid4()}.jpg"

    image_folder = os.path.join("storage", "faces")

    os.makedirs(image_folder, exist_ok=True)

    image_path = os.path.join(image_folder, image_name)

    image_file.save(image_path)



    face = UserFace(
        user_id=user_id,
        image_path=image_path
    )

    db.session.add(face)
    db.session.commit()

    return face


# ==================================
# Add multiple faces
# ==================================

def add_faces(user_id, user_name, image_files):

    saved_faces = []

    image_folder = os.path.join("storage", "faces", user_name)
    os.makedirs(image_folder, exist_ok=True)

    embedding_folder = os.path.join(image_folder, "embeddings")
    os.makedirs(embedding_folder, exist_ok=True)

    embedding_path = os.path.join(embedding_folder, f"{user_name}.pkl")


    counter=0

    for image in image_files:
        counter += 1
        image_name = f"{user_name}_{user_id}_{counter}.jpg"
        image_path = os.path.join(image_folder, image_name)

        # Reseteamos el stream antes de guardar
        image.stream.seek(0)
        image.save(image_path)   # Una sola vez

         # Verificar que se guardó correctamente (opcional)
        if os.path.getsize(image_path) == 0:
            raise Exception(f"La imagen {image_name} se guardó vacía")
        
        face = UserFace(
            user_id=user_id,
            image_path=image_path
        )

        db.session.add(face)

        saved_faces.append(face)

    print("Hola antes de el embedding. Le mandare lo siguiente", image_folder," y ", embedding_path)
    build_user_embedding(image_folder, embedding_path)
    db.session.commit()
    print("COMIT HECHO")

    return {"faces": saved_faces, "embedding_path": embedding_path}


# ==================================
# Get all faces of a user
# ==================================

def get_user_faces(user_id):

    return UserFace.query.filter_by(user_id=user_id).all()


# ==================================
# Delete one face
# ==================================
#Tampoco creo usar este de momento
def delete_face(face_id):

    face = UserFace.query.get(face_id)

    if not face:
        return None

    if os.path.exists(face.image_path):
        os.remove(face.image_path)

    db.session.delete(face)
    db.session.commit()

    return face


# ==================================
# Delete every face of a user
# ==================================

# user_face_controller.py

def delete_user_faces(user_id):

    faces = UserFace.query.filter_by(user_id=user_id).all()
    folder = None

    for face in faces:
        folder = os.path.dirname(face.image_path)

        if os.path.exists(face.image_path):
            os.remove(face.image_path)

        db.session.delete(face)

    db.session.commit()

    if folder and os.path.exists(folder):
        try:
            shutil.rmtree(folder)  # 👈 borra la carpeta completa, incluyendo /embeddings
        except OSError as e:
            print(f"No se pudo eliminar la carpeta {folder}: {e}")

    return True