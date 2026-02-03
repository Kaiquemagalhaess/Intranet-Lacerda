import os
import sqlite3
import uuid

import bcrypt
from flask import Flask, jsonify, request, send_from_directory, session, render_template
from flask_cors import CORS


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "intranet.db")
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app = Flask(__name__, static_folder="static", template_folder="templates")
app.secret_key = os.environ.get("INTRANET_SECRET_KEY", "sua-chave-secreta-aqui-mude-isso")
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

CORS(app, supports_credentials=True)


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_database():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS marketing_content (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            image_url TEXT NOT NULL,
            position INTEGER NOT NULL,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    conn.commit()

    cursor.execute("SELECT COUNT(*) as count FROM users")
    if cursor.fetchone()["count"] == 0:
        default_users = [
            ("ti", "123"),
            ("mkt", "123"),
        ]
        for username, password in default_users:
            hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt(rounds=10))
            cursor.execute(
                "INSERT INTO users (username, password) VALUES (?, ?)",
                (username, hashed.decode("utf-8")),
            )
        conn.commit()

    cursor.execute("SELECT COUNT(*) as count FROM marketing_content")
    if cursor.fetchone()["count"] == 0:
        default_content = [
            {
                "title": "Lacerda1",
                "description": "Lorem Ipsum é um texto padrão em latim sem sentido, usado por designers e editores para preencher espaços em layouts (sites, revistas, etc.) antes que o conteúdo final esteja pronto, permitindo focar na estética visual (tipografia, formatação) sem distrair com o significado do texto. Ele funciona como um \"texto de preenchimento\" (dummy text), com distribuição de letras similar à de um texto real, e tem sido usado desde o século XVI, popularizado em softwares de design",
                "image_url": "static/images/cont1.jpg",
                "position": 1,
            },
            {
                "title": "Lacerda",
                "description": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod.",
                "image_url": "static/images/cont2.jpg",
                "position": 2,
            },
            {
                "title": "Teste",
                "description": "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quod.",
                "image_url": "static/images/cont3.jpg",
                "position": 3,
            },
        ]
        cursor.executemany(
            "INSERT INTO marketing_content (title, description, image_url, position) VALUES (?, ?, ?, ?)",
            [
                (item["title"], item["description"], item["image_url"], item["position"])
                for item in default_content
            ],
        )
        conn.commit()

    conn.close()

init_database()


def is_authenticated():
    return bool(session.get("user_id"))


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/uploads/<path:filename>")
def uploaded_file(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)


@app.post("/api/login")
def login():
    data = request.get_json(silent=True) or {}
    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        return jsonify({"error": "Usuário e senha são obrigatórios"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE username = ?", (username,))
    user = cursor.fetchone()
    conn.close()

    if not user:
        return jsonify({"error": "Usuário ou senha inválidos"}), 401

    stored_hash = user["password"]
    if isinstance(stored_hash, str):
        stored_hash = stored_hash.encode("utf-8")

    if not bcrypt.checkpw(password.encode("utf-8"), stored_hash):
        return jsonify({"error": "Usuário ou senha inválidos"}), 401

    session["user_id"] = user["id"]
    session["username"] = user["username"]

    return jsonify(
        {"success": True, "message": "Login realizado com sucesso", "username": user["username"]}
    )


@app.post("/api/logout")
def logout():
    session.clear()
    return jsonify({"success": True, "message": "Logout realizado com sucesso"})


@app.get("/api/check-auth")
def check_auth():
    if is_authenticated():
        return jsonify({"authenticated": True, "username": session.get("username")})
    return jsonify({"authenticated": False})


@app.get("/api/marketing-content")
def get_marketing_content():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM marketing_content ORDER BY position")
    rows = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(rows)


@app.put("/api/marketing-content/<int:content_id>")
def update_marketing_content(content_id):
    if not is_authenticated():
        return jsonify({"error": "Não autorizado"}), 401

    data = request.get_json(silent=True) or {}
    title = data.get("title")
    description = data.get("description")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        """
        UPDATE marketing_content
        SET title = ?, description = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
        """,
        (title, description, content_id),
    )
    conn.commit()
    conn.close()

    return jsonify({"success": True, "message": "Conteúdo atualizado com sucesso"})


@app.post("/api/marketing-content")
def add_marketing_content():
    if not is_authenticated():
        return jsonify({"error": "Não autorizado"}), 401

    data = request.get_json(silent=True) or {}
    title = data.get("title", "Novo Card")
    description = data.get("description", "Descrição do novo card")
    image_url = data.get("image_url", "static/images/cont1.jpg")

    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT MAX(position) as max_pos FROM marketing_content")
    max_pos = cursor.fetchone()["max_pos"] or 0
    
    cursor.execute(
        "INSERT INTO marketing_content (title, description, image_url, position) VALUES (?, ?, ?, ?)",
        (title, description, image_url, max_pos + 1),
    )
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()

    return jsonify({"success": True, "message": "Card adicionado com sucesso", "id": new_id})


@app.delete("/api/marketing-content/<int:content_id>")
def delete_marketing_content(content_id):
    if not is_authenticated():
        return jsonify({"error": "Não autorizado"}), 401

    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) as count FROM marketing_content")
    count = cursor.fetchone()["count"]
    
    if count <= 3:
        conn.close()
        return jsonify({"error": "Não é possível excluir. Mínimo de 3 cards necessários."}), 400

    cursor.execute("SELECT image_url FROM marketing_content WHERE id = ?", (content_id,))
    row = cursor.fetchone()
    if row and row["image_url"] and row["image_url"].startswith("/uploads/"):
        filename = os.path.basename(row["image_url"])
        file_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except:
                pass

    cursor.execute("DELETE FROM marketing_content WHERE id = ?", (content_id,))
    conn.commit()
    conn.close()

    return jsonify({"success": True, "message": "Card excluído com sucesso"})


def is_allowed_file(filename):
    allowed = {"jpg", "jpeg", "png", "gif", "webp"}
    return "." in filename and filename.rsplit(".", 1)[1].lower() in allowed


@app.post("/api/upload-image/<int:content_id>")
def upload_image(content_id):
    if not is_authenticated():
        return jsonify({"error": "Não autorizado"}), 401

    if "image" not in request.files:
        return jsonify({"error": "Nenhuma imagem foi enviada"}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "Nenhuma imagem foi enviada"}), 400

    if not is_allowed_file(file.filename):
        return jsonify({"error": "Apenas imagens são permitidas!"}), 400

    ext = os.path.splitext(file.filename)[1].lower()
    filename = f"{uuid.uuid4().hex}{ext}"
    save_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
    file.save(save_path)

    image_url = f"/uploads/{filename}"

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT image_url FROM marketing_content WHERE id = ?", (content_id,))
    row = cursor.fetchone()
    if row and row["image_url"] and row["image_url"].startswith("/uploads/"):
        old_name = os.path.basename(row["image_url"])
        old_path = os.path.join(app.config["UPLOAD_FOLDER"], old_name)
        if os.path.exists(old_path):
            os.remove(old_path)

    cursor.execute(
        """
        UPDATE marketing_content
        SET image_url = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
        """,
        (image_url, content_id),
    )
    conn.commit()
    conn.close()

    return jsonify(
        {"success": True, "message": "Imagem atualizada com sucesso", "imageUrl": image_url}
    )


if __name__ == "__main__":
    init_database()
    app.run(host="0.0.0.0", port=3000, debug=True)
