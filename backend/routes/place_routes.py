from flask import Blueprint
from controllers.place_controller import get_places

place_bp = Blueprint("place_bp", __name__)
place_bp.route("/places", methods=["GET"])(get_places)