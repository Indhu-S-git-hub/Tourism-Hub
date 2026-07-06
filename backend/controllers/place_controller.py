from models.place_model import fetch_all_places
from flask import jsonify

def get_places():
    return jsonify(fetch_all_places())