from config.db import get_db_connection

def fetch_all_places():
    db = get_db_connection()
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM places")
    data = cursor.fetchall()
    cursor.close()
    db.close()
    return data