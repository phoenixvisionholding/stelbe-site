/* ============================================================
   Les pages « comment ça marche ».
   Deux choses seulement : dessiner l'onde d'un vocal, et rejouer
   un échange à la demande. Aucune dépendance : si ce fichier ne
   charge pas, les conversations restent lisibles en entier.
   ============================================================ */

(function () {
  'use strict';

  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* L'onde d'un vocal : des barres de hauteurs variées mais stables
     d'un chargement à l'autre (pas de hasard, pour que la page ne
     bouge pas entre deux visites). */
  function ondes() {
    var hauteurs = [8, 14, 20, 12, 24, 16, 10, 22, 18, 9, 15, 26];
    document.querySelectorAll('[data-onde]').forEach(function (onde) {
      var n = parseInt(onde.getAttribute('data-onde'), 10) || 20;
      for (var i = 0; i < n; i++) {
        var barre = document.createElement('i');
        barre.style.height = hauteurs[(i * 5) % hauteurs.length] + 'px';
        onde.appendChild(barre);
      }
    });
  }

  /* Rejouer un échange. Le fil est complet au repos : on le masque,
     on le fait revenir message par message, puis on le rend tel qu'il
     était. Un second appui pendant le rejeu le relance proprement. */
  function rejeux() {
    document.querySelectorAll('[data-rejouer]').forEach(function (bouton) {
      var fil = document.getElementById(bouton.getAttribute('data-rejouer'));
      if (!fil) return;
      var minuteries = [];

      bouton.addEventListener('click', function () {
        if (reduit) return;

        minuteries.forEach(clearTimeout);
        minuteries = [];

        var bulles = fil.querySelectorAll('.msg');
        fil.classList.add('rejoue');
        bulles.forEach(function (b) { b.classList.remove('vue'); });

        bulles.forEach(function (msg, i) {
          minuteries.push(setTimeout(function () {
            msg.classList.add('vue');
            if (i === bulles.length - 1) {
              minuteries.push(setTimeout(function () {
                fil.classList.remove('rejoue');
                bulles.forEach(function (b) { b.classList.remove('vue'); });
              }, 600));
            }
          }, 300 + i * 800));
        });
      });
    });
  }

  function demarrer() {
    try { ondes(); } catch (e) { /* l'onde est décorative */ }
    try { rejeux(); } catch (e) { /* le fil reste lisible sans rejeu */ }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', demarrer);
  } else {
    demarrer();
  }
})();
