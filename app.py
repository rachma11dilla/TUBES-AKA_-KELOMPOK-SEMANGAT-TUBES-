import csv, io, os, zipfile
from flask import Flask, jsonify, render_template

BASE = os.path.dirname(os.path.abspath(__file__))
ZIP_PATH = os.path.join(BASE, "data", "archive.zip")  # dataset dibaca langsung dari ZIP
CSV_NAME = "tourism_with_id.csv"

app = Flask(__name__)


def load_destinations():
    with zipfile.ZipFile(ZIP_PATH) as z:
        name = next(n for n in z.namelist() if n.endswith(CSV_NAME))
        text = z.read(name).decode("utf-8-sig")
    rows = []
    for r in csv.DictReader(io.StringIO(text)):  # kolom "Unnamed" tidak diambil
        try:
            rating = float(r["Rating"])
        except (KeyError, ValueError, TypeError):
            continue
        rows.append({
            "id": int(r["Place_Id"]), "name": r["Place_Name"].strip(),
            "category": r["Category"], "city": r["City"],
            "price": int(float(r["Price"] or 0)), "rating": rating,
        })
    rows.sort(key=lambda d: (d["rating"], d["id"]))  # ascending berdasarkan Rating
    return rows


DESTINATIONS = load_destinations()


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/destinations")
def destinations():
    return jsonify(DESTINATIONS)


if __name__ == "__main__":
    # Gunakan port khusus agar tidak tersambung ke server versi lama di port 5000.
    app.run(host="127.0.0.1", port=5001, debug=True, use_reloader=False)
