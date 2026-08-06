import os
import shutil
import uuid

from checador_ia.core.face_service import FaceRecognitionService


face_service = FaceRecognitionService()


def identify_user(uploaded_image):

    base_path = os.path.join("storage", "faces")
    temp_path = os.path.join("storage", "temp")

    os.makedirs(temp_path, exist_ok=True)

    temp_image = os.path.join(
        temp_path,
        f"{uuid.uuid4()}.jpg"
    )

    uploaded_image.save(temp_image)

    try:

        for folder in os.listdir(base_path):

            folder_path = os.path.join(base_path, folder)

            if not os.path.isdir(folder_path):
                continue

            stored_images = []

            for file in os.listdir(folder_path):

                image_path = os.path.join(folder_path, file)

                stored_images.append(image_path)

            result = face_service.verify_against_user(
                temp_image,
                stored_images
            )

            if result["verified"]:

                matched_file = os.path.basename(
                    result["matched_image"]
                )

                # Marco_5_1.jpg

                user_id = int(
                    matched_file.split("_")[1]
                )

                return {
                    "success": True,
                    "user_id": user_id,
                    "matched_image": matched_file
                }

        return {
            "success": False,
            "message": "Unknown user."
        }

    finally:

        if os.path.exists(temp_image):
            os.remove(temp_image)