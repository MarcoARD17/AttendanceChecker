import os
import pickle
import numpy as np

from deepface import DeepFace

#Este seria para cuando vayan a crear una asistencia
def create_embedding(image_path,
                     model_name="Facenet512",
                     detector_backend="retinaface"):
    """
    Genera el embedding de una imagen.
    """

    embedding = DeepFace.represent(
        img_path=image_path,
        model_name=model_name,
        detector_backend=detector_backend,
        enforce_detection=True
    )[0]["embedding"]

    return np.array(embedding, dtype=np.float32)

#Este es para un registro de un usuario nuevo
def create_embeddings_from_folder(folder_path):
    """
    Genera una lista de embeddings a partir
    de todas las imágenes de una carpeta.
    """

    embeddings = []

    valid_extensions = (
        ".jpg",
        ".jpeg",
        ".png"
    )

    for file in os.listdir(folder_path):

        if file.lower().endswith(valid_extensions):

            image_path = os.path.join(folder_path, file)

            embedding = create_embedding(image_path)

            embeddings.append(embedding)

    return embeddings

#El promedio de todos los embeddings, para generar 1 solo para todo el usuario
def average_embeddings(embeddings):
    """
    Calcula el embedding promedio.
    """

    if len(embeddings) == 0:
        raise Exception("No hay embeddings para promediar.")

    average = np.mean(
        embeddings,
        axis=0
    )

    return average


#Guardar el embedding
def save_embedding(embedding, output_path):
    """
    Guarda un embedding en un archivo PKL.
    """

    os.makedirs(
        os.path.dirname(output_path),
        exist_ok=True
    )

    with open(output_path, "wb") as file:
        pickle.dump(
            embedding,
            file
        )

#Este creo que es para cargar el que ya existe 
def load_embedding(pkl_path):
    """
    Carga un embedding desde un PKL.
    """

    with open(pkl_path, "rb") as file:
        embedding = pickle.load(file)

    return embedding

#Tengo entendido que este es el bueno para ya generar un usuario
def build_user_embedding(images_folder, output_path):
    """
    Genera el embedding promedio de un usuario.
    """
    embeddings = create_embeddings_from_folder(images_folder)

    average = average_embeddings(embeddings)

    save_embedding(average,output_path)

    return average


def euclidean_distance(embedding1, embedding2):

    return np.linalg.norm(
        embedding1 - embedding2
    )

def cosine_similarity(embedding1,embedding2):

    numerator = np.dot(
        embedding1,
        embedding2
    )

    denominator = (
        np.linalg.norm(embedding1)
        *
        np.linalg.norm(embedding2)
    )

    return numerator / denominator


def compare_embeddings(embedding1, embedding2, threshold=0.70):
    """
    Regresa True si ambos embeddings
    pertenecen a la misma persona.
    """

    similarity = cosine_similarity(
        embedding1,
        embedding2
    )

    return similarity >= threshold

def identify_embedding(input_embedding, users_embeddings):
    """
    users_embeddings

    [
        {
            "user_id":1,
            "embedding":...
        },
        ...
    ]
    """

    best_similarity = -1

    best_user = None

    for user in users_embeddings:

        similarity = cosine_similarity(
            input_embedding,
            user["embedding"]
        )

        if similarity > best_similarity:

            best_similarity = similarity
            best_user = user

    return best_user, best_similarity


#Este es para re hacer un embedding si se agrega una foto o algo asi
def rebuild_user_embedding(images_folder, output_path):
    """
    Elimina el PKL anterior y genera uno nuevo
    utilizando todas las imágenes disponibles.
    """

    if os.path.exists(output_path):
        os.remove(output_path)

    return build_user_embedding(images_folder, output_path)