"""Exercise the real import against a temporary Git catalog, without touching production."""
import json, sqlite3, subprocess, tempfile
from pathlib import Path
root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as d:
    d=Path(d)
    def git(*args): return subprocess.check_output(["git","-C",str(d),*args],text=True).strip()
    git("init","-q")
    p=d/"public/v2/subjects.v1.json"
    p.parent.mkdir(parents=True)
    p.write_text(json.dumps({"schema":"qp.v2.public-subjects.v1","asOf":"2026-11-21","status":"CURATED_EDUCATIONAL_PREVIEW","subjects":[{"slug":"water","title":"Water","description":"Pueblo's rivers","overview":"Learn","subtopics":["Rights"],"related":["energy","missing"]},{"slug":"energy","title":"Energy","description":"Power","overview":"Learn","subtopics":[],"related":["water"]}]}))
    git("add",".")
    git("-c","user.name=Fixture","-c","user.email=test@example.invalid","commit","-qm","fixture")
    commit=git("rev-parse","HEAD")
    sql=subprocess.check_output(["node",str(root/"scripts/import-subjects.mjs"),commit],cwd=d,text=True)
    db=sqlite3.connect(":memory:")
    db.executescript((root/"migrations/0001_public_catalog.sql").read_text())
    db.executescript(sql)
    assert db.execute("SELECT state,source_commit FROM editions").fetchone()==("staged",commit)
    assert db.execute("SELECT count(*) FROM topics").fetchone()==(2,)
    assert db.execute("SELECT count(*) FROM topic_links").fetchone()==(2,)
    assert db.execute("SELECT description FROM topics WHERE slug='water'").fetchone()==("Pueblo's rivers",)
print("PASS: pinned Git import, quotes, related links and staged-only edition")
