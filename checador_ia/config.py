import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

STORAGE_DIR = os.path.join(BASE_DIR, "storage")

FACES_DIR = os.path.join(STORAGE_DIR, "faces")

TEMP_DIR = os.path.join(STORAGE_DIR, "temp")