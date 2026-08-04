import os
import shutil

BASE_PATH = "dataset"

users = {
    "Mario":1,
    "Victor":2,
    "Leisla":4,
    "Jassam":5,
    "Diego":6,
    "Ochoa":7,
    "Edwin Torres":8,
    "Itzel":9,
    "Ronaldo":10,
    "Honorato":11,
    "Nuncio":13,
    "Soria":14,
    "Neto":15,
    "Marco":16,
    "Sarur":17,
    "Charly":18,
    "Ulises":19,
    "Jorge":20
}

prev_list = os.listdir(BASE_PATH)

for user, id in users.items():
    print(user, id)
    os.mkdir(f"{BASE_PATH}/{user}") #Creamos carpeta por cada quien
    target_path= os.path.join(BASE_PATH,user) #Aqui creamos el base path mas la persona

    for img in prev_list:
        id_img =int(img.split("_")[1]) 
        if id ==id_img:
            shutil.move(os.path.join(BASE_PATH, img), target_path)#Mueve las fotos a otra carpeta