#!/usr/bin/env python3
"""Chiffre les pages HTML du site complet Stelbe avec la clé du site.

Usage : APERCU_CLE=... python3 chiffrer_apercu.py DOSSIER_SOURCE DOSSIER_SORTIE
APERCU_CLE : la clé du site (32 octets en base64), gardée en secret GitHub. Jamais dans le dépôt.
Le fichier acces.json (ouvert ou fermé, mot de passe) n'est pas touché : il est écrit par acces.py.
"""
import base64, os, shutil, sys, json
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

src, dst = sys.argv[1], sys.argv[2]
cle = base64.b64decode(os.environ["APERCU_CLE"])
assert len(cle) == 32
aes = AESGCM(cle)
b64 = lambda b: base64.b64encode(b).decode()
modele = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "page-verrouillee.html"), encoding="utf-8").read()
acces = os.path.join(dst, "acces.json")
garde = open(acces).read() if os.path.exists(acces) else None
if os.path.exists(dst):
    shutil.rmtree(dst)
n = 0
for racine, _, fichiers in os.walk(src):
    for f in fichiers:
        s = os.path.join(racine, f)
        rel = os.path.relpath(s, src)
        d = os.path.join(dst, rel)
        os.makedirs(os.path.dirname(d), exist_ok=True)
        if f.endswith(".html"):
            iv = os.urandom(12)
            donnees = json.dumps({"iv": b64(iv), "c": b64(aes.encrypt(iv, open(s, "rb").read(), None))})
            prof = "../" * rel.count(os.sep)
            open(d, "w", encoding="utf-8").write(modele.replace("__DONNEES__", donnees).replace("__RACINE__", prof))
            n += 1
        else:
            shutil.copy(s, d)
open(acces, "w").write(garde or json.dumps({"ouvert": False}))
print(f"{n} pages chiffrées dans {dst}")
