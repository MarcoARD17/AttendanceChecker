from deepface import DeepFace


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

    def detect_face(self, image_path):

        try:

            faces = DeepFace.extract_faces(
                img_path=image_path,
                detector_backend=self.detector_backend,
                enforce_detection=True
            )

            if len(faces) == 0:

                return {
                    "success": False,
                    "message": "No face detected."
                }

            if len(faces) > 1:

                return {
                    "success": False,
                    "message": "More than one face detected."
                }

            return {
                "success": True,
                "message": "Valid image."
            }

        except Exception as e:

            return {
                "success": False,
                "message": str(e)
            }

    # ==========================================
    # Registration validation
    # ==========================================

    def validate_registration(self, image_paths):

        if len(image_paths) < 5:

            return {
                "success": False,
                "message": "At least five images are required."
            }

        for image in image_paths:

            result = self.detect_face(image)

            if not result["success"]:

                return result

        return {
            "success": True,
            "message": "Registration images are valid."
        }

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