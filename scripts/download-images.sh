#!/bin/bash
set -e
cd "$(dirname "$0")/.."
BASE="https://polarisklimatyzacja.pl/pluginAppObj/pluginAppObj_54"
mkdir -p assets/img/gallery/full assets/img/hero assets/img/icons assets/img/logos assets/data

SB_FILES=(
  "1-klima--1-_sb.jpg"
  "1-klima--10-_sb.jpg"
  "1-klima--2-_sb.jpg"
  "1-klima--3-_sb.jpg"
  "1-klima--4-_sb.jpg"
  "1-klima--5-_sb.jpg"
  "1-klima--6-_sb.jpg"
  "1-klima--7-_sb.jpg"
  "1-klima--8-_sb.jpg"
  "1-klima--9-_sb.jpg"
  "1-klima--11-_sb_d89qsnxx.jpg"
  "2-klima--1-_sb.jpg"
  "2-klima--10-_sb.jpg"
  "2-klima--11-_sb.jpg"
  "2-klima--3-_sb_wno4lmwq.jpg"
  "2-klima--4-_sb.JPG"
  "2-klima--5-_sb.JPG"
  "2-klima--6-_sb.jpg"
  "2-klima--8-_sb.jpg"
  "2-klima--9-_sb.jpg"
  "2-klima--2-_sb.jpg"
  "3-klima--1-_sb.jpg"
  "3-klima--2-_sb.jpg"
  "3-klima--3-_sb.jpg"
  "3-klima--5-_sb.jpg"
  "z3-klima--4-_sb.jpg"
)

FW_FILES=(
  "1-klima--1-_fw.jpg"
  "1-klima--10-_fw.jpg"
  "1-klima--2-_fw.jpg"
  "1-klima--3-_fw.jpg"
  "1-klima--4-_fw.jpg"
  "1-klima--5-_fw.jpg"
  "1-klima--6-_fw.jpg"
  "1-klima--7-_fw.jpg"
  "1-klima--8-_fw.jpg"
  "1-klima--9-_fw.jpg"
  "1-klima--11-_fw.jpg"
  "2-klima--1-_fw.jpg"
  "2-klima--10-_fw.jpg"
  "2-klima--11-_fw.jpg"
  "2-klima--3-_fw.jpg"
  "2-klima--4-_fw.jpg"
  "2-klima--5-_fw.jpg"
  "2-klima--6-_fw.jpg"
  "2-klima--8-_fw.jpg"
  "2-klima--9-_fw.jpg"
  "2-klima--2-_fw.jpg"
  "3-klima--1-_fw.jpg"
  "3-klima--2-_fw.jpg"
  "3-klima--3-_fw.jpg"
  "3-klima--5-_fw.jpg"
  "z3-klima--4-_fw.jpg"
)

for i in "${!SB_FILES[@]}"; do
  num=$(printf "%02d" $((i + 1)))
  curl -sL "$BASE/${SB_FILES[$i]}" -o "assets/img/gallery/${num}.jpg"
  curl -sL "$BASE/${FW_FILES[$i]}" -o "assets/img/gallery/full/${num}.jpg"
  echo "Downloaded $num"
done

curl -sL "https://polarisklimatyzacja.pl/images/pexels-max-vakhtbovych-6283961.jpg" -o assets/img/hero/klimatyzacja.jpg
curl -sL "https://polarisklimatyzacja.pl/images/billionphotos-4211310.jpg" -o assets/img/hero/pompy-ciepla.jpg
curl -sL "https://polarisklimatyzacja.pl/images/klimatyzacja-polaris-zgorzelec.jpg" -o assets/img/hero/finansowanie.jpg
curl -sL "https://polarisklimatyzacja.pl/images/klima-ikona.png" -o assets/img/icons/klimatyzacja.png
curl -sL "https://polarisklimatyzacja.pl/images/pompa-ciepla-ikona.png" -o assets/img/icons/pompa-ciepla.png
curl -sL "https://polarisklimatyzacja.pl/images/serwis-ikona.png" -o assets/img/icons/montaz.png
curl -sL "https://polarisklimatyzacja.pl/images/gree-logo.png" -o assets/img/logos/gree.png
curl -sL "https://polarisklimatyzacja.pl/images/panasonik-logo.png" -o assets/img/logos/panasonic.png
curl -sL "https://polarisklimatyzacja.pl/images/de_25.png" -o assets/img/icons/de-flag.png
curl -sL "https://polarisklimatyzacja.pl/favicon.ico" -o favicon.ico

echo "Done. Gallery count: $(ls assets/img/gallery/*.jpg 2>/dev/null | wc -l | tr -d ' ')"
