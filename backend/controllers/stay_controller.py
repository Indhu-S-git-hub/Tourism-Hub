from flask import jsonify
from models.stay_model import fetch_all_stays

def get_stays():
    data = fetch_all_stays()
    return jsonify({
        "status": "success",
        "count": len(data),
        "data": data
    })