#!/usr/bin/env python3
"""Chiffre les pages HTML du site complet Stelbe avec un mot de passe.

Usage : python3 chiffrer_apercu.py DOSSIER_SOURCE DOSSIER_SORTIE
Le mot de passe est lu dans la variable APERCU_MOT_DE_PASSE (jamais écrit dans un fichier).
Les pages .html deviennent illisibles sans le mot de passe ; les autres fichiers sont copiés tels quels.
"""
import base64, os, shutil, sys, json, hashlib
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

ITER = 310000
src, dst = sys.argv[1], sys.argv[2]
mdp = os.environ.get("APERCU_MOT_DE_PASSE")
if not mdp:
    sys.exit("APERCU_MOT_DE_PASSE manquant")
sel = os.urandom(16)
cle = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=sel, iterations=ITER).derive(mdp.encode())
aes = AESGCM(cle)
b64 = lambda b: base64.b64encode(b).decode()
modele = open(os.path.join(os.path.dirname(__file__), "page-verrouillee.html"), encoding="utf-8").read()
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
            ct = aes.encrypt(iv, open(s, "rb").read(), None)
            donnees = json.dumps({"sel": b64(sel), "iv": b64(iv), "c": b64(ct), "it": ITER, "v": hashlib.sha256(sel).hexdigest()[:12]})
            profondeur = rel.count(os.sep)
            open(d, "w", encoding="utf-8").write(modele.replace("__DONNEES__", donnees).replace("__RACINE__", "../" * profondeur))
            n += 1
        else:
            shutil.copy(s, d)
print(f"{n} pages chiffrées dans {dst}")
