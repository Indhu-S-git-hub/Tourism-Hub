from flask import Blueprint
from controllers.stay_controller import get_stays

stay_bp = Blueprint("stay_bp", __name__)

stay_bp.route("/stays", methods=["GET"])(get_stays)