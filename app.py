from flask import Flask, render_template, request, jsonify, session
from werkzeug.security import generate_password_hash, check_password_hash
from database import initialize_database, get_connection
import os

app = Flask(__name__)

app.secret_key = os.environ.get("SECRET_KEY", "brain-master-development-key")

initialize_database()


@app.route("/")
def home():
    return render_template("index.html")


# Check logged-in student
@app.route("/api/session")
def check_session():
    if "user_id" in session:
        return jsonify({
            "logged_in": True,
            "username": session["username"]
        })

    return jsonify({"logged_in": False})


# Student Signup
@app.route("/api/signup", methods=["POST"])
def signup():
    data = request.get_json() or {}

    username = data.get("username", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not username or not email or not password:
        return jsonify({"error": "All fields are required"}), 400

    if len(password) < 8:
        return jsonify({"error": "Password must contain at least 8 characters"}), 400

    hashed_password = generate_password_hash(password)

    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute(
            "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
            (username, email, hashed_password)
        )
        conn.commit()

        return jsonify({"message": "Signup successful. Please login."})

    except Exception:
        return jsonify({"error": "Email already registered"}), 409

    finally:
        conn.close()


# Student Login
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json() or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT * FROM users WHERE email = ?",
        (email,)
    )

    user = cursor.fetchone()
    conn.close()

    if user and check_password_hash(user["password"], password):
        session.clear()
        session["user_id"] = user["id"]
        session["username"] = user["username"]

        return jsonify({
            "message": "Login successful",
            "username": user["username"]
        })

    return jsonify({"error": "Invalid email or password"}), 401


# Logout
@app.route("/api/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Logged out successfully"})


# Save Quiz Result
@app.route("/api/save-result", methods=["POST"])
def save_result():
    if "user_id" not in session:
        return jsonify({"error": "Please login first"}), 401

    data = request.get_json() or {}

    category = data.get("category", "General")
    score = data.get("score")
    total = data.get("total")

    if type(score) is not int or type(total) is not int:
        return jsonify({"error": "Invalid score"}), 400

    if total <= 0 or score < 0 or score > total:
        return jsonify({"error": "Invalid result"}), 400

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """INSERT INTO results
        (username, category, score, total, user_id)
        VALUES (?, ?, ?, ?, ?)""",
        (
            session["username"],
            category,
            score,
            total,
            session["user_id"]
        )
    )

    conn.commit()
    conn.close()

    return jsonify({"message": "Result saved successfully"})


# Show only logged-in student's results
@app.route("/api/results")
def get_results():
    if "user_id" not in session:
        return jsonify({"error": "Please login first"}), 401

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """SELECT username, category, score, total, date
        FROM results
        WHERE user_id = ?
        ORDER BY id DESC""",
        (session["user_id"],)
    )

    results = cursor.fetchall()
    conn.close()

    return jsonify([
        [
            row["username"],
            row["category"],
            row["score"],
            row["total"],
            row["date"]
        ]
        for row in results
    ])


if __name__ == "__main__":
    app.run(debug=True)
