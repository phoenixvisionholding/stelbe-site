# Aperçu privé du site complet

Le site complet de Stelbe est servi, chiffré, dans le dossier `apercu-nf7wo2/` (stelbe.com/apercu-nf7wo2/).
Les pages HTML ne se lisent qu'avec le mot de passe ; la vitrine (index, mentions légales, confidentialité) n'est pas touchée.
Aucun lien n'y mène depuis la vitrine, et chaque page porte `noindex`.

## Mettre à jour ou changer le mot de passe

1. Récupérer les fichiers du site complet (artefact privé « Stelbe ») dans un dossier, par ex. `site/`.
2. `APERCU_MOT_DE_PASSE='…' python3 _outils/chiffrer_apercu.py site apercu-nf7wo2`
3. Commiter et pousser sur `main` (GitHub Pages met en ligne en une minute).

Changer le mot de passe = refaire l'étape 2 avec le nouveau. L'ancien ne marche plus, même pour ceux qui l'avaient déjà tapé.
Le mot de passe n'est jamais écrit dans le dépôt.

## Retirer la page

Supprimer le dossier `apercu-nf7wo2/` et pousser sur `main`.
