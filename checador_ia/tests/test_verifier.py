from core.verifier import verify_face

stored = [

    "tests/marco1.jpg",

    "tests/marco2.jpg",

    "tests/marco3.jpg",

    "tests/marco4.jpg",

    "tests/marco5.jpg"

]

result = verify_face(

    "tests/marco_new.jpg",

    stored

)

print(result)