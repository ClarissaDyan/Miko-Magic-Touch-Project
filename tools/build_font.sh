#!/bin/sh
# Subset the two rounded fonts (both SIL Open Font License 1.1) to the characters the site uses.
#   sh tools/build_font.sh path/to/Nunito[wght].ttf path/to/ChironGoRoundTC[wght].ttf        needs: pip install fonttools brotli
# English comes from Nunito, Chinese and full-width punctuation from Chiron GoRound TC.
cd "$(dirname "$0")/.." || exit 1
cat js/*.js index.html > /tmp/site-chars.txt
pyftsubset "$1" --unicodes=U+0020-007E,U+00A0-00FF,U+2010-2026 --flavor=woff2 --output-file=assets/nunito-subset.woff2
pyftsubset "$2" --text-file=/tmp/site-chars.txt --unicodes=U+3000-3011,U+FF01-FF5E --flavor=woff2 --output-file=assets/chiron-goround-tc-subset.woff2
ls -l assets/*.woff2
