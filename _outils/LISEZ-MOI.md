# Aperçu privé du site complet

Le site complet de Stelbe est servi, chiffré, à stelbe.com/apercu-nf7wo2/. Les pages ne se lisent qu'avec le mot de passe.
La vitrine (index, mentions légales, confidentialité) n'est pas touchée. Aucun lien n'y mène, et chaque page porte `noindex`.

## Ouvrir, fermer, changer le mot de passe (Cheikh, depuis GitHub)

- Une seule fois : dans Settings › Secrets and variables › Actions, deux secrets :
  `APERCU_CLE` (la clé du site, donnée par Claude) et `APERCU_MOT_DE_PASSE` (le mot de passe à donner aux visiteurs).
- Ouvrir ou fermer : Actions › « Aperçu privé - ouvrir ou fermer » › Run workflow › choisir ouvrir ou fermer.
- Changer le mot de passe : modifier le secret `APERCU_MOT_DE_PASSE`, puis lancer « ouvrir ».
  L'ancien mot de passe ne marche plus, même pour ceux qui l'avaient déjà tapé.
- Le changement se voit en ligne en une à deux minutes.

## Mettre à jour le site (Claude)

1. Récupérer les fichiers du site complet (artefact privé « Stelbe ») dans `site/`.
2. `APERCU_CLE='…' python3 _outils/chiffrer_apercu.py site apercu-nf7wo2` (garde acces.json tel quel).
3. Commiter et pousser sur `main`.

## Retirer la page

Supprimer le dossier `apercu-nf7wo2/` et pousser sur `main`.
