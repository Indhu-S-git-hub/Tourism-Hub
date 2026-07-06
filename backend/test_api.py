import requests
from config.db import get_db_connection

API_KEY = "5ae2e3f221c38a28845f05b6d5effb1a1bec6912094712e7654f80e2"

url = "https://api.opentripmap.com/0.1/en/places/radius"

params = {
    "radius": 10000,
    "lon": 77.5385,
    "lat": 8.0883,
    "apikey": API_KEY
}

response = requests.get(url, params=params)
data = response.json()

db = get_db_connection()
cursor = db.cursor()

unique_places = set()

for p in data["features"]:
    props = p["properties"]

    name = props.get("name")
    rating = props.get("rate", 0)

    # ❌ skip bad data
    if not name or len(name) < 3:
        continue

    if name in unique_places:
        continue

    unique_places.add(name)

    # ✅ DEFAULT VALUES
    location = "Kanyakumari"
    description = "Tourist attraction in Kanyakumari"

    # ✅ CATEGORY LOGIC (SMART)
    kinds = props.get("kinds", "")

    if "beach" in kinds:
        category = "Beach"
    elif "temple" in kinds or "religion" in kinds:
        category = "Temple"
    elif "museum" in kinds:
        category = "Museum"
    elif "fort" in kinds:
        category = "Fort"
    else:
        category = "Other"

    # ✅ IMAGE (temporary placeholder)
    image = "https://source.unsplash.com/400x300/?travel,beach"

    cursor.execute("""
        INSERT INTO places (name, location, description, category, rating, image)
        VALUES (%s, %s, %s, %s, %s, %s)
    """, (name, location, description, category, rating, image))

db.commit()
cursor.close()
db.close()

print("✅ Data inserted into your existing table!")


