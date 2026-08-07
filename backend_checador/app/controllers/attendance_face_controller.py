import os
import uuid
import numpy as np
from core.embeddings import create_embedding, load_embedding, identify_embedding
from app.models.user_model import User

def identify_user(uploaded_image):
    """
    Identifica al usuario a partir de una imagen utilizando embeddings.
    Retorna un dict con 'success' y 'user_id' si se encuentra coincidencia.
    """
    temp_dir = os.path.join("storage", "temp")
    os.makedirs(temp_dir, exist_ok=True)
    temp_path = os.path.join(temp_dir, f"{uuid.uuid4()}.jpg")
    uploaded_image.save(temp_path)

    try:
        # 1. Generar embedding temporal
        temp_embedding = create_embedding(temp_path)

        # 2. Obtener todos los usuarios que tienen embedding_path
        users = User.query.filter(User.embedding_path.isnot(None)).all()
        if not users:
            return {"success": False, "message": "No hay usuarios con embeddings generados."}

        # 3. Cargar embeddings de cada usuario
        users_embeddings = []
        for user in users:
            try:
                emb = load_embedding(user.embedding_path)
                users_embeddings.append({"user_id": user.id, "embedding": emb})
            except Exception as e:
                print(f"Error al cargar embedding del usuario {user.id}: {e}")
                continue

        # 4. Identificar al usuario con mayor similitud
        best_user, similarity = identify_embedding(temp_embedding, users_embeddings)

        # 5. Umbral de decisión (ajustable)
        threshold = 0.7   # Para Facenet512 con cosine similarity suele ser ~0.6-0.75

        # Convertir similarity a float nativo para JSON
        if similarity is not None:
            similarity = float(similarity)

        if best_user is not None and similarity >= threshold:
            return {
                "success": True,
                "user_id": best_user["user_id"],
                "similarity": similarity   # ya es float nativo
            }
        else:
            return {
                "success": False,
                "message": "Usuario no reconocido o similitud baja.",
                "best_similarity": similarity if best_user else None
            }

    finally:
        # Eliminar la imagen temporal
        if os.path.exists(temp_path):
            os.remove(temp_path)