from app import create_app
import os
import sys

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, ROOT_DIR)

app= create_app()

if __name__=="__main__":
    app.run(debug=True)