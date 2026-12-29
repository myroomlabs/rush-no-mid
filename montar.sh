#!/bin/sh
# junta src/ num único index.html
set -e
cd "$(dirname "$0")/src"
partes="1.js 1b.js 1c.js 1a.js 1e.js 1v.js 1s.js 1m.js 1d.js 1t.js 2.js 2a.js 2f.js 2b.js 2d.js 2c.js 3.js 4.js 4b.js 4d.js 4e.js 4c.js 4f.js 5.js"
cat $partes > ../.tudo.js && node --check ../.tudo.js && rm ../.tudo.js
{
  cat 0.html
  echo '<script src="https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.min.js"></script>'
  echo '<script>window.THREE||document.write('"'"'<script src="https://unpkg.com/three@0.159.0/build/three.min.js"><\/script>'"'"')</script>'
  echo '<script>'; echo '"use strict";{'; cat $partes; echo '}'; echo '</script>'; echo '</body></html>'
} > ../index.html
wc -c ../index.html
