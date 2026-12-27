python3 -I -c "
import json,sys
c=json.load(open('/tmp/g/conv/armas.json'))
for k in sys.argv[1:]:print(k+'\t'+json.dumps(c[k]))" "$@" | while IFS=$'\t' read k v; do printf '%s\0%s\0' "$k" "$v"; done | xargs -0 -n 2 -P 4 sh -c 'timeout 60 /tmp/g/bv/bin/python /tmp/g/conv/arma_b.py "$1" /tmp/g/arm/ex/$0 2>&1 | grep -E "^==|^img|Error"'
