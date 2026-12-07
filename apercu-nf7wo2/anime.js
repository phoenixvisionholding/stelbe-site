/* Stelbe — animations de la page.
   Une timeline nommée par section, enregistrée dans Stelbe.timelines.
   Transform et opacity uniquement. Les sections se jouent une seule fois,
   à l'entrée dans l'écran. Le bandeau boucle, et se met en pause hors champ.

   Réglage du rythme depuis la console :
     Stelbe.timelines.bandeau.timeScale(0.5)
*/

(function () {
  'use strict';

  var DESTINATAIRE = 'contact@stelbe.com';

  /* Depuis le 25 novembre, les liens « Ouvrir un projet » sont ecrits dans les
     pages (offre=pilote, ou offre=un_chantier sous l'offre a 49 euros) : ils
     marchent sans script. Remplir LIEN_PROJET seulement pour les remplacer tous
     d'un coup (les boutons des deux offres ne sont pas concernes). */
  var LIEN_PROJET = '';
  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var timelines = {};
  window.Stelbe = { timelines: timelines };

  /* =============================================================
     Formulaire de demande d'accès
     Pas de serveur : on ouvre la messagerie du visiteur avec sa
     réponse pré-remplie. Changer DESTINATAIRE le jour où un vrai
     formulaire est branché.
     ============================================================= */

  function valide(valeur) {
    var v = valeur.trim();
    if (v.length < 5) return false;
    var email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    var tel = /^[+0-9][0-9\s.\-()]{7,}$/.test(v);
    return email || tel;
  }

  function formulaires() {
    var forms = document.querySelectorAll('[data-acces]');
    Array.prototype.forEach.call(forms, function (form) {
      var champ = form.querySelector('.formAcces-champ');
      var note = form.querySelector('[data-acces-note]');
      if (!champ || !note) return;
      var texteInitial = note.textContent;

      champ.addEventListener('input', function () {
        champ.removeAttribute('aria-invalid');
        note.removeAttribute('data-etat');
        note.removeAttribute('role');
        note.textContent = texteInitial;
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = champ.value.trim();

        if (!valide(v)) {
          champ.setAttribute('aria-invalid', 'true');
          note.setAttribute('data-etat', 'erreur');
          note.setAttribute('role', 'alert');
          note.textContent = 'Il manque une adresse e-mail ou un numéro de téléphone.';
          champ.focus();
          return;
        }

        var sujet = 'Demande d\'accès à Stelbe';
        var corps = 'Bonjour,\n\nJe souhaite essayer Stelbe sur un chantier.\n\n'
                  + 'Me joindre : ' + v + '\n';
        var lien = 'mailto:' + DESTINATAIRE
                 + '?subject=' + encodeURIComponent(sujet)
                 + '&body=' + encodeURIComponent(corps);

        note.setAttribute('data-etat', 'ok');
        note.setAttribute('role', 'status');
        note.textContent = 'Votre messagerie s\'ouvre avec le message prêt. '
                         + 'Si rien ne s\'ouvre, écrivez à ' + DESTINATAIRE + '.';
        window.location.href = lien;
      });
    });
  }

  /* =============================================================
     Le film
     Sans script, la vidéo garde ses commandes natives. Avec, on pose
     notre bouton sur l'affiche ; le lien du haut de page fait défiler
     jusqu'au film et le lance (le clic autorise le son).
     ============================================================= */

  function film() {
    var video = document.querySelector('[data-film-video]');
    var bouton = document.querySelector('[data-film-lecture]');
    if (!video || !bouton) return;
    video.controls = false;
    bouton.hidden = false;

    function lancer() {
      bouton.hidden = true;
      video.controls = true;
      var essai = video.play();
      if (essai && essai.catch) { essai.catch(function () { /* les commandes restent là */ }); }
    }
    bouton.addEventListener('click', lancer);
    video.addEventListener('play', function () { bouton.hidden = true; video.controls = true; });

    Array.prototype.forEach.call(document.querySelectorAll('[data-film-lancer]'), function (lien) {
      lien.addEventListener('click', function (e) {
        e.preventDefault();
        var cadre = video.parentNode;
        cadre.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' });
        lancer();
      });
    });
  }

  /* =============================================================
     Bandeau d'accueil
     ============================================================= */

  function bandeau() {
    var boite = document.getElementById('bandeauVisuel');
    if (!boite) return;

    var groupe = boite.querySelector('.mosaiqueGroupe');
    var etoile = boite.querySelector('.etoileGrande');
    var satellite = boite.querySelector('.etoilePetite');
    var compteRendu = boite.querySelector('.carteCr');
    if (!groupe || !compteRendu) return;

    var mm = gsap.matchMedia();

    /* ---- Grand écran : tout converge vers l'étoile ---- */
    mm.add('(min-width: 701px)', function () {
      var pieces = gsap.utils.toArray('#bandeauVisuel .piece');
      var satellitePiece = pieces[pieces.length - 1];
      var entrantes = pieces.slice(0, -1);
      var liseres = entrantes.map(function (el) { return el.querySelector('.lisere'); })
                             .filter(Boolean);

      gsap.set(groupe, { transformOrigin: '50% 50%' });

      var tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, paused: true });

      tl.to(pieces, {
        opacity: 1, duration: 0.45, ease: 'power2.out',
        stagger: { each: 0.13, from: 'random' }
      });
      tl.to({}, { duration: 1.4 });
      tl.to(liseres, { opacity: 1, duration: 0.3, stagger: 0.02 }, 'depart');
      tl.to(groupe, { scale: 0.04, duration: 1.5, ease: 'power2.in' }, 'depart+=0.2');
      tl.to(entrantes, { opacity: 0, duration: 0.5 }, 'depart+=1.1');
      tl.to(etoile, { opacity: 1, duration: 0.8, ease: 'power2.out' }, 'depart+=0.9');
      tl.to(satellitePiece, { opacity: 0, duration: 0.4 }, 'depart+=1.1');
      if (satellite) {
        tl.fromTo(satellite, { opacity: 0, scale: 0.4 },
          { opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(2)' }, 'depart+=1.3');
      }
      tl.fromTo(compteRendu, { opacity: 0, scale: 0.7 },
        { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.4)' }, 'depart+=1.7');
      tl.to({}, { duration: 2.6 });
      tl.to([etoile, satellite, compteRendu].filter(Boolean),
        { opacity: 0, duration: 0.5, ease: 'power1.in' });
      tl.set(etoile, { opacity: 0.06 });
      tl.set(groupe, { scale: 1 });
      tl.set(pieces, { opacity: 0 });
      tl.set(liseres, { opacity: 0 });

      timelines.bandeau = tl;
      var nettoyer = brancherBoucle(tl, boite);
      return function () { nettoyer(); tl.kill(); gsap.set(groupe, { clearProps: 'all' }); };
    });

    /* ---- Téléphone : cinq pièces à taille réelle, trajectoire simple ---- */
    mm.add('(max-width: 700px)', function () {
      var pieces = gsap.utils.toArray('#bandeauVisuel .piece--mobile');
      if (!pieces.length) return;

      var tl = gsap.timeline({ repeat: -1, repeatDelay: 0.8, paused: true });

      /* Les fiches montent au lieu de glisser de côté : une carte pleine
         largeur qui se décale en x déborde l'écran pendant la boucle. */
      tl.fromTo(pieces,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', stagger: 0.22 });
      tl.to({}, { duration: 1.6 });
      tl.to(pieces, { opacity: 0.18, duration: 0.4, stagger: 0.04 }, 'sortie');
      tl.fromTo(compteRendu, { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, 'sortie+=0.25');
      tl.to({}, { duration: 2.4 });
      tl.to(compteRendu, { opacity: 0, duration: 0.4 });
      tl.set(pieces, { opacity: 0 });

      timelines.bandeauMobile = tl;
      var nettoyer = brancherBoucle(tl, boite);
      return function () { nettoyer(); tl.kill(); };
    });
  }

  /* Les boucles en cours. L'écouteur de visibilité est posé une seule fois,
     au démarrage : gsap.matchMedia bascule les timelines, pas les écouteurs. */
  var boucles = [];

  function brancherBoucle(tl, cible) {
    var entree = { tl: tl, cible: cible };
    boucles.push(entree);

    var st = ScrollTrigger.create({
      trigger: cible,
      start: 'top bottom',
      end: 'bottom top',
      onEnter: function () { tl.play(); },
      onEnterBack: function () { tl.play(); },
      onLeave: function () { tl.pause(); },
      onLeaveBack: function () { tl.pause(); },
      onRefresh: function (self) { if (self.isActive) { tl.play(); } }
    });
    if (ScrollTrigger.isInViewport(cible)) { tl.play(); }

    /* rendu à matchMedia pour le nettoyage */
    return function () {
      st.kill();
      var i = boucles.indexOf(entree);
      if (i > -1) { boucles.splice(i, 1); }
    };
  }

  function ecouterVisibilite() {
    document.addEventListener('visibilitychange', function () {
      boucles.forEach(function (b) {
        if (document.hidden) { b.tl.pause(); }
        else if (ScrollTrigger.isInViewport(b.cible)) { b.tl.play(); }
      });
    });
  }

  /* Une section : sa timeline se joue une fois, à l'entrée dans l'écran */
  function surSection(nom, construire) {
    var section = document.querySelector('[data-section="' + nom + '"]');
    if (!section) return;
    var tl = gsap.timeline({ paused: true });
    construire(tl, section);
    timelines[nom] = tl;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 75%',
      once: true,
      onEnter: function () { tl.play(); },
      /* ScrollTrigger n'appelle pas onEnter pour une section deja a l'ecran
         au premier calcul : rechargement au milieu de la page, arrivee sur
         une ancre. Sans ceci, la section reste figee sur son etat de depart. */
      onRefresh: function (self) { if (self.isActive) { tl.play(); } }
    });
  }

  /* Une section dont le mouvement change de nature selon la largeur.
     On ne lit pas la largeur une fois a la construction : gsap.matchMedia
     construit, detruit et reconstruit la timeline a chaque bascule. */
  function surSectionAdaptee(nom, bureau, mobile) {
    var section = document.querySelector('[data-section="' + nom + '"]');
    if (!section) return;
    var mm = gsap.matchMedia();

    function brancher(cle, construire) {
      return function () {
        var tl = gsap.timeline({ paused: true });
        var cibles = construire(tl, section) || [];
        timelines[cle] = tl;
        var st = ScrollTrigger.create({
          trigger: section,
          start: 'top 75%',
          once: true,
          onEnter: function () { tl.play(); },
          onRefresh: function (self) { if (self.isActive) { tl.play(); } }
        });
        return function () {
          st.kill();
          tl.kill();
          if (cibles.length) { gsap.set(cibles, { clearProps: 'all' }); }
          delete timelines[cle];
        };
      };
    }

    mm.add('(min-width: 701px)', brancher(nom, bureau));
    mm.add('(max-width: 700px)', brancher(nom + 'Mobile', mobile));
  }

  /* =============================================================
     Section « Le planning »
     Une barre se décale et entraîne les suivantes.
     ============================================================= */

  function planning() {
    surSection('planning', function (tl, section) {
      var barres = gsap.utils.toArray(section.querySelectorAll('[data-barre]'));
      var annulee = section.querySelector('[data-barre-annulee]');
      var remplace = section.querySelector('[data-barre-remplace]');
      var suivantes = gsap.utils.toArray(section.querySelectorAll('[data-barre-suit]'));
      var fin = section.querySelector('[data-planning-fin]');

      gsap.set(barres.concat(remplace ? [remplace] : []), { transformOrigin: 'left center' });
      if (remplace) { gsap.set(remplace, { opacity: 0, scaleX: 0 }); }

      /* 1. Les barres se tracent, décalage de 70 ms */
      tl.from(barres, {
        scaleX: 0, opacity: 0, duration: 0.45, ease: 'power3.out', stagger: 0.07
      });

      /* 2. Le mercredi s'annule */
      if (annulee) {
        tl.to(annulee, { opacity: 0.45, duration: 0.3, ease: 'power1.inOut' }, '+=0.5');
      }

      /* 3. Le jeudi prend sa place */
      if (remplace) {
        tl.to(remplace, {
          opacity: 1, scaleX: 1, duration: 0.45, ease: 'power3.out'
        }, '-=0.1');
      }

      /* 4. L'effet domino : les suivantes glissent vraiment,
         de leur propre dixième, 120 ms l'une après l'autre. */
      tl.to(suivantes, {
        x: '10%', duration: 0.55, ease: 'power2.inOut', stagger: 0.12
      }, 'domino');

      /* 5. Et la date de fin défile */
      if (fin) {
        /* Le HTML porte la date juste (après le décalage) : sans mouvement,
           c'est elle qui reste. On ne pose la date d'avant qu'ici. */
        var compteur = { jour: 29 };
        fin.textContent = '29 octobre';
        tl.to(compteur, {
          jour: 30,
          duration: 0.9,
          ease: 'power1.inOut',
          onUpdate: function () {
            fin.textContent = Math.round(compteur.jour) + ' octobre';
          }
        }, 'domino+=0.15');
      }
    });
  }

  /* =============================================================
     Section « Les réserves »
     Les lignes entrent, les cases se cochent une par une.
     La dernière reste ouverte : il reste toujours quelque chose à lever.
     ============================================================= */

  function reserves() {
    surSection('reserves', function (tl, section) {
      var lignes = gsap.utils.toArray(section.querySelectorAll('[data-reserve], [data-reserve-ouverte]'));
      var cases = gsap.utils.toArray(section.querySelectorAll('[data-reserve-case] .reserve-trait'));
      var textes = gsap.utils.toArray(section.querySelectorAll('[data-reserve-texte]'));
      var compte = section.querySelector('[data-reserves-compte]');

      /* 1. Les lignes se posent, décalage de 60 ms */
      tl.from(lignes, {
        opacity: 0, y: 16, duration: 0.5, ease: 'power3.out', stagger: 0.06
      });

      /* 2 et 3. Chaque case se coche, puis sa ligne se barre, 180 ms d'écart.
         stroke-dashoffset est la seule exception tolérée à la règle 3 :
         elle n'affecte que le tracé, pas la mise en page. */
      tl.addLabel('coches', '+=0.25');
      cases.forEach(function (coche, i) {
        var debut = 'coches+=' + (i * 0.18).toFixed(2);
        tl.to(coche, {
          strokeDashoffset: 0, duration: 0.35, ease: 'power2.out'
        }, debut);

        var texte = textes[i];
        if (!texte) return;
        tl.to(texte, {
          opacity: 0.75,
          duration: 0.25,
          ease: 'power1.out',
          onStart: function () { texte.setAttribute('data-levee', ''); }
        }, 'coches+=' + (i * 0.18 + 0.12).toFixed(2));
      });

      /* 4. Le compteur se met à jour */
      if (compte) {
        tl.call(function () { compte.textContent = '1'; });
      }
    });
  }


  /* =============================================================
     Section « Le journal du vendredi »
     Les pièces s'empilent, la pile se resserre et glisse en s'effaçant,
     le document paraît à sa place. Même geste que le bandeau, en plus court.
     ============================================================= */

  function journal() {
    /* Les pieces s'empilent toujours de la meme facon ; seule la sortie
       de la pile change. Deux constructeurs, un par largeur. */
    function pieces(tl, section) {
      var lot = gsap.utils.toArray(section.querySelectorAll('[data-journal-element]'));
      if (!lot.length) return null;
      tl.from(lot, {
        opacity: 0, y: 20, scale: 0.96,
        duration: 0.5, ease: 'power3.out', stagger: 0.07
      });
      return lot;
    }

    surSectionAdaptee('journal',
      /* Bureau : la pile se resserre et part sur le cote,
         le document prend sa place en zoomant. */
      function (tl, section) {
        var pile = section.querySelector('[data-journal-pile]');
        var doc = section.querySelector('[data-journal-doc]');
        var lot = pieces(tl, section);
        if (!pile || !doc || !lot) return null;

        tl.to(pile, {
          scale: 0.92, x: 56, opacity: 0,
          duration: 0.7, ease: 'power2.in'
        }, '+=0.45');

        tl.fromTo(doc,
          { opacity: 0, y: 0, scale: 0.94 },
          { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.4)' },
          '-=0.3');

        return lot.concat([pile, doc]);
      },
      /* Telephone : une colonne qui glisse de cote n'a pas de sens.
         La pile s'efface sur place, le document monte. */
      function (tl, section) {
        var pile = section.querySelector('[data-journal-pile]');
        var doc = section.querySelector('[data-journal-doc]');
        var lot = pieces(tl, section);
        if (!pile || !doc || !lot) return null;

        tl.to(pile, { opacity: 0, duration: 0.4, ease: 'power2.in' }, '+=0.45');

        tl.fromTo(doc,
          { opacity: 0, y: 16, scale: 1 },
          { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.4)' },
          '-=0.3');

        return lot.concat([pile, doc]);
      });
  }

  /* =============================================================
     Section « L'argent »
     Les trois montants partent ensemble de zéro et arrivent en
     décalage de 120 ms, du plus petit au plus grand.
     ============================================================= */

  /* 9240 -> « 9 240,00 », espaces insécables, deux décimales */
  function montantFr(valeur) {
    var centimes = Math.round(valeur * 100);
    var entier = Math.floor(centimes / 100);
    var reste = centimes - entier * 100;
    var mille = String(entier).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    return mille + ',' + (reste < 10 ? '0' + reste : String(reste));
  }

  function argent() {
    surSection('argent', function (tl, section) {
      var champs = gsap.utils.toArray(section.querySelectorAll('[data-argent-montant]'));
      if (!champs.length) return;

      /* Du plus petit au plus grand : c'est l'ordre d'arrivée. */
      var montants = champs.map(function (el) {
        return {
          el: el,
          cible: parseFloat(el.getAttribute('data-valeur')) || 0,
          suffixe: '\u00a0\u20ac'
        };
      }).sort(function (a, b) { return a.cible - b.cible; });

      /* Le HTML porte la vraie valeur : sans script, sans GSAP ou en
         mouvement réduit, le montant juste reste affiché. On ne le met
         à zéro qu'ici, au montage, alors que la section est hors écran. */
      montants.forEach(function (m) {
        m.el.textContent = montantFr(0) + m.suffixe;
      });

      var carte = section.querySelector('[data-argent-carte]');
      if (carte) {
        tl.from(carte, { opacity: 0, y: 18, duration: 0.5, ease: 'power3.out' });
      }
      tl.addLabel('compte', carte ? '-=0.2' : 0);

      /* Même départ pour les trois, durées échelonnées de 120 ms :
         ils arrivent l'un après l'autre sans être partis l'un après l'autre. */
      var derniere = 0.9;
      montants.forEach(function (m, i) {
        var duree = 0.9 + i * 0.12;
        derniere = duree;
        var etat = { v: 0 };
        tl.to(etat, {
          v: m.cible,
          duration: duree,
          ease: 'power1.inOut',
          onUpdate: function () {
            m.el.textContent = montantFr(etat.v) + m.suffixe;
          },
          onComplete: function () {
            m.el.textContent = montantFr(m.cible) + m.suffixe;
          }
        }, 'compte');
      });

      /* Les montants posés, l'anomalie se signale. */
      var pastille = section.querySelector('[data-argent-pastille]');
      if (pastille) {
        tl.from(pastille, {
          scale: 0,
          duration: 0.4,
          ease: 'back.out(2.4)'
        }, 'compte+=' + (derniere + 0.1).toFixed(2));
      }
    });
  }

  /* =============================================================
     Les entrées de section
     Une seule fonction pour toutes : c'est ce qui donne à la page
     une signature plutôt que quinze rythmes différents.
     ============================================================= */

  function entree(nom, selecteur, o) {
    o = o || {};
    surSection(nom, function (tl, section) {
      var cibles = gsap.utils.toArray(section.querySelectorAll(selecteur));
      if (!cibles.length) return;
      tl.fromTo(cibles,
        { opacity: 0, y: o.y === undefined ? 20 : o.y, scale: o.echelle || 0.98 },
        { opacity: 1, y: 0, scale: 1,
          duration: o.duree || 0.6,
          ease: 'power3.out',
          stagger: { each: o.decalage || 0.075, from: o.depuis || 'start' } });
      if (o.ensuite) { o.ensuite(tl, section); }
    });
  }

  /* =============================================================
     Section « Le principe »
     Le numéro arrive seul, le texte 150 ms après : c'est cette
     dissociation qui fait lire « un, deux, trois ».
     ============================================================= */

  function principe() {
    surSection('principe', function (tl, section) {
      var etapes = gsap.utils.toArray(section.querySelectorAll('.etape'));
      if (!etapes.length) return;
      etapes.forEach(function (etape, i) {
        var depart = i * 0.09;
        var numero = etape.querySelector('.etape-numero');
        var corps = etape.querySelectorAll('.etape-corps > *');
        if (numero) {
          tl.fromTo(numero,
            { opacity: 0, y: 14, scale: 0.9 },
            { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.4)' }, depart);
        }
        if (corps.length) {
          tl.fromTo(corps,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05 },
            depart + 0.15);
        }
      });
    });
  }

  /* =============================================================
     Section « À chaque message »
     Entrée standard, puis une bulle toutes les 6 s, trois en rotation.
     ============================================================= */

  function messages() {
    var section = document.querySelector('[data-section="messages"]');
    if (!section) return;
    var bulles = gsap.utils.toArray(section.querySelectorAll('[data-bulle]'));

    var boucle = null;
    if (bulles.length >= 2) {
      /* La CSS laisse la première lisible sans script ; la boucle reprend
         la main au montage, hors écran, donc sans clignotement. */
      gsap.set(bulles, { opacity: 0 });

      boucle = gsap.timeline({ repeat: -1, paused: true });
      /* Repères posés en absolu : une bulle toutes les 6 s, pas « 6 s après
         que la précédente a fini de partir ». */
      bulles.forEach(function (bulle, i) {
        var t = i * 6;
        boucle.fromTo(bulle,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, t);
        boucle.to(bulle, { opacity: 0, y: -24, duration: 0.45, ease: 'power2.in' }, t + 5.55);
      });
      timelines.messagesBoucle = boucle;
    }

    entree('messages', '.duo-texte > *, .pointSoir', {
      decalage: 0.08,
      /* La boucle ne part qu'une fois la carte posée : sinon la bulle
         apparaît pendant que son support arrive encore. */
      ensuite: boucle ? function (tl) { tl.call(lancer); } : null
    });

    var lance = false;
    function lancer() {
      if (lance) return;
      lance = true;
      brancherBoucle(boucle, section);
    }
  }

  /* =============================================================
     Section « Quand quelque chose change »
     Le point vermillon arrive 400 ms après le reste, une seule pulsation.
     ============================================================= */

  function blocage() {
    entree('blocage', '.duo-texte > *, .alerte', {
      decalage: 0.08,
      ensuite: function (tl, section) {
        var point = section.querySelector('[data-blocage-point]');
        if (!point) return;
        tl.fromTo(point,
          { opacity: 0, scale: 0 },
          { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2)' }, '+=0.4');
        /* Une seule pulsation. Un point qui clignote est une alarme. */
        tl.to(point, { scale: 1.12, duration: 0.22, ease: 'power1.inOut' });
        tl.to(point, { scale: 1, duration: 0.22, ease: 'power1.inOut' });
      }
    });
  }

  /* =============================================================
     Outils des scènes reprises du film
     ============================================================= */

  function borne(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function douce(v) { v = borne(v); return v * v * (3 - 2 * v); }
  function hasard(i, k) {
    var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return v - Math.floor(v);
  }
  function liste(racine, selecteur) {
    return Array.prototype.slice.call(racine.querySelectorAll(selecteur));
  }

  /* =============================================================
     Section « Le compte rendu, en vrai »
     Les trois pages se posent l'une après l'autre. Puis, quand la page
     des comptes est vraiment à l'écran, le surlignage passe de ce qui
     est signé à ce qui est payé, puis à ce qui reste. Le rouge bat une
     fois : c'est la seule chose qui demande l'attention.
     ============================================================= */

  function recap() {
    surSection('recap', function (tl, section) {
      var pages = liste(section, '[data-cr-page]');
      var pied = liste(section, '.crPied > *');
      if (pages.length) {
        tl.fromTo(pages,
          { opacity: 0, y: 36, rotation: function (i) { return [-1.2, 0.6, 1.2][i % 3]; } },
          { opacity: 1, y: 0, rotation: 0, duration: 0.8, ease: 'power3.out', stagger: 0.14 });
      }
      if (pied.length) {
        tl.fromTo(pied,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.06 }, '-=0.35');
      }
    });
    surligneur();
  }

  function colonnesComptes() {
    var boite = document.querySelector('[data-cr-comptes-boite]');
    if (!boite) return null;
    var table = boite.querySelector('table');
    var bande = boite.querySelector('[data-cr-surligne]');
    if (!table || !bande) return null;
    return {
      bande: bande,
      etiquette: boite.querySelector('[data-cr-etiquette]'),
      /* La cellule a la table pour parent de décalage, la table a la boîte */
      geo: function (cle) {
        var th = boite.querySelector('[data-cr-col="' + cle + '"]');
        if (!th) return null;
        return { x: table.offsetLeft + th.offsetLeft - 3, w: th.offsetWidth + 6 };
      }
    };
  }

  function surlignageFinal() {
    var c = colonnesComptes();
    if (!c) return;
    var r = c.geo('reste');
    if (!r) return;
    c.bande.style.opacity = 1;
    c.bande.style.transform = 'translateX(' + r.x + 'px)';
    c.bande.style.width = r.w + 'px';
    if (c.etiquette) c.etiquette.textContent = 'Ce qui reste';
  }

  function surligneur() {
    var c = colonnesComptes();
    var page = document.querySelector('[data-cr-comptes]');
    if (!c || !page) return;
    var fini = false;

    function jouer() {
      var a = c.geo('signe'), b = c.geo('paye'), r = c.geo('reste');
      if (!a || !b || !r) return;
      var dire = function (texte) { return function () { if (c.etiquette) c.etiquette.textContent = texte; }; };
      var rouges = liste(document, '#exemple .crVous, #exemple .crRouge, #exemple .crPuce--rouge');
      var note = document.querySelector('#exemple .crNote');

      var tl = gsap.timeline({ delay: 0.4, onComplete: function () { fini = true; } });
      tl.set(c.bande, { x: a.x, width: a.w });
      tl.call(dire('Ce qui est signé'));
      tl.to(c.bande, { opacity: 1, duration: 0.35, ease: 'power1.out' });
      tl.to(c.bande, { x: b.x, width: b.w, duration: 0.55, ease: 'power2.inOut' }, '+=0.9');
      tl.call(dire('Ce qui est payé'), null, '<0.2');
      tl.to(c.bande, { x: r.x, width: r.w, duration: 0.55, ease: 'power2.inOut' }, '+=0.9');
      tl.call(dire('Ce qui reste'), null, '<0.2');
      if (rouges.length) {
        tl.to(rouges, { scale: 1.1, duration: 0.16, ease: 'power1.inOut', yoyo: true, repeat: 1, stagger: 0.07 }, '+=0.35');
      }
      if (note) {
        tl.fromTo(note, { opacity: 0.35 }, { opacity: 1, duration: 0.5, ease: 'power1.out', immediateRender: false }, '<');
      }
      timelines.surligne = tl;
    }

    /* La page des comptes peut être hors champ sur le côté, dans le
       carrousel du téléphone : on attend qu'elle soit vraiment visible. */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (e) {
          if (e.isIntersecting && e.intersectionRatio >= 0.5) { io.disconnect(); jouer(); }
        });
      }, { threshold: [0, 0.5, 0.75] });
      io.observe(page);
    } else {
      jouer();
    }

    window.addEventListener('resize', function () {
      if (!fini) return;
      var r = c.geo('reste');
      if (r) gsap.set(c.bande, { x: r.x, width: r.w });
    });
  }

  /* =============================================================
     La constellation du principe
     Le geste du film : l'étoile au centre, une branche par métier.
     Les messages entrent en turquoise, de partout ; deux comptes rendus
     sortent en vermillon, vers ceux qui décident. Personne n'est relié
     à personne d'autre que l'étoile : c'est le tête-à-tête.
     Les positions vivent dans la CSS (--x, --y) : le script les lit.
     ============================================================= */

  function placerFils(boite) {
    var noeuds = liste(boite, '[data-noeud]');
    var fils = liste(boite, '[data-fil]');
    return noeuds.map(function (n, i) {
      var cs = window.getComputedStyle(n);
      var x = parseFloat(cs.getPropertyValue('--x'));
      var y = parseFloat(cs.getPropertyValue('--y'));
      if (fils[i] && !isNaN(x) && !isNaN(y)) {
        fils[i].setAttribute('x2', x);
        fils[i].setAttribute('y2', y);
      }
      return [isNaN(x) ? 50 : x, isNaN(y) ? 50 : y];
    });
  }

  function constellation() {
    var boite = document.querySelector('[data-constellation]');
    if (!boite) return;
    var legende = document.querySelector('.constellation-legende');
    var mm = gsap.matchMedia();

    /* Une seule construction ; matchMedia la refait quand les positions
       changent de jeu, au passage téléphone / grand écran. */
    mm.add({ bureau: '(min-width: 701px)', mobile: '(max-width: 700px)' }, function () {
      var pos = placerFils(boite);
      var pastilles = liste(boite, '[data-noeud] .constellation-pastille');
      var fils = liste(boite, '[data-fil]');
      var etoile = boite.querySelector('[data-constellation-etoile]');

      var ordre = [3, 6, 4, 8, 5, 7, 2, 3, 5, 6, 0];
      function jeton(classe) {
        var j = document.createElement('span');
        j.className = classe;
        boite.appendChild(j);
        return j;
      }
      var entrants = ordre.map(function () { return jeton('constellation-jeton'); });
      var sortants = [0, 1].map(function () { return jeton('constellation-jeton constellation-jeton--rouge'); });

      gsap.set(fils, { svgOrigin: '50 50' });

      var tl = gsap.timeline({ paused: true });
      if (etoile) {
        tl.fromTo(etoile,
          { opacity: 0, scale: 0.4, rotation: -25, transformOrigin: '50% 50%' },
          { opacity: 1, scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.6)' });
      }
      tl.fromTo(fils, { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.55, ease: 'power2.out', stagger: 0.05 }, '-=0.3');
      tl.fromTo(pastilles, { opacity: 0, scale: 0.7 },
        { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.8)', stagger: 0.05 }, '-=0.5');
      if (legende) {
        tl.fromTo(legende, { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.2');
      }

      /* La boucle : 6,4 s. left/top en pourcentage, comme les positions
         de la CSS : les jetons restent justes quelle que soit la largeur.
         C'est la seule exception à la règle transform/opacity : huit
         points de huit pixels, hors flux, qui ne déplacent rien. */
      var boucle = gsap.timeline({ repeat: -1, paused: true });
      var pc = function (v) { return v + '%'; };
      ordre.forEach(function (n, i) {
        var t = i * 0.52, p = pos[n] || [50, 50], j = entrants[i];
        boucle.set(j, { left: pc(p[0]), top: pc(p[1]), opacity: 0 }, t);
        boucle.to(j, { left: '50%', top: '50%', duration: 1.05, ease: 'power1.in' }, t);
        boucle.to(j, { opacity: 1, duration: 0.18 }, t);
        boucle.to(j, { opacity: 0, duration: 0.12 }, t + 0.93);
      });
      [[0, 3.0], [1, 5.0]].forEach(function (d, k) {
        var p = pos[d[0]] || [50, 50], j = sortants[k], t = d[1];
        boucle.set(j, { left: '50%', top: '50%', opacity: 0, scale: 0.6 }, t);
        boucle.to(j, { opacity: 1, scale: 1, duration: 0.2 }, t);
        boucle.to(j, { left: pc(p[0]), top: pc(p[1]), duration: 1.0, ease: 'power2.out' }, t);
        boucle.to(j, { opacity: 0, duration: 0.2 }, t + 0.95);
        if (etoile) {
          boucle.to(etoile, { scale: 1.07, duration: 0.16, yoyo: true, repeat: 1, ease: 'power1.inOut' }, t - 0.05);
        }
        if (pastilles[d[0]]) {
          boucle.to(pastilles[d[0]], { scale: 1.08, duration: 0.16, yoyo: true, repeat: 1, ease: 'power1.inOut' }, t + 0.95);
        }
      });
      boucle.to({}, { duration: 0.4 }, 6.0);

      var nettoyerBoucle = null;
      tl.call(function () {
        if (!nettoyerBoucle) { nettoyerBoucle = brancherBoucle(boucle, boite); }
      });
      timelines.constellation = tl;
      timelines.constellationBoucle = boucle;

      var st = ScrollTrigger.create({
        trigger: boite,
        start: 'top 80%',
        once: true,
        onEnter: function () { tl.play(); },
        onRefresh: function (self) { if (self.isActive) { tl.play(); } }
      });

      return function () {
        st.kill();
        tl.kill();
        boucle.kill();
        if (nettoyerBoucle) { nettoyerBoucle(); }
        entrants.concat(sortants).forEach(function (j) { j.parentNode && j.parentNode.removeChild(j); });
        var cibles = fils.concat(pastilles);
        if (etoile) cibles.push(etoile);
        if (legende) cibles.push(legende);
        gsap.set(cibles, { clearProps: 'all' });
        delete timelines.constellation;
        delete timelines.constellationBoucle;
      };
    });
  }

  /* =============================================================
     Section « Où que vous soyez »
     La carte du film : mêmes points, mêmes fils, même projection.
     Le blanc, c'est tout ce qui s'échange sur les chantiers ; le rouge,
     ce qui vous arrive. Sur grand écran le défilement pilote la caméra ;
     sur téléphone la séquence tourne seule tant qu'elle est à l'écran.
     Tout est dessiné dans un canvas, par une seule fonction du temps :
     le défilement et la boucle ne font que choisir le temps.
     ============================================================= */

  var MONDE_T = 11.6;    /* la séquence, en unités du film */
  var MONDE_FIN = 12.5;  /* la boucle du téléphone s'efface avant de reprendre */

  function creerCarte(section) {
    var D = window.STELBE_CARTE;
    var toile = section.querySelector('[data-monde-carte]');
    if (!D || !toile || !toile.getContext) return null;
    var ctx = toile.getContext('2d');
    if (!ctx) return null;
    var VILLES = D.cities, pas = D.step;

    /* Les points, décompressés une fois : x, y, rang, colonne */
    var pts = [];
    D.rows.forEach(function (rang) {
      var r = rang[0], y = -200 + r * pas, dec = (r % 2) ? pas / 2 : 0;
      for (var i = 1; i < rang.length; i += 2) {
        for (var k = rang[i]; k < rang[i] + rang[i + 1]; k++) { pts.push(-300 + dec + k * pas, y, r, k); }
      }
    });

    function ville(nom) { var v = VILLES[nom]; return { x: v[0], y: v[1] }; }
    /* La même courbe que le film : un arc qui monte toujours */
    function arc(a, b, courbe) {
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y;
      var L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L;
      if (ny > 0) { nx = -nx; ny = -ny; }
      return { a: a, c: { x: mx + nx * L * courbe, y: my + ny * L * courbe }, b: b };
    }
    function sur(q, u) {
      var v = 1 - u;
      return { x: v * v * q.a.x + 2 * v * u * q.c.x + u * u * q.b.x,
               y: v * v * q.a.y + 2 * v * u * q.c.y + u * u * q.b.y };
    }

    /* Le rouge part du projet et arrive chez vous : les nouvelles viennent à vous */
    var PAIRES = [
      { vous: ville('Paris'), projet: ville('Dakar'), nv: 'Paris', np: 'Dakar', cv: 1, cp: -1, a: 1.8, b: 3.0 },
      { vous: ville('Genève'), projet: ville('Douala'), nv: 'Genève', np: 'Douala', cv: 1, cp: 1, a: 4.0, b: 5.2 },
      { vous: ville('Bruxelles'), projet: ville('Abidjan'), nv: 'Bruxelles', np: 'Abidjan', cv: 1, cp: -1, a: 6.2, b: 7.4 }
    ];
    PAIRES.forEach(function (p) { p.q = arc(p.projet, p.vous, 0.22); });

    /* Près de chez vous : cinq chantiers autour de Lyon, à droite et en bas,
       pour laisser la place de l'étiquette à gauche. */
    var LYON = ville('Lyon');
    var SITES = [-40, 5, 50, 95, 140].map(function (deg, i) {
      var ang = deg * Math.PI / 180, r = 12 + 5 * hasard(i, 4);
      var s = { x: LYON.x + r * Math.cos(ang), y: LYON.y + r * Math.sin(ang) * 0.85 };
      return { s: s, q: arc(s, LYON, 0.3), d: 8.45 + i * 0.12 };
    });

    var FILS = D.flows.map(function (f, i) {
      return {
        q: { a: { x: f[0], y: f[1] }, c: { x: f[2], y: f[3] }, b: { x: f[4], y: f[5] } },
        periode: 2.6 + 2.4 * hasard(i, 11),
        phase: hasard(i, 12)
      };
    });

    var VUES = {
      monde: { b: [60, 205, 1890, 890], m: 1 },
      p1: { b: [939, 273, 1103, 609], m: 1.55 },
      p2: { b: [1132, 299, 1168, 713], m: 1.55 },
      p3: { b: [1052, 254, 1118, 700], m: 1.55 },
      p4: { b: [LYON.x - 20, LYON.y - 20, LYON.x + 20, LYON.y + 20], m: 1.5 }
    };
    /* [début, fin, de, vers, la caméra recule-t-elle en chemin] */
    var PLANS = [
      [0, 0.8, 'monde', 'monde'], [0.8, 1.8, 'monde', 'p1', false], [1.8, 3.0, 'p1', 'p1'],
      [3.0, 4.0, 'p1', 'p2', true], [4.0, 5.2, 'p2', 'p2'], [5.2, 6.2, 'p2', 'p3', true],
      [6.2, 7.4, 'p3', 'p3'], [7.4, 8.4, 'p3', 'p4', true], [8.4, 9.6, 'p4', 'p4'],
      [9.6, 10.6, 'p4', 'monde', false], [10.6, 99, 'monde', 'monde']
    ];

    var W = 1, H = 1, dpr = 1, petit = false;
    var s = 1, ox = 0, oy = 0;
    function X(x) { return x * s + ox; }
    function Y(y) { return y * s + oy; }

    function taille() {
      var r = toile.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width);
      H = Math.max(1, r.height);
      petit = W < 560;
      toile.width = Math.round(W * dpr);
      toile.height = Math.round(H * dpr);
    }

    function cadrer(v) {
      var b = v.b, w = Math.max(b[2] - b[0], 30) * v.m, h = Math.max(b[3] - b[1], 30) * v.m;
      var e = Math.min(W / w, H / h, petit ? 3.2 : 5.5);
      return { x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2, ls: Math.log(e) };
    }
    function camera(t) {
      var p = PLANS[PLANS.length - 1];
      for (var i = 0; i < PLANS.length; i++) { if (t < PLANS[i][1]) { p = PLANS[i]; break; } }
      var A = VUES[p[2]], B = VUES[p[3]], ca = cadrer(A);
      if (A === B) return { x: ca.x, y: ca.y, s: Math.exp(ca.ls) };
      var cb = cadrer(B), u = douce((t - p[0]) / (p[1] - p[0])), ls;
      if (p[4]) {
        /* On recule pour voir les deux à la fois, puis on replonge :
           une courbe en logarithme de l'échelle, comme dans le film. */
        var commun = cadrer({ b: [Math.min(A.b[0], B.b[0]), Math.min(A.b[1], B.b[1]),
                                  Math.max(A.b[2], B.b[2]), Math.max(A.b[3], B.b[3])], m: 1.2 });
        var ctrl = 2 * commun.ls - (ca.ls + cb.ls) / 2;
        ls = (1 - u) * (1 - u) * ca.ls + 2 * u * (1 - u) * ctrl + u * u * cb.ls;
      } else {
        ls = ca.ls + (cb.ls - ca.ls) * u;
      }
      return { x: ca.x + (cb.x - ca.x) * u, y: ca.y + (cb.y - ca.y) * u, s: Math.exp(ls) };
    }

    var etoile = null;
    try {
      etoile = [new Path2D('M 54.00 12.00 L 59.08 50.75 L 72.75 44.25 L 66.25 57.92 L 105.00 63.00 L 66.25 68.08 L 72.75 81.75 L 59.08 75.25 L 54.00 114.00 L 48.92 75.25 L 35.25 81.75 L 41.75 68.08 L 3.00 63.00 L 41.75 57.92 L 35.25 44.25 L 48.92 50.75 Z'),
                new Path2D('M 54.00 45.66 L 57.68 59.32 L 71.34 63.00 L 57.68 66.68 L 54.00 80.34 L 50.32 66.68 L 36.66 63.00 L 50.32 59.32 Z')];
    } catch (e) { etoile = null; }

    var POLICE = '"Space Grotesk", system-ui, sans-serif';

    function trace(q, prog, alpha, epais) {
      if (prog <= 0 || alpha <= 0) return;
      ctx.beginPath();
      for (var k = 0; k <= 24; k++) {
        var p = sur(q, prog * k / 24);
        if (k) ctx.lineTo(X(p.x), Y(p.y)); else ctx.moveTo(X(p.x), Y(p.y));
      }
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(226, 73, 42, ' + (0.26 * alpha).toFixed(3) + ')';
      ctx.lineWidth = epais * 3.4;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(226, 73, 42, ' + alpha.toFixed(3) + ')';
      ctx.lineWidth = epais;
      ctx.stroke();
    }

    function epingle(x, y, rouge, alpha, h, r) {
      if (alpha <= 0.01) return;
      r = r || 4.5;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.5;
      if (rouge) {
        var pouls = (h * 0.8) % 1;
        ctx.strokeStyle = 'rgba(226, 73, 42, ' + (0.6 * (1 - pouls)).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, y, r + 1 + pouls * 11, 0, 6.2832); ctx.stroke();
        ctx.fillStyle = '#E2492A';
      } else {
        ctx.strokeStyle = 'rgba(255, 255, 255, .35)';
        ctx.beginPath(); ctx.arc(x, y, r * 2, 0, 6.2832); ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
      }
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
      ctx.restore();
    }

    /* cote : 1 à droite du point, -1 à gauche */
    function etiquette(x, y, cote, haut, nom, rouge, alpha) {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = 'rgba(15, 26, 31, .95)';
      ctx.shadowBlur = 8;
      var gros = haut ? (petit ? 13 : 17) : (petit ? 11 : 13);
      ctx.font = '700 ' + gros + 'px ' + POLICE;
      var large = ctx.measureText(nom).width + (haut ? 0 : 0);
      if (haut) { large = Math.max(large, haut.length * (petit ? 6.4 : 7.8)); }
      var dx0 = petit ? 11 : 15;
      if (cote < 0 && x - dx0 - large < 6) { cote = 1; }
      else if (cote > 0 && x + dx0 + large > W - 6) { cote = -1; }
      ctx.textAlign = cote < 0 ? 'right' : 'left';
      var dx = cote * dx0;
      if (haut) {
        ctx.font = '700 ' + (petit ? 9 : 11) + 'px ' + POLICE;
        if ('letterSpacing' in ctx) ctx.letterSpacing = '1.2px';
        ctx.fillStyle = rouge ? '#F0A295' : '#C5D2D7';
        ctx.fillText(haut.toUpperCase(), x + dx, y - (petit ? 3 : 4));
        if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      }
      ctx.font = '700 ' + gros + 'px ' + POLICE;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(nom, x + dx, y + (haut ? (petit ? 11 : 15) : 4));
      ctx.restore();
    }

    function dessiner(t, h) {
      var cam = camera(Math.min(t, MONDE_T));
      s = cam.s; ox = W / 2 - cam.x * s; oy = H / 2 - cam.y * s;
      /* La boucle du téléphone efface le rouge avant de repartir */
      var efface = 1 - douce((t - MONDE_T - 0.1) / 0.6);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      /* 1. Les terres : un point tous les dix pixels du film.
         Trop serrés à l'écran, on n'en garde qu'un sur quatre. */
      var ecart = pas * s, saut = ecart < 4 ? 2 : 1;
      var r = Math.max(0.6, Math.min(ecart * saut * 0.17, 2.5)), carre = r < 1.3;
      var dense = ecart > 14 ? 0.30 : 0.40;
      ctx.fillStyle = 'rgba(150, 174, 182, ' + dense + ')';
      ctx.beginPath();
      for (var i = 0; i < pts.length; i += 4) {
        if (saut === 2 && ((pts[i + 2] & 1) || (pts[i + 3] & 1))) continue;
        var px = pts[i] * s + ox; if (px < -4 || px > W + 4) continue;
        var py = pts[i + 1] * s + oy; if (py < -4 || py > H + 4) continue;
        if (carre) { ctx.rect(px - r, py - r, 2 * r, 2 * r); }
        else { ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, 6.2832); }
      }
      ctx.fill();

      /* 2. Le blanc : tout ce qui s'échange, partout, tout le temps */
      var flot = 1 - 0.55 * douce((t - 1.0) / 0.8) + 0.15 * douce((t - 9.8) / 0.8);
      ctx.lineCap = 'round';
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, ' + (0.05 * flot).toFixed(3) + ')';
      ctx.beginPath();
      FILS.forEach(function (f) {
        var q = f.q;
        ctx.moveTo(X(q.a.x), Y(q.a.y));
        ctx.quadraticCurveTo(X(q.c.x), Y(q.c.y), X(q.b.x), Y(q.b.y));
      });
      ctx.stroke();

      var N = 5, traine = 0.2, j, f, u, v;
      ctx.lineWidth = petit ? 1 : 1.4;
      for (var n = 1; n <= N; n++) {
        ctx.strokeStyle = 'rgba(255, 255, 255, ' + (flot * 0.75 * n / N).toFixed(3) + ')';
        ctx.beginPath();
        for (j = 0; j < FILS.length; j++) {
          f = FILS[j];
          u = (h / f.periode + f.phase) % 1;
          if (u > 0.8) continue;
          v = u / 0.8;
          var u0 = v - traine * (N - n + 1) / N, u1 = v - traine * (N - n) / N;
          if (u1 <= 0) continue;
          var p0 = sur(f.q, Math.max(0, u0)), p1 = sur(f.q, u1);
          ctx.moveTo(X(p0.x), Y(p0.y));
          ctx.lineTo(X(p1.x), Y(p1.y));
        }
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255, 255, 255, ' + (flot * 0.9).toFixed(3) + ')';
      ctx.beginPath();
      for (j = 0; j < FILS.length; j++) {
        f = FILS[j];
        u = (h / f.periode + f.phase) % 1;
        if (u > 0.8) continue;
        var tete = sur(f.q, u / 0.8), hx = X(tete.x), hy = Y(tete.y);
        ctx.moveTo(hx + 1.6, hy);
        ctx.arc(hx, hy, 1.6, 0, 6.2832);
      }
      ctx.fill();

      /* 3. Le rouge : ce qui vous arrive */
      var epais = petit ? 1.8 : 2.4;
      var fin = douce((t - 10.3) / 0.4);
      var local = douce((t - 7.6) / 0.6) * (1 - douce((t - 9.7) / 0.6));
      PAIRES.forEach(function (p, k) {
        var prog = douce((t - (p.a - 0.15)) / 0.7);
        if (prog <= 0) return;
        var entre = douce((t - (p.a - 0.3)) / 0.35), sort = douce((t - (p.b + 0.1)) / 0.35);
        trace(p.q, prog, efface * (1 - 0.8 * local), epais);
        if (prog >= 1) {
          /* Le compte rendu qui arrive, encore et encore */
          var c = sur(p.q, (h / 2.4 + k * 0.37) % 1);
          epingle(X(c.x), Y(c.y), false, 0.9 * efface * (1 - 0.8 * local), h, petit ? 2 : 2.6);
        }
        var vx = X(p.vous.x), vy = Y(p.vous.y), jx = X(p.projet.x), jy = Y(p.projet.y);
        var vu = entre * (0.6 + 0.4 * (1 - sort)) * efface * (1 - 0.75 * local);
        epingle(vx, vy, false, vu, h);
        epingle(jx, jy, true, vu, h + k * 0.3);
        var lab = entre * (1 - sort) * efface;
        etiquette(vx, vy, p.cv, 'Vous êtes ici', p.nv, false, lab);
        etiquette(jx, jy, p.cp, 'Votre projet', p.np, true, lab);
        /* À la fin, sur la vue du monde, un simple nom à côté des points */
        etiquette(vx, vy, p.cv, '', p.nv, false, fin * efface * 0.85);
        etiquette(jx, jy, p.cp, '', p.np, true, fin * efface * 0.85);
      });

      /* 4. Près de chez vous */
      var entreL = douce((t - 8.2) / 0.35), sortL = douce((t - 9.7) / 0.35);
      SITES.forEach(function (st, i) {
        var prog = douce((t - st.d) / 0.5);
        trace(st.q, prog, efface * (0.6 + 0.4 * (1 - sortL)), epais * 0.75);
        epingle(X(st.s.x), Y(st.s.y), true, entreL * efface, h + i * 0.21, petit ? 3 : 3.6);
      });
      if (entreL > 0) {
        epingle(X(LYON.x), Y(LYON.y), false, entreL * efface, h);
        etiquette(X(LYON.x), Y(LYON.y), -1, 'Vous êtes ici', 'Lyon', false, entreL * (1 - sortL) * efface);
        etiquette(X(LYON.x + 20), Y(LYON.y), 1, 'À vingt minutes', '5 chantiers', true, entreL * (1 - sortL) * efface);
      }

      /* 5. L'étoile, au milieu de tout */
      var e = douce((t - 10.15) / 0.45) * efface;
      if (e > 0 && etoile) {
        var sx = X(D.star[0]), sy = Y(D.star[1]), tt = (petit ? 26 : 40) * (0.6 + 0.4 * e);
        ctx.save();
        ctx.globalAlpha = e;
        var g = ctx.createRadialGradient(sx, sy, 0, sx, sy, tt * 1.6);
        g.addColorStop(0, 'rgba(226, 73, 42, .32)');
        g.addColorStop(1, 'rgba(226, 73, 42, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(sx, sy, tt * 1.6, 0, 6.2832); ctx.fill();
        ctx.translate(sx - tt * 0.45, sy - tt * 0.53);
        ctx.scale(tt / 120, tt / 120);
        ctx.fillStyle = '#FFFFFF'; ctx.fill(etoile[0]);
        ctx.fillStyle = '#E2492A'; ctx.fill(etoile[1]);
        ctx.restore();
      }
    }

    /* Les phrases : une seule lisible à la fois, posée sur le temps */
    var legendes = liste(section, '[data-monde-legende]');
    var FENETRES = [[1.5, 3.3], [3.7, 5.5], [5.9, 7.7], [8.1, 9.8], [10.1, 99]];
    function legender(t) {
      legendes.forEach(function (el, i) {
        var f = FENETRES[i];
        if (!f) return;
        var a = douce((t - f[0]) / 0.3);
        var b = f[1] > 50 ? douce((t - MONDE_T - 0.1) / 0.5) : douce((t - f[1] + 0.3) / 0.3);
        el.style.opacity = (a * (1 - b)).toFixed(3);
        el.style.transform = 'translateY(' + ((1 - a) * 12 - b * 12).toFixed(1) + 'px)';
      });
    }

    return {
      taille: taille,
      dessiner: dessiner,
      legender: legender
    };
  }

  var mondeEnMarche = false;

  function monde() {
    var section = document.querySelector('[data-section="monde"]');
    if (!section) return;
    var carte = creerCarte(section);
    if (!carte) return;
    section.classList.add('monde--carte', 'monde--anime');
    carte.taille();

    var etat = { t: 0 };
    var actif = false, raf = 0, derniere = 0;
    function image(ts) {
      raf = 0;
      if (!actif) return;
      derniere = ts / 1000;
      carte.dessiner(etat.t, derniere);
      carte.legender(etat.t);
      raf = window.requestAnimationFrame(image);
    }
    function allumer() {
      if (actif) return;
      actif = true;
      if (!raf) raf = window.requestAnimationFrame(image);
    }
    function eteindre() {
      actif = false;
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    }

    /* On ne dessine que quand la carte est à l'écran, et l'onglet visible */
    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: function (self) { if (self.isActive && !document.hidden) allumer(); else eteindre(); },
      onRefresh: function (self) {
        carte.taille();
        if (self.isActive && !document.hidden) allumer();
      }
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) eteindre();
      else if (ScrollTrigger.isInViewport(section)) allumer();
    });
    var cadre = section.querySelector('.monde-cadre');
    if (window.ResizeObserver && cadre) {
      new ResizeObserver(function () {
        carte.taille();
        if (!actif) { carte.dessiner(etat.t, derniere); carte.legender(etat.t); }
      }).observe(cadre);
    }

    var mm = gsap.matchMedia();
    /* Grand écran : la scène est collée en haut, le défilement fait le temps */
    mm.add('(min-width: 701px)', function () {
      etat.t = 0;
      var piste = section.querySelector('[data-monde-piste]');
      var tw = gsap.to(etat, { t: MONDE_T, ease: 'none', paused: true });
      var st = ScrollTrigger.create({
        trigger: piste,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.8,
        animation: tw
      });
      timelines.monde = tw;
      return function () { st.kill(); tw.kill(); delete timelines.monde; };
    });
    /* Téléphone : pas de scène collée, la séquence tourne seule */
    mm.add('(max-width: 700px)', function () {
      etat.t = 0;
      var tl = gsap.timeline({ repeat: -1, paused: true });
      tl.to(etat, { t: MONDE_FIN, duration: MONDE_FIN * 1.05, ease: 'none' });
      timelines.mondeMobile = tl;
      var nettoyer = brancherBoucle(tl, section);
      return function () { nettoyer(); tl.kill(); delete timelines.mondeMobile; };
    });
    mondeEnMarche = true;
  }

  /* Sans mouvement : la carte d'arrivée, dessinée une fois, et les
     cinq phrases lisibles en liste. */
  function mondeStatique() {
    if (mondeEnMarche) return;
    var section = document.querySelector('[data-section="monde"]');
    if (!section) return;
    section.classList.remove('monde--anime');
    var carte = creerCarte(section);
    if (!carte) return;
    section.classList.add('monde--carte');
    function peindre() { carte.taille(); carte.dessiner(MONDE_T, 7.3); }
    peindre();
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(peindre); }
    window.addEventListener('resize', peindre);
  }

  /* =============================================================
     Section « Les langues »
     Un message bascule : l'original s'efface vers le haut pendant que
     la paire suivante arrive du bas. Ici la boucle est le propos.
     ============================================================= */

  function langues() {
    entree('langues', '.intertitre, .titreSection, .chapo, .langueCarte, .langueListe',
           { decalage: 0.07 });

    var section = document.querySelector('[data-section="langues"]');
    if (!section) return;
    var paires = gsap.utils.toArray(section.querySelectorAll('[data-langue-bascule]'));
    if (paires.length < 2) return;

    gsap.set(paires, { opacity: 0 });

    var tl = gsap.timeline({ repeat: -1, paused: true });
    /* Une paire toutes les 7 s. Le départ de la sortante est posé 250 ms
       avant l'arrivée de la suivante : les deux se croisent vraiment,
       au lieu de se succéder. */
    paires.forEach(function (paire, i) {
      var t = i * 7;
      tl.fromTo(paire,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }, t);
      tl.to(paire, { opacity: 0, y: -14, duration: 0.25, ease: 'power2.in' }, t + 6.75);
    });

    timelines.languesBoucle = tl;

    var lance = false;
    function lancer() {
      if (lance) return;
      lance = true;
      brancherBoucle(tl, section);
    }
    if (timelines.langues) { timelines.langues.call(lancer); }
    else { lancer(); }
  }

  /* =============================================================
     Section « Ouvrez votre premier chantier »
     Le formulaire entre, puis l'étincelle claque une fois.
     ============================================================= */

  function final() {
    entree('final', '.titreSection, .formAcces, .ouvrirProjet, .signature', {
      decalage: 0.08,
      ensuite: function (tl, section) {
        var etoile = section.querySelector('[data-etincelle]');
        if (!etoile) return;
        tl.to(etoile, { scale: 1.08, duration: 0.4, ease: 'power1.inOut' }, '+=0.6');
        tl.to(etoile, { scale: 1, duration: 0.4, ease: 'power1.inOut' });
      }
    });
  }

  /* =============================================================
     Démarrage
     ============================================================= */

  function etatFinal() {
    /* Tout ce que la CSS pose a opacity 0 en attendant une timeline doit
       etre rendu ici, sans exception : c'est le filet de la page. */
    document.querySelectorAll('[data-journal-doc]').forEach(function (d) {
      d.style.opacity = 1;
    });
    document.querySelectorAll('[data-journal-pile]').forEach(function (p) {
      p.style.opacity = 0;
    });
    document.querySelectorAll('[data-reserve-texte]').forEach(function (t) {
      t.setAttribute('data-levee', '');
    });
    /* Les micro-boucles mettent tout a zero au montage. Si une section
       echoue ensuite, la CSS ne reprend pas la main : on repose nous-memes
       la premiere bulle et la premiere paire de langues. */
    ['[data-bulle]', '[data-langue-bascule]'].forEach(function (selecteur) {
      document.querySelectorAll(selecteur).forEach(function (el, i) {
        el.style.opacity = i === 0 ? 1 : 0;
        el.style.transform = 'none';
      });
    });
    document.querySelectorAll('[data-argent-montant]').forEach(function (m) {
      var v = parseFloat(m.getAttribute('data-valeur'));
      if (!isNaN(v)) { m.textContent = montantFr(v) + '\u00a0\u20ac'; }
    });
    try { mondeStatique(); } catch (e) { /* la page reste lisible sans la carte */ }
    var ciel = document.querySelector('[data-constellation]');
    if (ciel) { placerFils(ciel); }
    surlignageFinal();
    var boite = document.getElementById('bandeauVisuel');
    if (boite) {
      boite.querySelectorAll('.piece').forEach(function (el) { el.style.opacity = 1; });
      var e = boite.querySelector('.etoileGrande');
      var p = boite.querySelector('.etoilePetite');
      var c = boite.querySelector('.carteCr');
      if (e) e.style.opacity = 0.14;
      if (p) p.style.opacity = 1;
      if (c) c.style.opacity = 1;
    }
  }

  /* Branche les quatre acces au moteur, une fois l'adresse connue. */
  function lienProjet() {
    if (!LIEN_PROJET) { return; }
    document.querySelectorAll('[data-lien-projet]').forEach(function (a) {
      a.setAttribute('href', LIEN_PROJET);
      a.setAttribute('rel', 'noopener');
    });
  }

  /* La demonstration animee : rien ne se charge tant que l'emplacement est
     cache. Ensuite, elle ne joue que lorsqu'elle est a l'ecran. */
  function demo() {
    var boite = document.querySelector('[data-demo]');
    if (!boite || boite.hidden) { return; }
    var v = boite.querySelector('video');
    if (!v) { return; }
    v.muted = true;
    if (reduit || !('IntersectionObserver' in window)) { v.controls = true; return; }
    new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting) {
          var p = v.play();
          if (p && p.catch) { p.catch(function () { v.controls = true; }); }
        } else { v.pause(); }
      });
    }, { threshold: 0.25 }).observe(v);
  }

  function demarrer() {
    /* Le formulaire et les liens d'abord : ils ne dependent ni de GSAP
       ni du mouvement. */
    formulaires();
    lienProjet();
    try { demo(); } catch (e) { /* la page reste lisible sans la demonstration */ }
    /* Le film non plus : c'est le visiteur qui le lance. */
    try { film(); } catch (e) { console.warn('[Stelbe] le film garde ses commandes natives : ', e); }

    /* Les deux scripts sont demandes separement au CDN. Si le second
       manque, registerPlugin leve, demarrer() s'arrete en entier, et les
       elements que la CSS pose a opacity 0 ne sont jamais rendus. */
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') {
      console.warn('[Stelbe] GSAP ou ScrollTrigger absent : la page reste lisible, sans mouvement.');
      etatFinal();
      return;
    }

    try {
      gsap.registerPlugin(ScrollTrigger);
    } catch (e) {
      console.warn('[Stelbe] ScrollTrigger refuse : ', e);
      etatFinal();
      return;
    }

    if (reduit) { etatFinal(); return; }

    /* Une erreur dans une section ne doit pas emporter la page : on
       retombe sur l'etat final, qui rend tout lisible. */
    try {
      ecouterVisibilite();
      /* La carte d'abord : elle allonge la page, les autres déclencheurs
         doivent mesurer la page à sa vraie hauteur. */
      monde();
      bandeau();
      planning();
      reserves();
      journal();
      argent();

      /* Les sections a entree standard, dans l'ordre de la page */
      entree('faits', '.fait', { y: 12, duree: 0.6, decalage: 0.08, echelle: 1 });
      principe();
      constellation();
      messages();
      blocage();
      recap();
      /* La memoire se remplit par en dessous : ici on remonte dans le temps. */
      entree('memoire', '.intertitre, .titreSection, .chapo, .memoireCarte',
             { decalage: 0.08, depuis: 'end' });
      entree('gains', '.intertitre, .titreSection, .chapo, .gainCarte', { decalage: 0.08 });
      langues();
      entree('tarif', '.intertitre, .titreSection, .tarif-chapo, .offre, .offreInclus', { decalage: 0.08 });
      entree('questions', '.intertitre, .titreSection, .question', { y: 10, decalage: 0.05 });
      final();
      ScrollTrigger.refresh();
    } catch (e) {
      console.warn('[Stelbe] une section a echoue, la page est rendue sans mouvement : ', e);
      etatFinal();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', demarrer);
  } else {
    demarrer();
  }
})();
