from flask import Flask, render_template, request, jsonify
from database import initialize_database, get_connection

app = Flask(__name__)

initialize_database()

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/save-result", methods=["POST"])
def save_result():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Invalid data"}), 400

    username = data.get("username", "Student")
    category = data.get("category", "General")
    score = data.get("score", 0)
    total = data.get("total", 0)

    if not isinstance(score, int) or not isinstance(total, int):
        return jsonify({"error": "Invalid score"}), 400

    if total <= 0 or score < 0 or score > total:
        return jsonify({"error": "Invalid result"}), 400

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """INSERT INTO results
        (username, category, score, total)
        VALUES (?, ?, ?, ?)""",
        (username, category, score, total)
    )

    conn.commit()
    conn.close()

    return jsonify({"message": "Result saved successfully"})

@app.route("/api/results")
def get_results():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """SELECT username, category, score, total, date
        FROM results ORDER BY id DESC"""
    )

    results = cursor.fetchall()
    conn.close()

    return jsonify(results)

if __name__ == "__main__":
    app.run(debug=True)