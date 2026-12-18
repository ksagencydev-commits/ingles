"""Rebuild the local distributable, verifying all entries before replacement."""
from pathlib import Path
import tempfile
import zipfile

root = Path("dist")
files = sorted(p for p in root.rglob("*") if p.is_file())
target = Path("english-pwa.zip")
with tempfile.TemporaryDirectory(dir=".") as temp:
    stage = Path(temp) / target.name
    with zipfile.ZipFile(stage, "x", zipfile.ZIP_DEFLATED) as archive:
        for path in files:
            archive.write(path, path.relative_to(root))
    with zipfile.ZipFile(stage) as archive:
        assert {"index.html", "app.webmanifest", "sw.js", "content/manifest.json"}.issubset(archive.namelist())
        assert archive.testzip() is None
        for path in files:
            assert archive.read(path.relative_to(root).as_posix()) == path.read_bytes()
    stage.replace(target)
print(target,len(files),"arquivos verificados")
