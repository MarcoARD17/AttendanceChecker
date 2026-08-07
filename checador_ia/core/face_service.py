from deepface import DeepFace
import numpy as np
import cv2
class FaceRecognitionService:

    def __init__(
        self,
        detector_backend="retinaface",
        model_name="Facenet512"
    ):

        self.detector_backend = detector_backend
        self.model_name = model_name

    # ==========================================
    # Detect one face
    # ==========================================

    def detect_face(self, image_data):
        """
        Detecta caras en una imagen a partir de sus bytes.
        image_data: bytes de la imagen (contenido binario).
        Retorna un dict con 'success' y 'message'.
        """
        try:
            # Convertir bytes a array numpy para OpenCV
            nparr = np.frombuffer(image_data, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            if img is None:
                return {"success": False, "message": "No se pudo decodificar la imagen"}

            # Usar DeepFace con la imagen como array
            faces = DeepFace.extract_faces(
                img_path=img,
                detector_backend=self.detector_backend,
                enforce_detection=True
            )
            if len(faces) == 0:
                return {"success": False, "message": "No se detectó ninguna cara"}
            if len(faces) > 1:
                return {"success": False, "message": "Se detectó más de una cara"}
            return {"success": True, "message": "Imagen válida"}
        except Exception as e:
            return {"success": False, "message": str(e)}

    def validate_registration(self, image_files):
        if len(image_files) < 5:
            return {"success": False, "message": "Se requieren al menos cinco imágenes"}

        for image in image_files:
            # Leer bytes sin consumir el stream definitivamente
            image_bytes = image.read()
            # Restaurar el stream para que pueda ser usado después (por ejemplo, al guardar)
            image.stream.seek(0)
            result = self.detect_face(image_bytes)
            if not result["success"]:
                return result
        return {"success": True, "message": "Todas las imágenes son válidas"}
    # ==========================================
    # Compare two faces
    # ==========================================

    def verify_face(self, captured_image, stored_image):

        try:

            result = DeepFace.verify(

                img1_path=captured_image,

                img2_path=stored_image,

                detector_backend=self.detector_backend,

                model_name=self.model_name,

                enforce_detection=True

            )

            return {
                "success": True,
                "verified": result["verified"],
                "distance": result["distance"],
                "threshold": result["threshold"],
                "message": "Comparison completed."
            }

        except Exception as e:

            return {
                "success": False,
                "verified": False,
                "message": str(e)
            }

    # ==========================================
    # Compare one image against many images
    # ==========================================

    def verify_against_user(self, captured_image, stored_images):

        for image in stored_images:

            result = self.verify_face(
                captured_image,
                image
            )

            if result["success"] and result["verified"]:

                return {
                    "success": True,
                    "verified": True,
                    "matched_image": image,
                    "distance": result["distance"],
                    "message": "Face matched."
                }

        return {
            "success": True,
            "verified": False,
            "message": "No matching face found."
        }