# uso: python3 campeoes_texturas.py  -> /tmp/g/tex/<modelo>/: cor, relevo e brilho que os autores guardaram dentro dos arquivos do Blender
import bpy,sys
D='/tmp/g/dl/'
W={'delf':(D+'dark-elf-game-ready-and-animated/DarkElf-Final.zip_x/DarkElf-Final.blend',r'DarkElf|col_body'),
'dwarf':(D+'dwarf-fixed/fixeddwarf.zip_x/fixed.blend',r'a_|b_|c_|leather|n002'),
'priest':(D+'the-dark-priest/dark%20priest%20game.blend',r'normal|text|stripes|occl|high'),'sintel':(D+'model-sintel.blend','Sintel')}
import re,os
for k,(f,r) in W.items():
    bpy.ops.wm.open_mainfile(filepath=f,use_scripts=False);os.makedirs(f'/tmp/g/tex/{k}',exist_ok=True)
    for i in bpy.data.images:
        if i.packed_file and re.match(r,i.name) or (i.packed_file and k=='priest' and 'photo' not in i.name):
            b=i.packed_file.data;e='jpg' if b[:2]==b'\xff\xd8' else 'png' if b[:4]==b'\x89PNG' else 'bin'
            open(f'/tmp/g/tex/{k}/{re.sub("[^A-Za-z0-9]","_",i.name)}.{e}','wb').write(b)
    print(k,[ (m.name,[ (l.from_node.image.name if getattr(l.from_node,'image',None) else l.from_node.type, l.to_socket.name) for l in m.node_tree.links]) for m in bpy.data.materials if m.node_tree][:12])
