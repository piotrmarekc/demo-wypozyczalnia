set -e
cd "$(dirname "$0")"
export NODE_PATH="$PWD/node_modules" PYTHONIOENCODING=utf-8
D="C:/Claude/PMC skills/Demo-wypozyczalnia-PMC-budowa-krok-po-kroku.pptx"
node build.js
python -c "
import zipfile,sys
p=sys.argv[1]
z=zipfile.ZipFile(p); items=[(i,z.read(i)) for i in z.infolist() if not i.filename.endswith('/')]; z.close()
with zipfile.ZipFile(p,'w',zipfile.ZIP_DEFLATED) as o:
  [o.writestr(i,d) for i,d in items]
" "$D"
python "C:/Users/Piotr/.claude/skills/synced/04df4a99-435d-403f-bcb5-acea272d62e4_4a00bafc-cba7-4aab-8b84-d4a63c282e77/pptx/scripts/office/validate.py" "$D" | tail -2
python check.py "$D" | tail -4
