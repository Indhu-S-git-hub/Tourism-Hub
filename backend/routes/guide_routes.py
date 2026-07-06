from flask import Blueprint, request, jsonify

from config.db import get_db_connection

guide_bp = Blueprint("guide_bp", __name__)

# =====================================================
# GET ALL MENTORS
# =====================================================
@guide_bp.route("/mentors", methods=["GET"])
def get_mentors():
    try:
        db = get_db_connection()
        cursor = db.cursor(dictionary=True)

        cursor.execute("""
            SELECT *
FROM mentors
ORDER BY mentor_id DESC
        """)

        mentors = cursor.fetchall()

        cursor.close()
        db.close()

        return jsonify(mentors)

    except Exception as e:
        print("GET MENTORS ERROR:", e)
        return jsonify({"error": "Failed to fetch mentors"}), 500


# =====================================================
# SEARCH MENTORS
# =====================================================
@guide_bp.route("/mentors/search", methods=["GET"])
def search_mentors():

    try:

        q = request.args.get("q", "")

        db = get_db_connection()
        cursor = db.cursor(dictionary=True)

        cursor.execute("""
            SELECT *
            FROM mentors
            WHERE
                status='Approved'
                AND
                (
                    name LIKE %s
                    OR city LIKE %s
                    OR specialization LIKE %s
                    OR languages LIKE %s
                )
        """,
        (
            f"%{q}%",
            f"%{q}%",
            f"%{q}%",
            f"%{q}%"
        ))

        mentors = cursor.fetchall()

        cursor.close()
        db.close()

        return jsonify(mentors)

    except Exception as e:

        print(e)

        return jsonify({"error":"Search Failed"}),500


# =====================================================
# SINGLE MENTOR
# =====================================================
@guide_bp.route("/mentors/<int:mentor_id>", methods=["GET"])
def mentor_details(mentor_id):

    try:

        db = get_db_connection()
        cursor = db.cursor(dictionary=True)

        cursor.execute("""
            SELECT *
            FROM mentors
            WHERE mentor_id=%s
        """,(mentor_id,))

        mentor = cursor.fetchone()

        cursor.close()
        db.close()

        if not mentor:

            return jsonify({"error":"Mentor Not Found"}),404

        return jsonify(mentor)

    except Exception as e:

        print(e)

        return jsonify({"error":"Failed"}),500


# =====================================================
# REGISTER AS MENTOR
# =====================================================
@guide_bp.route("/mentor/register", methods=["POST"])
def register_mentor():

    try:

        data = request.json

        db = get_db_connection()
        cursor = db.cursor()

        cursor.execute("""
        INSERT INTO mentors
        (
            name,
            email,
            phone,
            city,
            languages,
            experience,
            specialization,
            price,
            description,
            profile_image,
            status
        )

        VALUES
        (
            %s,%s,%s,%s,%s,%s,%s,%s,%s,%s,'Pending'
        )
        """,

        (

            data["name"],

            data["email"],

            data["phone"],

            data["city"],

            data["languages"],

            data["experience"],

            data["specialization"],

            float(data["price"]) if data.get("price") else 800,

            data["description"],

            data.get("profile_image","/images/default_mentor.jpg")

        ))

        db.commit()

        cursor.close()

        db.close()

        return jsonify({

            "status":"success",

            "message":"Registration Submitted"

        })

    except Exception as e:

        print(e)

        return jsonify({"error":"Registration Failed"}),500
