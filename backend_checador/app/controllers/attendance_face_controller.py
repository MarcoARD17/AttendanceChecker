import os
import uuid
import numpy as np
from core.embeddings import create_embedding, load_embedding, identify_embedding
from app.models.user_model import User

def identify_user(uploaded_image):
    temp_dir = os.path.join("storage", "temp")
    os.makedirs(temp_dir, exist_ok=True)
    temp_path = os.path.join(temp_dir, f"{uuid.uuid4()}.jpg")
    uploaded_image.save(temp_path)

    try:
        try:
            temp_embedding = create_embedding(temp_path)
        except Exception as e:
            # Esto captura casos típicos: "no se detectó rostro",
            # "múltiples rostros", imagen corrupta, etc.
            return {
                "success": False,
                "message": f"No se detectó un rostro válido en la imagen: {str(e)}"
            }

        users = User.query.filter(User.embedding_path.isnot(None)).all()
        if not users:
            return {"success": False, "message": "No hay usuarios con embeddings generados."}

        users_embeddings = []
        for user in users:
            try:
                emb = load_embedding(user.embedding_path)
                users_embeddings.append({"user_id": user.id, "embedding": emb})
            except Exception as e:
                print(f"Error al cargar embedding del usuario {user.id}: {e}")
                continue

        best_user, similarity = identify_embedding(temp_embedding, users_embeddings)
        threshold = 0.7

        if similarity is not None:
            similarity = float(similarity)

        if best_user is not None and similarity >= threshold:
            return {"success": True, "user_id": best_user["user_id"], "similarity": similarity}
        else:
            return {
                "success": False,
                "message": "Usuario no reconocido o similitud baja.",
                "best_similarity": similarity if best_user else None
            }
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)