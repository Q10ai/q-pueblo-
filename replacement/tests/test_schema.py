import sqlite3
from pathlib import Path
db = sqlite3.connect(":memory:")
db.executescript((Path(__file__).resolve().parents[1]/"migrations/0001_public_catalog.sql").read_text())
for i in ("a","b"):
    db.execute("INSERT INTO editions VALUES(?,?,?,?,?,?)",(i,"a"*40,"public/v2/subjects.v1.json","preview","2026-11-21","staged"))
    db.execute("INSERT INTO topics VALUES(?,?,?,?,?,?)",(i,"water","Water","Learn about water","Educational overview","[]"))
assert not db.execute("SELECT t.slug FROM topics t JOIN editions e ON e.id=t.edition_id AND e.state='published'").fetchall()
db.execute("UPDATE editions SET state='published' WHERE id='a'")
assert db.execute("SELECT t.slug FROM topics t JOIN editions e ON e.id=t.edition_id AND e.state='published'").fetchall()==[("water",)]
try:
    db.execute("UPDATE editions SET state='published' WHERE id='b'")
    raise AssertionError("multiple published editions allowed")
except sqlite3.IntegrityError:
    pass
try:
    db.execute("INSERT INTO topic_links VALUES('a','water','unknown')")
    raise AssertionError("dangling relation allowed")
except sqlite3.IntegrityError:
    pass
assert db.execute("SELECT slug FROM topics WHERE title LIKE ? ESCAPE '\\'",("%Water%",)).fetchall()==[("water",),("water",)]
print("PASS: staged records hidden, single publication, referential integrity and SQL LIKE escape")
