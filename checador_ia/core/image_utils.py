import os
import uuid

from PIL import Image

from config import FACES_DIR


def save_image(image):
    os.makedirs(FACES_DIR, exist_ok=True)
    filename = f"{uuid.uuid4()}.jpg"
    path = os.path.join(FACES_DIR, filename)
    image.save(path)
    return path


def resize_image(path):
    img = Image.open(path)
    img = img.resize((640,640))
    img.save(path)
    return path


def delete_image(path):
    if os.path.exists(path):
        os.remove(path)