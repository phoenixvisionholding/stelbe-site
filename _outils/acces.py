#!/usr/bin/env python3
"""Ouvre ou ferme l'aperçu privé. Usage : python3 acces.py ouvrir|fermer CHEMIN/acces.json
ouvrir : lit APERCU_CLE et APERCU_MOT_DE_PASSE (secrets GitHub) et range la clé du site sous ce mot de passe.
fermer : plus personne n'entre, même ceux qui avaient déjà tapé le mot de passe.
"""
import base64, os, sys, json, hashlib
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

action, chemin = sys.argv[1], sys.argv[2]
b64 = lambda b: base64.b64encode(b).decode()
if action == "fermer":
    data = {"ouvert": False}
elif action == "ouvrir":
    cle = base64.b64decode(os.environ["APERCU_CLE"])
    mdp = os.environ.get("APERCU_MOT_DE_PASSE", "")
    if len(mdp) < 6:
        sys.exit("Le mot de passe (secret APERCU_MOT_DE_PASSE) manque ou fait moins de 6 caractères.")
    sel, iv, it = os.urandom(16), os.urandom(12), 310000
    k = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=sel, iterations=it).derive(mdp.encode())
    data = {"ouvert": True, "sel": b64(sel), "it": it, "iv": b64(iv), "w": b64(AESGCM(k).encrypt(iv, cle, None)), "v": hashlib.sha256(sel).hexdigest()[:12]}
else:
    sys.exit("ouvrir ou fermer")
open(chemin, "w").write(json.dumps(data))
print("Aperçu", "ouvert" if data["ouvert"] else "fermé")
