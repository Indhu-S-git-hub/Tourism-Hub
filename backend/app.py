import os
from dotenv import load_dotenv
load_dotenv()
import jwt
import datetime
from functools import wraps
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from routes.place_routes import place_bp
from routes.stay_routes import stay_bp
from config.db import get_db_connection
import requests
import random
from eco_model import predict_eco_score
from math import radians, sin, cos, sqrt, atan2
from routes.guide_routes import guide_bp


app = Flask(
    __name__,
    static_folder="../frontend/public",
    static_url_path=""
)

CORS(
    app,
    resources={r"/*": {"origins": "*"}},
    supports_credentials=True
)

# ---------------- DATABASE ----------------
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///users.db'
db = SQLAlchemy(app)

SECRET_KEY = os.getenv("SECRET_KEY")

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):

        token = request.headers.get("Authorization")

        if not token:
            return jsonify({
                "message": "Token missing"
            }), 401

        try:
            # REMOVE Bearer
            if token.startswith("Bearer "):
                token = token.split(" ")[1]

            data = jwt.decode(
                token,
                SECRET_KEY,
                algorithms=["HS256"]
            )

            current_user = User.query.get(data["id"])

            if not current_user:
                return jsonify({
                    "message": "User not found"
                }), 401

        except Exception as e:
            print("TOKEN ERROR:", e)

            return jsonify({
                "message": "Invalid token"
            }), 401

        return f(current_user, *args, **kwargs)

    return decorated
# ---------------- USER MODEL ----------------
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(db.String(100))
    email = db.Column(db.String(100), unique=True)
    password = db.Column(db.String(100))

    # PROFILE DATA
    placesVisited = db.Column(db.Integer, default=0)
    experiences = db.Column(db.Integer, default=0)

    ecoScore = db.Column(db.Integer, default=0)
    ecoPoints = db.Column(db.Integer, default=0)

    ecoHotels = db.Column(db.Integer, default=0)

    co2Saved = db.Column(db.Float, default=0)

    treesPlanted = db.Column(db.Integer, default=0)

    savedPlaces = db.Column(db.Text, default="")
with app.app_context():
    db.create_all()

# ---------------- AUTH ----------------
@app.route("/signup", methods=["POST"])
def signup():

    data = request.json

    if User.query.filter_by(email=data["email"]).first():
        return jsonify({
            "status": "fail",
            "message": "User exists"
        })

    user = User(
        name=data["name"],
        email=data["email"],
        password=data["password"],

        # DEFAULT PROFILE VALUES
        placesVisited=0,
        experiences=0,
        ecoScore=0,
        ecoPoints=0,
        ecoHotels=0,
        co2Saved=0,
        treesPlanted=0,
        savedPlaces=""
    )

    db.session.add(user)
    db.session.commit()

    return jsonify({
        "status": "success"
    })

@app.route("/login", methods=["POST"])
def login():
    data = request.json

    user = User.query.filter_by(
        email=data["email"],
        password=data["password"]
    ).first()

    if not user:
        return jsonify({"status": "fail"})

    token = jwt.encode({
        "id": user.id,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(days=1)
    }, SECRET_KEY, algorithm="HS256")

    return jsonify({
        "status": "success",
        "token": token,
        "user": {
            "name": user.name,
            "email": user.email
        }
    })

    return jsonify({
        "status": "success",
        "token": token
    })
# ---------------- IMAGE MAPPER ----------------
def get_local_image(category, name):
    n = name.lower()
    c = category.lower()

    if "temple" in n or "temple" in c:
        return "/images/temple.jpg"
    if "beach" in n or "beach" in c:
        return "/images/beach.jpg"
    if "museum" in n:
        return "/images/museum.jpg"
    if "fort" in n:
        return "/images/fort.jpg"
    if "church" in n:
        return "/images/church.jpg"
    if "mosque" in n:
        return "/images/mosque.jpg"

    return "/images/viewpoint.jpg"

# ---------------- FETCH PLACES ----------------
def fetch_and_update_places():
    API_KEY = os.getenv("OPEN_TRIP_MAP_KEY")

    coordinates = [
        (8.0883, 77.5385),
        (8.15, 77.45),
        (8.2, 77.5),
        (8.05, 77.6)
    ]

    db_conn = get_db_connection()
    cursor = db_conn.cursor()

    for lat, lon in coordinates:
        url = "https://api.opentripmap.com/0.1/en/places/radius"
        params = {"radius": 50000, "lon": lon, "lat": lat, "apikey": API_KEY}

        data = requests.get(url, params=params).json()

        if "features" not in data:
            continue

        for p in data["features"]:
            props = p["properties"]
            name = props.get("name")

            if not name:
                continue

            rating = props.get("rate", 0)
            kinds = props.get("kinds", "")

            if "beach" in kinds:
                category = "Beach"
            elif "temple" in kinds:
                category = "Temple"
            else:
                category = "Other"

            image = get_local_image(category, name)

            cursor.execute("""
                INSERT INTO places (name, location, description, category, rating, image)
                VALUES (%s,%s,%s,%s,%s,%s)
                ON DUPLICATE KEY UPDATE rating=VALUES(rating)
            """, (name, "Kanyakumari", "Tourist place", category, rating, image))

    db_conn.commit()
    cursor.close()
    db_conn.close()

# ---------------- ECO SCORE (OLD) ----------------
@app.route("/eco-score")
def eco_score():
    db_conn = get_db_connection()
    cursor = db_conn.cursor(dictionary=True)

    cursor.execute("SELECT name, category FROM places LIMIT 20")
    places = cursor.fetchall()

    result = []

    for p in places:
        pollution = random.randint(20, 80)
        crowd = random.randint(30, 90)
        transport = random.randint(30, 90)
        waste = random.randint(30, 90)

        score = predict_eco_score(pollution, crowd, transport, waste)

        result.append({
            "name": p["name"],
            "category": p["category"],
            "eco_score": score
        })

    cursor.close()
    db_conn.close()

    return jsonify(result)

# ---------------- ECO LIVE ----------------
@app.route("/eco-live", methods=["GET"])
def eco_live():
    try:
        mode = request.args.get("mode", "car")

        emission = {
            "car": 0.192,
            "plane": 0.255,
            "train": 0.041
        }

        start = request.args.get("start")
        end = request.args.get("end")

        # ---------------- VALIDATION FIX ----------------
        if start and end:
            if len(start.strip()) < 3 or len(end.strip()) < 3:
                return jsonify({"error": "Invalid start/end"}), 400

            OPENCAGE_KEY = os.getenv("OPENCAGE_KEY")

            def get_coords(place):
                url = f"https://api.opencagedata.com/geocode/v1/json?q={place}&key={OPENCAGE_KEY}"
                res = requests.get(url).json()

                if not res.get("results"):
                    return None

                lat = res["results"][0]["geometry"]["lat"]
                lon = res["results"][0]["geometry"]["lng"]
                return (lat, lon)

            start_coords = get_coords(start)
            end_coords = get_coords(end)

            if not start_coords or not end_coords:
                return jsonify({"error": "Invalid locations"}), 400

            lat, lon = start_coords

            # distance calc
            R = 6371
            lat1, lon1 = radians(start_coords[0]), radians(start_coords[1])
            lat2, lon2 = radians(end_coords[0]), radians(end_coords[1])

            dlat = lat2 - lat1
            dlon = lon2 - lon1

            a = sin(dlat/2)**2 + cos(lat1)*cos(lat2)*sin(dlon/2)**2
            c = 2 * atan2(sqrt(a), sqrt(1-a))

            distance = R * c

        else:
            lat = float(request.args.get("lat", 13.0827))
            lon = float(request.args.get("lon", 80.2707))
            distance = float(request.args.get("distance", 50))

        carbon = distance * emission.get(mode, 0.192)

        # ---------------- AQI ----------------
        WAQI_TOKEN = os.getenv("WAQI_TOKEN")
        url = f"https://api.waqi.info/feed/geo:{lat};{lon}/?token={WAQI_TOKEN}"

        res = requests.get(url).json()

        aqi = res["data"]["aqi"] if res.get("status") == "ok" else 50

        eco_score = predict_eco_score(aqi, 50, 50, 50)

        return jsonify({
            "aqi": aqi,
            "distance": round(distance, 2),
            "carbon": round(carbon, 2),
            "eco_score": eco_score
        })

    except Exception as e:
        print("ERROR:", e)
        return jsonify({"error": "Eco API failed"}), 500

# ---------------- BLUEPRINTS ----------------
app.register_blueprint(place_bp)
app.register_blueprint(stay_bp)
app.register_blueprint(guide_bp)

@app.route("/check-availability", methods=["POST"])
def check_availability():
    try:
        data = request.json

        stay_id = data["stay_id"]
        check_in = data["check_in"]
        check_out = data["check_out"]

        db = get_db_connection()
        cursor = db.cursor()

        query = """
            SELECT * FROM bookings
            WHERE stay_id = %s
            AND (
                (%s < check_out AND %s > check_in)
            )
        """

        cursor.execute(query, (stay_id, check_out, check_in))
        conflict = cursor.fetchall()

        cursor.close()
        db.close()

        if conflict:
            return jsonify({"available": False})

        return jsonify({"available": True})

    except Exception as e:
        print("Availability Error:", e)
        return jsonify({"error": "Failed"}), 500
@app.route("/book-stay", methods=["POST"])
def book_stay():
    try:
        data = request.json

        stay_id = data["stay_id"]
        check_in = data["check_in"]
        check_out = data["check_out"]
        guests = data["guests"]

        db = get_db_connection()
        cursor = db.cursor()

        # STEP 1: CHECK OVERLAP
        check_query = """
            SELECT * FROM bookings
            WHERE stay_id = %s
            AND (
                (%s < check_out AND %s > check_in)
            )
        """

        cursor.execute(check_query, (stay_id, check_out, check_in))
        conflict = cursor.fetchall()

        if conflict:
            cursor.close()
            db.close()
            return jsonify({
                "success": False,
                "message": "❌ Already booked for selected dates"
            })

        # STEP 2: INSERT BOOKING
        insert_query = """
            INSERT INTO bookings (stay_id, check_in, check_out, guests)
            VALUES (%s, %s, %s, %s)
        """

        cursor.execute(insert_query, (stay_id, check_in, check_out, guests))
        db.commit()

        cursor.close()
        db.close()

        return jsonify({
            "success": True,
            "message": "✅ Booking successful"
        })

    except Exception as e:
        print("Booking Error:", e)
        return jsonify({"success": False, "error": "Booking failed"}), 500
 
@app.route("/profile", methods=["GET"])
@token_required
def profile(current_user):

    level = 1

    if current_user.ecoPoints >= 150:
        level = 4
    elif current_user.ecoPoints >= 100:
        level = 3
    elif current_user.ecoPoints >= 50:
        level = 2

    saved_places = []

    if current_user.savedPlaces:
        saved_places = current_user.savedPlaces.split(",")

    return jsonify({
        "name": current_user.name,
        "email": current_user.email,

        "placesVisited": current_user.placesVisited,

        "experiences": current_user.experiences,

        "ecoScore": current_user.ecoScore,

        "ecoPoints": current_user.ecoPoints,

        "level": level,

        "ecoHotels": current_user.ecoHotels,

        "co2Saved": round(current_user.co2Saved, 2),

        "treesPlanted": current_user.treesPlanted,

        "savedPlaces": saved_places
    })
@app.route("/update-profile", methods=["POST"])
@token_required
def update_profile(current_user):

    data = request.json

    current_user.placesVisited += data.get("placesVisited", 0)

    current_user.experiences += data.get("experiences", 0)

    current_user.ecoScore += data.get("ecoScore", 0)

    current_user.ecoPoints += data.get("ecoPoints", 0)

    current_user.ecoHotels += data.get("ecoHotels", 0)

    current_user.co2Saved += data.get("co2Saved", 0)

    current_user.treesPlanted += data.get("treesPlanted", 0)

    db.session.commit()

    return jsonify({
        "status": "success"
    })

@app.route("/save-place", methods=["POST"])
@token_required
def save_place(current_user):
    try:

        data = request.get_json()

        place = data.get("place")

        if not place:
            return jsonify({
                "status": "fail",
                "message": "Place name required"
            }), 400

        # Existing saved places
        saved_places = []

        if current_user.savedPlaces:
            saved_places = current_user.savedPlaces.split(",")

        # Prevent duplicates
        if place.strip() not in [p.strip() for p in saved_places]:
            saved_places.append(place.strip())

        current_user.savedPlaces = ",".join(saved_places)

        db.session.commit()

        return jsonify({
            "status": "success",
            "savedPlaces": saved_places
        })

    except Exception as e:

        print("SAVE PLACE ERROR:", e)

        return jsonify({
            "status": "fail",
            "error": str(e)
        }), 500
# ---------------- REMOVE PLACE ----------------
@app.route("/remove-place", methods=["POST"])
@token_required
def remove_place(current_user):

    try:

        data = request.get_json()

        place = data.get("place")

        if not place:

            return jsonify({
                "status": "fail",
                "message": "Place name required"
            }), 400

        # CONVERT STRING TO LIST
        saved_places = []

        if current_user.savedPlaces:

            saved_places = current_user.savedPlaces.split(",")

        # REMOVE PLACE
        updated_places = [

            p for p in saved_places

            if p.strip() != place.strip()
        ]

        # SAVE BACK TO DATABASE AS STRING
        current_user.savedPlaces = ",".join(updated_places)

        db.session.commit()

        return jsonify({
            "status": "success",
            "savedPlaces": updated_places
        })

    except Exception as e:

        print("REMOVE ERROR:", e)

        return jsonify({
            "status": "fail",
            "error": str(e)
        }), 500
# ---------------- TREE UPLOAD ----------------

trees_data = []


@app.route("/get-trees", methods=["GET"])
def get_trees():

    return jsonify(trees_data)


# ---------------- PLANT TREE ----------------
@app.route("/plant-tree", methods=["POST"])
@token_required
def plant_tree(current_user):
    try:
        data = request.form
        tree_name = data.get("treeName")
        location = data.get("location")

        count = int(data.get("count", 1))

        image = request.files.get("image")

        image_name = ""

        if image:
            image_name = image.filename
        tree = {
            "user": current_user.name,
            "email": current_user.email,
            "treeName": tree_name,
            "location": location,
            "count": count,
            "image": image_name
        }

        trees_data.append(tree)
        current_user.treesPlanted += count
        current_user.ecoPoints += (count * 10)

        db.session.commit()
        return jsonify({
            "status": "success",
            "message": "Tree planted successfully",
            "treesPlanted": current_user.treesPlanted,
            "ecoPoints": current_user.ecoPoints,
            "tree": tree
        })

    except Exception as e:

        print("TREE ERROR:", e)

        return jsonify({
            "status": "fail",
            "error": str(e)
        }), 500
@app.route("/mentor-book", methods=["POST"])
@token_required
def mentor_book(current_user):
    try:

        data = request.json

        db_conn = get_db_connection()
        cursor = db_conn.cursor()

        cursor.execute("""
            INSERT INTO mentor_bookings
            (
                mentor_id,
                user_id,
                travel_date,
                start_time,
                end_time,
                travellers,
                meeting_point,
                special_request,
                total_price,
                status
            )
            VALUES
            (%s,%s,%s,%s,%s,%s,%s,%s,%s,'Confirmed')
        """, (
            data["mentor_id"],
            current_user.id,
            data["travel_date"],
            data["start_time"],
            data["end_time"],
            data["travellers"],
            data["meeting_point"],
            data.get("special_request", ""),
            data["total_price"]
        ))

        db_conn.commit()

        cursor.close()
        db_conn.close()

        return jsonify({
            "status": "success",
            "message": "Mentor booked successfully."
        })

    except Exception as e:

        print("BOOKING ERROR:", e)

        return jsonify({
            "status": "fail",
            "message": str(e)
        }), 500
@app.route("/my-bookings", methods=["GET"])
@token_required
def my_bookings(current_user):

    try:

        db_conn = get_db_connection()
        cursor = db_conn.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                mb.booking_id,
                mb.travel_date,
                mb.start_time,
                mb.end_time,
                mb.travellers,
                mb.meeting_point,
                mb.special_request,
                mb.total_price,
                mb.status,
                m.name AS mentor_name,
                m.city,
                m.profile_image AS image
            FROM mentor_bookings mb
            JOIN mentors m
                ON mb.mentor_id = m.mentor_id
            WHERE mb.user_id = %s
            ORDER BY mb.booking_id DESC
        """, (current_user.id,))

        bookings = cursor.fetchall()
        for booking in bookings:
            if booking["start_time"]:
                booking["start_time"] = str(booking["start_time"])
            if booking["end_time"]:
                booking["end_time"] = str(booking["end_time"])

        cursor.close()
        db_conn.close()

        return jsonify(bookings)

    except Exception as e:

        print("MY BOOKINGS ERROR:", e)

        return jsonify([]), 500
# =====================================================
# BOOK MENTOR
# =====================================================


    #---------- RUN ----------------
if __name__ == "__main__":
    with app.app_context():
        fetch_and_update_places()

    app.run(
    debug=True,
    host="0.0.0.0",
    port=5000
)
    

print("✅ REGISTERED ROUTES:")
print(app.url_map)