#!/bin/bash
# Náhľad jamy.sk do artefaktu: presná kópia aktuálneho web/ + pruh s odkazom na úpravy na živom webe.
set -e
S=/tmp/claude-0/s/446269558642/scratchpad; P=$S/nahlad
rm -rf $P && mkdir -p $P
cd /home/user/jamyhouse/web
cp -r *.html *.js styl.css img favicon.ico favicon-32.png $P/
rm -f $P/uprava.js
cd $P
CAS=$(TZ=Europe/Bratislava date '+%-d. %-m. %Y o %H:%M')
CAS_ID=$(date +%s)
VER=$(cd /home/user/jamyhouse && git rev-parse --short HEAD)
PRUH='<div style="position:relative;z-index:30;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.35rem .9rem;padding:.5rem 16px;background:#1d1712;color:#E9DFD0;font:500 13px/1.3 system-ui,sans-serif;text-align:center"><span><b style="color:#fff">Pravé tlačidlo myši = upraviť</b> text, fotku alebo odkaz · náhľad z '"$CAS"'</span> <a href="https://www.jamy.sk/" target="_blank" rel="noopener" style="color:#E9DFD0;text-decoration:underline">otvoriť www.jamy.sk ↗</a></div>'
for f in *.html; do
  sed -i 's|href="/"|href="index.html"|g' "$f"
  sed -i -E 's#(src|href)="(jamy\.js|preklady\.js|styl\.css|sauna\.js|platba-qr\.js)"#\1="\2?v='"$VER"'"#g' "$f"
  python3 - "$f" "$PRUH" <<'PY'
import sys
f,pruh=sys.argv[1],sys.argv[2]; s=open(f).read()
i=s.find('<header'); 
if i>=0: s=s[:i]+pruh+'\n'+s[i:]
open(f,'w').write(s)
PY
done
cp $S/nahlad-uprava.js $P/
cp index.html domov.html
sed -i 's|<link rel="stylesheet" href="styl.css?v='"$VER"'">|&\n<script src="nahlad-uprava.js?v='"$CAS_ID"'"></script>|' index.html
grep -c "nahlad-uprava.js" index.html
grep -c "Pravé tlačidlo myši" *.html | tr '\n' ' '; echo; echo "$CAS $VER"
