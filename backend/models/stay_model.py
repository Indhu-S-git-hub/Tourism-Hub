from config.db import get_db_connection

def fetch_all_stays():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT * FROM stays")
    data = cursor.fetchall()

    cursor.close()
    db.close()

    # convert amenities string → list
    for d in data:
        if d["amenities"]:
            d["amenities"] = d["amenities"].split(",")
        else:
            d["amenities"] = []

    return data