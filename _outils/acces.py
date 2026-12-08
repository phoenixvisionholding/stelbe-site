#!/usr/bin/env python3
"""Aperçu privé : ouvrir, fermer, ou changer le mot de passe.

  python3 acces.py ouvrir CHEMIN/acces.json   (le bouton GitHub de Cheikh, aucun secret)
  python3 acces.py fermer CHEMIN/acces.json   (le bouton GitHub de Cheikh, aucun secret)
  APERCU_CLE=... APERCU_MOT_DE_PASSE=... python3 acces.py mot-de-passe CHEMIN/acces.json   (Claude)

Fermer : plus personne n'entre, même ceux qui avaient déjà tapé le mot de passe.
Changer le mot de passe : l'ancien ne marche plus pour personne. L'état ouvert ou fermé est gardé.
"""
import base64, os, sys, json, hashlib

action, chemin = sys.argv[1], sys.argv[2]
data = json.load(open(chemin)) if os.path.exists(chemin) else {"ouvert": False}
if action in ("ouvrir", "fermer"):
    if action == "ouvrir" and "w" not in data:
        sys.exit("Aucun mot de passe n'est encore réglé : demander à Claude.")
    data["ouvert"] = action == "ouvrir"
elif action == "mot-de-passe":
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
    from cryptography.hazmat.primitives import hashes
    b64 = lambda b: base64.b64encode(b).decode()
    cle = base64.b64decode(os.environ["APERCU_CLE"])
    mdp = os.environ["APERCU_MOT_DE_PASSE"]
    sel, iv, it = os.urandom(16), os.urandom(12), 310000
    k = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=sel, iterations=it).derive(mdp.encode())
    data.update({"sel": b64(sel), "it": it, "iv": b64(iv), "w": b64(AESGCM(k).encrypt(iv, cle, None)), "v": hashlib.sha256(sel).hexdigest()[:12]})
else:
    sys.exit("ouvrir, fermer ou mot-de-passe")
open(chemin, "w").write(json.dumps(data))
print("Aperçu", "ouvert" if data["ouvert"] else "fermé")
