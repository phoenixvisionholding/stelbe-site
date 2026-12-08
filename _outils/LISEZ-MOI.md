# Aperçu privé du site complet

Le site complet de Stelbe est servi, chiffré, à stelbe.com/apercu-nf7wo2/. Les pages ne se lisent qu'avec le mot de passe.
La vitrine (index, mentions légales, confidentialité) n'est pas touchée. Aucun lien n'y mène, et chaque page porte `noindex`.

## Ouvrir ou fermer (Cheikh, depuis GitHub, aucun réglage)

Actions › « Aperçu privé - ouvrir ou fermer » › Run workflow › choisir ouvrir ou fermer. En ligne en une à deux minutes.

## Changer le mot de passe (Claude)

`APERCU_CLE='…' APERCU_MOT_DE_PASSE='…' python3 _outils/acces.py mot-de-passe apercu-nf7wo2/acces.json`, puis pousser sur `main`.
L'ancien mot de passe ne marche plus pour personne. La clé du site (APERCU_CLE) est gardée par Cheikh, jamais dans le dépôt.

## Mettre à jour le site (Claude)

1. Récupérer les fichiers du site complet (artefact privé « Stelbe ») dans `site/`.
2. `APERCU_CLE='…' python3 _outils/chiffrer_apercu.py site apercu-nf7wo2` (garde acces.json tel quel).
3. Commiter et pousser sur `main`.

## Retirer la page

Supprimer le dossier `apercu-nf7wo2/` et pousser sur `main`.
