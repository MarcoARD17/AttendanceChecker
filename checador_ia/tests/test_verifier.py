from core.face_service import FaceRecognitionService
#JALA BIEN TOD0
service = FaceRecognitionService()


stored = [

    "tests/marco1.jpg",

    "tests/marco2.jpg",

    "tests/marco3.jpg",

    "tests/marco4.jpg",



]
result = service.validate_registration(
    stored
)

print("+++++++++++++++++++ PRUEBA 4 ++++++++++++++++++++++++++++++++++")
print(result)

"""detect_face 
WORKS
+++++++++++++++++++ PRUEBA 3 ++++++++++++++++++++++++++++++++++
{'success': False, 'message': 'More than one face detected.'}


validate_registration
WORKS
+++++++++++++++++++ PRUEBA 4 ++++++++++++++++++++++++++++++++++
{'success': True, 'message': 'Registration images are valid.'}

verify_face
WORKS
+++++++++++++++++++ PRUEBA 2 ++++++++++++++++++++++++++++++++++
{'success': True, 'verified': True, 'distance': 0.134971, 'threshold': 0.3, 'message': 'Comparison completed.'}


verify_against_user WORKS {'success': True, 'verified': True, 'matched_image': 'tests/marco2.jpg', 'distance': 0.26922, 'message': 'Face matched.'}
 """
