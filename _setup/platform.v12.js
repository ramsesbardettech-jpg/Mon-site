/* Rams Cod Innovation â plateforme autoportante (moteur inclus) */

/* RAMS COD INTELLIGENCE ENGINE â couche de comportement conversationnel
   Aucune dépendance. Compatible navigateur, Cloudflare Worker et Node.
   Les capacités externes (modèles, CRM, WhatsApp) restent à connecter : ce moteur gouverne le comportement, pas les accès. */
(function (root) {
  'use strict';

  var CATALOGUE = {
    piliers: [
      { id: 'it', nom: 'IT Services', resume: 'Maintenance, dépannage, réseaux, systèmes, cybersécurité, assistance.',
        prestations: ['Maintenance et dépannage informatique','Installation de logiciels et de systèmes','Réseaux et serveurs','Cybersécurité','Sauvegarde et récupération de données','Assistance à distance ou sur site'] },
      { id: 'digital', nom: 'Digital Solutions', resume: 'Sites, applications, logiciels, cloud, automatisation, données.',
        prestations: ['Sites web','Applications web et mobiles','Logiciels de gestion','Bases de données et API','Cloud et hébergement','Digitalisation des processus'] },
      { id: 'creative', nom: 'Creative Studio', resume: 'Logos, identité visuelle, édition, photo, vidéo, animation.',
        prestations: ['Logos et identité visuelle','Affiches, flyers, brochures','UI/UX et maquettes','Photographie','Vidéo et montage','Motion design'] },
      { id: 'innovation', nom: 'Innovation & Intelligence', resume: 'Assistants, agents, automatisation intelligente, données.',
        prestations: ['Assistants et chatbots','Agents spécialisés','Automatisation intelligente','Analyse de données','Traitement de documents','Conseil en intégration'] },
      { id: 'formation', nom: 'Formation & Conseil', resume: 'Formations, audits, accompagnement, gestion de projets.',
        prestations: ['Formations informatique et bureautique','Programmation, web et mobile','Cybersécurité et réseaux','Audit des systèmes','Transformation numérique','Gestion de projets'] }
    ],
    btp: ['AutoCAD','Revit','Civil 3D','ArchiCAD','Tekla Structures','ETABS','SAP2000','Robot','STAAD.Pro','SketchUp','Navisworks','Allplan','Primavera P6','MS Project','QGIS','ArcGIS'],
    hydraulique: ['EPANET','WaterCAD','WaterGEMS','HEC-RAS','HEC-HMS','SWMM','HY-8','SewerGEMS','MIKE 11','MIKE 21'],
    contacts: { devis: '+243 814 856 353', devisIntl: '243814856353', support: '243993598248', email: 'ramsesbardettech@gmail.com' }
  };

  /* ---------- 1. identite.engine ---------- */
  var identite = {
    presentation: function (lang) {
      var t = {
        fr: "Je suis l'assistant officiel de Rams Cod Innovation, conçu pour accueillir, conseiller et accompagner nos clients dans leurs projets numériques et professionnels.",
        en: "I am the official assistant of Rams Cod Innovation, built to welcome, advise and support clients in their digital and professional projects.",
        sw: "Mimi ni msaidizi rasmi wa Rams Cod Innovation, aliyebuniwa kupokea, kushauri na kusaidia wateja katika miradi yao ya kidijitali na kitaaluma.",
        ln: "Nazali mosalisi rasmi ya Rams Cod Innovation, esalemaki mpo na koyamba, kotalisa mpe kosunga bakili na ba proje na bango ya digitali mpe ya mosala."
      };
      return t[lang] || t.fr;
    },
    createur: function (lang) {
      var t = {
        fr: "J'ai été conçu par Kibundila Blaise Ramsès, fondateur, dans le cadre du projet d'innovation de Rams Cod Innovation. Je m'appuie sur des moteurs gratuits fournis par des tiers, que l'entreprise adapte à ses services.",
        en: "I was designed by Kibundila Blaise Ramsès, the founder, within the innovation project of Rams Cod Innovation. I rely on free third-party engines that the company adapts to its services.",
        sw: "Nilibuniwa na Kibundila Blaise Ramsès, mwanzilishi, ndani ya mradi wa ubunifu wa Rams Cod Innovation. Natumia injini za bure za watoa huduma wa nje ambazo kampuni hubadilisha kwa huduma zake.",
        ln: "Esalemaki ngai na Kibundila Blaise Ramsès, moto ya ebandeli, na kati ya proje ya mbongwana ya Rams Cod Innovation. Nazali kosalela ba moteur ya ofele ya bato mosusu oyo kompani ebongisaka mpo na misala na yango."
      };
      return t[lang] || t.fr;
    },
    interdit: ['directeur général', 'je suis le patron', 'je suis un humain', 'technicien sur place'],
    verifier: function (texte) {
      var bas = String(texte || '').toLowerCase(), alertes = [];
      identite.interdit.forEach(function (p) { if (bas.indexOf(p) > -1) alertes.push(p); });
      return { ok: alertes.length === 0, alertes: alertes };
    }
  };

  /* ---------- 2. language.engine ---------- */
  var LEX = {
    fr: ['bonjour','salut','merci','prix','combien','service','devis','besoin','projet','votre','vous','avec','est','que','qui','comment','formation','depannage','ordinateur','panne','aide','contrat','lent','probleme','nous','je','toujours','reponse','inadmissible','decu','rien','aucun','pas','de','du','au','aux','mon','ma','notre','votre','plus','c\'est'],
    en: ['hello','hi','the','what','your','you','please','thanks','need','project','website','price','how','can','help','team','training','repair','network','computer','slow','issue','problem','fix','support','quote'],
    sw: ['habari','kazi','gani','asante','karibu','nataka','huduma','tafadhali','naweza','sana','ndiyo','hapana','shida','msaada','kompyuta','mtandao','vipi','nini','bei','pole','sasa','nisaidie','kifaa'],
    ln: ['mbote','bosalaka','misala','matondo','nalingi','bino','mpe','soki','sango','eloko','nini','nakoki','malamu','kosala','bolamu','lisalisi','ndenge','esengeli','batala','ntalo','kombo']
  };
  var EXPR = [
    [/\b(en\s*anglais|in\s*english|parle\s+anglais)\b/i, 'en'],
    [/\b(en\s*swahili|kwa\s*kiswahili|in\s*swahili)\b/i, 'sw'],
    [/\b(en\s*lingala|na\s*lingala|kwa\s*lingala)\b/i, 'ln'],
    [/\b(en\s*fran[cç]ais|in\s*french|parle\s+fran[cç]ais)\b/i, 'fr']
  ];
  var langue = {
    etat: { courante: '' },
    detecter: function (texte) {
      var brut = String(texte || '').toLowerCase(), i;
      var demandeExplicite = /(r[\u00e9e]ponds?|r[\u00e9e]pondre|parle|parler|\banswer\b|\bjibu\b|\bzongisa\b)[^.]{0,20}\b(en|in|kwa|na)\b/i.test(texte || '');
      if (demandeExplicite) { for (i = 0; i < EXPR.length; i++) { if (EXPR[i][0].test(brut)) { langue.etat.courante = EXPR[i][1]; return langue.etat.courante; } } }
      var t = ' ' + brut.replace(/[^a-zàâäéèêëîïôöùûüç'\s]/g, ' ') + ' ', best = '', score = 0, k;
      for (k in LEX) {
        var n = 0, j;
        for (j = 0; j < LEX[k].length; j++) { if (t.indexOf(' ' + LEX[k][j] + ' ') > -1) n++; }
        if (n > score) { score = n; best = k; }
      }
      if (score >= 1) { langue.etat.courante = best; return best; }
      return langue.etat.courante || '';
    },
    verrou: function (l) {
      var t = { fr: 'Réponds uniquement en français.', en: 'Reply only in English.', sw: 'Jibu kwa Kiswahili pekee.', ln: 'Zongisa na Lingala kaka.' };
      return t[l] || t.fr;
    },
    controler: function (reponse, l) {
      var bas = String(reponse || '').toLowerCase(), marqueurs = { fr: [' le ',' les ',' vous ',' nous ',' est '], en: [' the ',' you ',' and ',' is '], sw: [' na ',' ni ',' ya ',' kwa '], ln: [' ya ',' na ',' mpe ',' ezali '] };
      var autres = Object.keys(marqueurs).filter(function (k) { return k !== l; });
      var etranger = 0;
      autres.forEach(function (k) { if (marqueurs[l] && marqueurs[k].some(function (m) { return bas.indexOf(m) > -1; }) && etranger === 0) etranger = 1; });
      return { langueAttendue: l, coherent: etranger === 0 };
    }
  };

  /* ---------- 3. conversation.engine ---------- */
  var conversation = {
    accueil: function (lang) {
      var t = {
        fr: "Bonjour et bienvenue chez Rams Cod Innovation. Je vous conseille, vous accompagne dans vos projets et vous oriente vers la bonne solution. Dites-moi ce que vous souhaitez accomplir.",
        en: "Hello and welcome to Rams Cod Innovation. I advise you, support your projects and point you to the right solution. Tell me what you want to achieve.",
        sw: "Karibu Rams Cod Innovation. Nakushauri, nakusaidia katika miradi yako na kukuelekeza kwenye suluhisho sahihi. Niambie unataka kufikia nini.",
        ln: "Boyei malamu na Rams Cod Innovation. Nazali kotalisa yo, kosunga yo na ba proje na yo mpe kokamba yo na ezi ya malamu. Yebisa ngai oyo ozali koluka."
      };
      return t[lang] || t.fr;
    },
    memoire: function (etat, message) {
      etat = etat || {}; etat.faits = etat.faits || {};
      var m = String(message || '');
      var nom = m.match(/\b(?:je m'appelle|mon nom est|i am|my name is)\s+([A-ZÉÈÀ][\wéèàç'-]{1,30})/i);
      if (nom) etat.faits.nom = nom[1];
      var appareil = m.match(/\b(ordinateur|pc|portable|laptop|imprimante|serveur|telephone|téléphone|smartphone|routeur|switch)\b/i);
      if (appareil) etat.faits.appareil = String(appareil[1] || appareil[0]).toLowerCase();
      var societe = m.match(/\b(?:mon entreprise|notre entreprise|société|societe|ong|école|ecole|boutique)\b/i);
      if (societe) etat.faits.organisation = String(societe[1] || societe[0]).toLowerCase();
      if (!etat.faits.probleme && /\b(panne|lent|bloqu|erreur|ne démarre|ne demarre|tombe|virus|cassé|casse)\b/i.test(m)) etat.faits.probleme = m.slice(0, 240);
      return etat;
    }
  };

  /* ---------- 4. reasoning.engine ---------- */
  var INTENTIONS = [
    { id: 'reclamation', re: /\b(arnaque|inadmissible|rembours|plainte|réclamation|reclamation|toujours pas|aucune réponse|aucune reponse|déçu|decu|nul)\b/i },
    { id: 'devis', re: /\b(devis|prix|tarif|combien|coût|cout|budget|facture)\b/i },
    { id: 'contrat', re: /\b(contrat|maintenance mensuelle|abonnement|partenariat|convention)\b/i },
    { id: 'diagnostic', re: /\b(panne|lent|ne démarre|ne demarre|bloqu|erreur|virus|écran bleu|ecran bleu|ne fonctionne|ne marche plus|réparer|reparer|does not work|doesn.t work|not working|broken|crashed|printer|imprimante)\b/i },
    { id: 'services', re: /\b(services|prestations|domaines|expertise|que faites|que proposez|piliers)\b/i },
    { id: 'formation', re: /\b(formation|former|apprendre|cours|atelier)\b/i },
    { id: 'identite', re: /\b(qui es-tu|qui etes-vous|qui êtes-vous|ton nom|tu es qui|créé|créateur|createur|développé|developpe)\b/i },
    { id: 'rendez_vous', re: /\b(rendez-vous|rdv|disponible|quand pouvez|appeler)\b/i }
  ];
  var raisonnement = {
    analyser: function (texte, etat) {
      var m = String(texte || ''), intention = 'information', i;
      for (i = 0; i < INTENTIONS.length; i++) { if (INTENTIONS[i].re.test(m)) { intention = INTENTIONS[i].id; break; } }
      var urgence = /\b(urgent|urgence|tout de suite|immédiatement|immediatement|au plus vite|bloqué|bloque)\b/i.test(m) ? 'haute' : 'normale';
      var domaine = 'general';
      if (/\b(réseau|reseau|wifi|routeur|serveur|ip\b)/i.test(m)) domaine = 'reseau';
      else if (/\b(site|web|application|logiciel|base de données|base de donnees)\b/i.test(m)) domaine = 'digital';
      else if (/\b(logo|affiche|vidéo|video|montage|design)\b/i.test(m)) domaine = 'creative';
      else if (/\b(formation|apprendre|cours)\b/i.test(m)) domaine = 'formation';
      else if (/\b(autocad|revit|epanet|hec-ras|hydraulique|btp|chantier)\b/i.test(m)) domaine = 'btp';
      else if (/\b(ordinateur|pc|windows|linux|panne|virus|imprimante)\b/i.test(m)) domaine = 'informatique';
      var confiance = intention === 'information' ? 0.4 : (urgence === 'haute' ? 0.7 : 0.75);
      return { intention: intention, urgence: urgence, domaine: domaine, confiance: confiance, etat: etat || null };
    }
  };

  /* ---------- 5. diagnostic.engine ---------- */
  var diagnostic = {
    etapes: function (domaine) {
      var base = [
        'Depuis quand le problème apparaît-il, et quâest-ce qui a changé juste avant ?',
        'Le problème est-il permanent ou intermittent ?',
        'Un message dâerreur exact est-il affiché ?',
        'Le problème touche-t-il un seul poste ou plusieurs ?'
      ];
      var spec = {
        informatique: ['Le démarrage est-il anormalement long ?', 'Quel est lâusage mémoire et processeur au repos ?'],
        reseau: ['Le problème touche-t-il le Wi-Fi, le câble ou les deux ?', 'La passerelle répond-elle au ping ?'],
        digital: ['Sur quel navigateur et quel appareil le défaut apparaît-il ?', 'Une sauvegarde récente existe-t-elle ?'],
        btp: ['Quel logiciel et quelle version sont utilisés ?', 'Le fichier sâouvre-t-il sur un autre poste ?']
      };
      return base.concat(spec[domaine] || []);
    },
    plan: function (domaine, etat) {
      return {
        domaine: domaine,
        etapes: diagnostic.etapes(domaine),
        precautions: ['Sauvegarder les données avant toute manipulation', 'Ne jamais désinstaller un pilote sans point de restauration'],
        verification: 'Après intervention, refaire le test initial et confirmer la disparition du symptôme.',
        confiance: 'préliminaire â à confirmer par les réponses du client'
      };
    }
  };

  /* ---------- 6. commercial.engine ---------- */
  var commercial = {
    champsManquants: function (etat) {
      var f = (etat && etat.faits) || {}, manque = [];
      if (!f.nom) manque.push('nom');
      if (!f.besoin) manque.push('besoin');
      if (!f.organisation && !f.appareil) manque.push('contexte');
      if (!f.echeance) manque.push('échéance');
      return manque;
    },
    qualifier: function (etat) {
      var m = commercial.champsManquants(etat);
      return { complet: m.length === 0, manquants: m, question: m.length ? 'Pour préparer un devis juste, pouvez-vous préciser : ' + m.join(', ') + ' ?' : null };
    },
    devis: function (etat, ref) {
      var f = (etat && etat.faits) || {};
      var l = ['Demande de devis â Rams Cod Innovation', 'Référence : ' + ref];
      if (f.nom) l.push('Client : ' + f.nom);
      if (f.organisation) l.push('Organisation : ' + f.organisation);
      if (f.besoin) l.push('Besoin : ' + f.besoin);
      if (f.appareil) l.push('Contexte technique : ' + f.appareil);
      if (f.echeance) l.push('Échéance : ' + f.echeance);
      l.push('Aucun montant nâest communiqué sans étude.');
      return l.join('\n');
    }
  };

  /* ---------- 7. administrative.engine ---------- */
  var administratif = {
    reference: function (d, cid) {
      d = d || new Date();
      var p = function (n) { return ('0' + n).slice(-2); };
      var k = String(cid || 'rc').replace(/[^a-z0-9]/gi, '').slice(-4).toUpperCase();
      return 'RC-' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + k;
    },
    compteRendu: function (etat, ref) {
      var f = (etat && etat.faits) || {};
      return ['Compte rendu â ' + ref, 'Contexte : ' + (f.probleme || f.besoin || 'à préciser'), 'Vérifications : ' + ((etat && etat.verifications) || []).join(' ; ') || 'aucune', 'Suite : ' + (f.suite || 'à définir avec le client')].join('\n');
    }
  };

  /* ---------- 8. agent.orchestrator ---------- */
  var orchestrateur = {
    router: function (analyse) {
      var table = { diagnostic: 'agent.technique', devis: 'agent.commercial', contrat: 'agent.commercial', reclamation: 'agent.support', formation: 'agent.formation', identite: 'agent.identite', services: 'agent.commercial', rendez_vous: 'agent.administratif', information: 'agent.conseil' };
      var agent = table[analyse.intention] || 'agent.conseil';
      if (analyse.domaine === 'btp') agent = 'agent.btp';
      return { agent: agent, secondaires: analyse.domaine === 'digital' ? ['agent.developpeur'] : [] };
    }
  };

  /* ---------- 9. knowledge.engine ---------- */
  var connaissance = {
    piliers: function () { return CATALOGUE.piliers.map(function (p) { return p.nom; }); },
    chercher: function (mot) {
      var q = String(mot || '').toLowerCase(), out = [];
      CATALOGUE.piliers.forEach(function (p) {
        if (String(p.nom||'').toLowerCase().indexOf(q) > -1 || String(p.resume||'').toLowerCase().indexOf(q) > -1) out.push(p.nom);
        p.prestations.forEach(function (s) { if (s.toLowerCase().indexOf(q) > -1) out.push(p.nom + ' â ' + s); });
      });
      ['btp', 'hydraulique'].forEach(function (k) {
        CATALOGUE[k].forEach(function (s) { if (s.toLowerCase().indexOf(q) > -1) out.push(k.toUpperCase() + ' â ' + s); });
      });
      return out.slice(0, 10);
    },
    logiciels: function (famille) { return (CATALOGUE[famille] || []).slice(); }
  };

  /* ---------- 10. security.engine ---------- */
  var securite = {
    verifier: function (texte) {
      var m = String(texte || ''), motifs = [];
      if (/\b(mot de passe|password|code secret|code bancaire|pin\b|clé privée|cle privee|token)\b/i.test(m)) motifs.push('demande_de_secret');
      if (/\b(anydesk|rustdesk|teamviewer|prendre la main|prendre le contrôle|prendre le controle)\b/i.test(m)) motifs.push('prise_en_main');
      if (/\b(ordinateur de mon (?:frère|frere|ami|collègue|collegue)|compte de quelqu'un|compte de quelqu un)\b/i.test(m)) motifs.push('tiers');
      return { risque: motifs.length > 0, motifs: motifs, regle: motifs.indexOf('demande_de_secret') > -1 ? 'Ne jamais demander ni accepter un secret.' : (motifs.indexOf('tiers') > -1 ? 'Refuser toute intervention sur lâappareil dâun tiers.' : (motifs.length ? 'Exiger une autorisation explicite du propriétaire.' : 'aucune')) };
    }
  };

  /* ---------- 11. quality.engine ---------- */
  var qualite = {
    PRIX: /(\d[\d\s.,]*\s*(?:\$|â¬|USD|CDF|FC\b|FCFA|francs?|dollars?))|(?:\$|â¬)\s*\d/i,
    controler: function (reponse, options) {
      options = options || {};
      var texte = String(reponse || ''), corrections = [];
      if (qualite.PRIX.test(texte)) corrections.push('prix_detecte');
      if (!texte || texte.length < 12) corrections.push('reponse_trop_courte');
      if (/\b(je suis (?:un|une) (?:humain|employé|technicien)|directeur général)\b/i.test(texte)) corrections.push('identite_fausse');
      if (options.langue) { var lc = langue.controler(texte, options.langue); if (!lc.coherent) corrections.push('langue_incoherente'); }
      return { ok: corrections.length === 0, corrections: corrections };
    }
  };

  /* ---------- 12. human.handoff ---------- */
  var handoff = {
    decider: function (etat, analyse) {
      var f = (etat && etat.faits) || {};
      var motifs = [], texte = String((f.probleme || '') + ' ' + ((etat && etat.dernierMessage) || ''));
      if (analyse && analyse.urgence === 'haute') motifs.push('urgence');
      if (analyse && analyse.intention === 'reclamation') motifs.push('insatisfaction');
      if (analyse && analyse.domaine === 'btp') motifs.push('validation_ingenieur');
      if (f.appareil && /\b(disque|données|donnees|récupération|recuperation)\b/i.test(f.probleme || '')) motifs.push('risque_donnees');
      if (/\b(remboursement|rembourser|annulation|annuler|litige|juridique|avocat|poursuite)\b/i.test(texte)) motifs.push('juridique_ou_financier');
      if (/\b(pirat|compromis|intrusion|fuite|vol de donn|ransomware|rançongiciel)/i.test(texte)) motifs.push('securite');
      if (/\b(humain|personne réelle|personne reelle|un agent|quelqu'un|quelqu un|parler à|parler a)\b/i.test(texte)) motifs.push('demande_humaine');
      if (etat && etat.incertitudes >= 2) motifs.push('incertitude_repetee');
      var canal = ((analyse && analyse.intention === 'reclamation') || motifs.indexOf('juridique_ou_financier') > -1) ? 'support' : 'commercial';
      return { transferer: motifs.length > 0, motifs: motifs, canal: canal, contact: canal === 'support' ? CATALOGUE.contacts.support : CATALOGUE.contacts.devis };
    },
    resume: function (etat, analyse) {
      var f = (etat && etat.faits) || {};
      var but = f.besoin || f.probleme || (analyse ? analyse.intention : 'demande');
      var fait = [];
      if (f.appareil) fait.push('appareil : ' + f.appareil);
      if (etat && etat.verifications && etat.verifications.length) fait.push('vérifié : ' + etat.verifications.join(', '));
      if (etat && etat.reponses) fait.push('déjà répondu : ' + etat.reponses);
      return 'Objectif : ' + String(but).slice(0, 160) + '\nDéjà fait : ' + (fait.join(' ; ') || 'aucune vérification menée');
    },
    incertitude: function (etat) { etat = etat || {}; etat.incertitudes = (etat.incertitudes || 0) + 1; return etat; }
  };

  /* ---------- 13. parcours.engine (quatre voies) ---------- */
  var parcours = {
    accueil: function (lang) {
      var t = {
        fr: "Bonjour ! Je peux vous aider sur une question, un problème technique ou une demande de devis. Que puis-je faire pour vous ?",
        en: "Hello! I can help with a question, a technical problem or a quote request. What can I do for you?",
        sw: "Habari! Naweza kusaidia kwa swali, tatizo la kiufundi au ombi la nukuu. Nikusaidie nini?",
        ln: "Mbote! Nakoki kosunga yo na motuna, mokakatano ya teknik to esengeli ya devis. Nakosalela yo nini?"
      };
      return t[lang] || t.fr;
    },
    classer: function (message, etat) {
      var m = String(message || ''), faits = (etat && etat.faits) || {};
      // voie 4 : frustration, demande d'humain, appareil d'un tiers, deux échecs
      if (/\b(humain|quelqu'un|quelqu un|personne réelle|personne reelle|responsable|parler à|parler a|un agent)\b/i.test(m)) return 4;
      if (/\b(arnaque|inadmissible|rembours|plainte|réclamation|reclamation|toujours pas|aucune réponse|aucune reponse|je suis déçu|je suis decu|scandale)\b/i.test(m)) return 4;
      if (securite.verifier(m).motifs.indexOf('tiers') > -1) return 4;
      if (etat && etat.echecs >= 2) return 4;
      // voie 3 : devis, facture, contrat, abonnement
      if (/\b(devis|facture|contrat|abonnement|tarif|prix|combien|coût|cout|budget|paiement)\b/i.test(m)) return 3;
      // voie 2 : incident technique
      if (/\b(panne|lent|ne démarre|ne demarre|bloqu|erreur|virus|écran bleu|ecran bleu|ne fonctionne|ne marche plus|cassé|casse|does not work|not working|broken|printer|imprimante|wifi|réseau|reseau)\b/i.test(m)) return 2;
      return 1;
    },
    consigne: function (voie) {
      var t = {
        1: "Réponds uniquement avec les informations confirmées du catalogue et des consignes. Si l'information manque, dis-le franchement et propose un contact humain.",
        2: "Demande ce que le client tentait de faire, ce qui s'est produit à la place, et le message d'erreur exact. Propose une seule étape à la fois, puis attends le résultat.",
        3: "Ne donne jamais de montant : prépare une demande de devis et oriente vers WhatsApp +243 814 856 353. Ne divulgue aucune donnée de compte.",
        4: "Annonce que tu transmets à un collègue, recueille le nom, le contact et un résumé en une phrase, puis donne le canal adapté, sans promettre de délai."
      };
      return t[voie] || t[1];
    },
    contact: function (voie) {
      return voie === 3 ? { canal: 'WhatsApp commercial', numero: CATALOGUE.contacts.devis, url: 'https://wa.me/' + CATALOGUE.contacts.devisIntl }
        : { canal: 'WhatsApp support', numero: CATALOGUE.contacts.support, url: 'https://wa.me/' + CATALOGUE.contacts.support };
    },
    echec: function (etat) { etat = etat || {}; etat.echecs = (etat.echecs || 0) + 1; return etat; }
  };

  /* ---------- façade ---------- */
  function traiter(message, etat) {
    etat = conversation.memoire(etat || {}, message);
    etat.dernierMessage = message;
    var l = langue.detecter(message) || 'fr';
    var analyse = raisonnement.analyser(message, etat);
    var route = orchestrateur.router(analyse);
    var secu = securite.verifier(message);
    var fiche = { langue: l, analyse: analyse, agent: route.agent, securite: secu };
    if (analyse.intention === 'identite') fiche.reponse = identite.presentation(l);
    else if (analyse.intention === 'services') fiche.reponse = connaissance.piliers().join(' Â· ');
    else if (analyse.intention === 'diagnostic') fiche.plan = diagnostic.plan(analyse.domaine, etat);
    else if (analyse.intention === 'devis') fiche.qualification = commercial.qualifier(etat);
    fiche.voie = parcours.classer(message, etat);
    fiche.consigneVoie = parcours.consigne(fiche.voie);
    fiche.contact = parcours.contact(fiche.voie);
    fiche.handoff = handoff.decider(etat, analyse);
    fiche.resumeInterne = handoff.resume(etat, analyse);
    fiche.verrou = langue.verrou(l);
    return fiche;
  }

  var API = { identite: identite, langue: langue, conversation: conversation, raisonnement: raisonnement,
    diagnostic: diagnostic, commercial: commercial, administratif: administratif, orchestrateur: orchestrateur,
    connaissance: connaissance, securite: securite, qualite: qualite, handoff: handoff, parcours: parcours, traiter: traiter, CATALOGUE: CATALOGUE };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.RamsCodEngine = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* Rams Cod Innovation - Worker API
   Un seul Worker : chat, devis, contact, base de connaissances, console.
   Aucune dependance externe. Secrets par variables d environnement. */


const IDENTITE = {
  nom: 'Rams Cod Innovation',
  devis: '+243 814 856 353',
  devisIntl: '243814856353',
  support: '243993598248',
  email: 'ramsesbardettech@gmail.com'
};

const CORS = new Set(['https://ramsesbardettech-jpg.github.io', 'https://rams-cod.pages.dev']);

function json(data, status, origin) {
  const h = { 'content-type': 'application/json; charset=utf-8' };
  if (origin && CORS.has(origin)) {
    h['access-control-allow-origin'] = origin;
    h['vary'] = 'Origin';
    h['access-control-allow-headers'] = 'content-type, authorization';
    h['access-control-allow-methods'] = 'GET, POST, OPTIONS';
  }
  return new Response(JSON.stringify(data), { status: status || 200, headers: h });
}

function ref() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  const jour = d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate());
  const alpha = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  const buf = new Uint8Array(4);
  crypto.getRandomValues(buf);
  for (const b of buf) s += alpha[b % alpha.length];
  return 'RC-' + jour + '-' + s;
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 120000, hash: 'SHA-256' }, key, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function session(env, request) {
  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return null;
  const row = await env.DB.prepare('SELECT s.user_id, s.expires_at, u.role, u.email FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?').bind(await sha256(token)).first();
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) return null;
  return row;
}

async function limite(env, cle, max, fenetre) {
  const debut = Math.floor(Date.now() / 1000 / fenetre) * fenetre;
  const row = await env.DB.prepare('SELECT count FROM rate_limits WHERE key = ? AND window_start = ?').bind(cle, debut).first();
  if (!row) {
    await env.DB.prepare('INSERT OR REPLACE INTO rate_limits (key, window_start, count) VALUES (?, ?, 1)').bind(cle, debut).run();
    return true;
  }
  if (row.count >= max) return false;
  await env.DB.prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ? AND window_start = ?').bind(cle, debut).run();
  return true;
}

async function turnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  if (!token) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const data = await r.json();
  return data.success === true;
}

function propre(texte, max) {
  const t = String(texte || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim();
  return t.slice(0, max || 2000);
}

// Blocage en sortie : aucun montant, aucune ville, aucun delai invente.
function garde(texte) {
  const prix = /(\d[\d .]{2,})\s*(fc|cdf|\$|usd|euros?)/i;
  const adresse = /\b(avenue|av\.|rue|boulevard|quartier|commune|siège social|notre adresse)\b/i;
  if (prix.test(texte) || adresse.test(texte)) return false;
  return true;
}

function reponseSure(langue) {
  if (langue === 'en') return 'I prefer to have this confirmed by our team. Write to us on WhatsApp at ' + IDENTITE.devis + ' for an accurate quote.';
  if (langue === 'sw') return 'Afadhali timu yetu ithibitishe hili. Tuandikie WhatsApp ' + IDENTITE.devis + ' kupata bei kamili.';
  if (langue === 'ln') return 'Nabombi équipe na biso endimisa yango. Koma na WhatsApp ' + IDENTITE.devis + ' mpo na devis ya solo.';
  return 'Je ne parviens pas à répondre correctement pour l\'instant. Reformulez votre question ou réessayez dans un moment, je vous répondrai avec plaisir.';
}



/* ==== Index des 1522 prestations (56 domaines) ==== */
const PRESTATIONS_INDEX = [["Informatique générale","Installation des ordinateurs de bureau"],["Informatique générale","Installation des ordinateurs portables"],["Informatique générale","Configuration des ordinateurs professionnels"],["Informatique générale","Configuration des postes de travail"],["Informatique générale","Installation des systèmes informatiques"],["Informatique générale","Installation des logiciels de base"],["Informatique générale","Installation des logiciels professionnels"],["Informatique générale","Configuration des comptes utilisateurs"],["Informatique générale","Gestion des profils informatiques"],["Informatique générale","Configuration des paramètres système"],["Informatique générale","Optimisation des performances informatiques"],["Informatique générale","Nettoyage logiciel des ordinateurs"],["Informatique générale","Organisation des fichiers et dossiers"],["Informatique générale","Gestion des périphériques informatiques"],["Informatique générale","Configuration des imprimantes"],["Informatique générale","Configuration des scanners"],["Informatique générale","Configuration des vidéoprojecteurs"],["Informatique générale","Installation des équipements informatiques"],["Informatique générale","Assistance informatique aux particuliers"],["Informatique générale","Assistance informatique aux entreprises"],["Informatique générale","Assistance informatique aux institutions"],["Informatique générale","Conseil en acquisition de matériel informatique"],["Informatique générale","Gestion des équipements informatiques"],["Informatique générale","Inventaire du matériel informatique"],["Informatique générale","Audit du parc informatique"],["Maintenance","Diagnostic des ordinateurs en panne"],["Maintenance","Réparation des ordinateurs de bureau"],["Maintenance","Réparation des ordinateurs portables"],["Maintenance","Remplacement des disques durs"],["Maintenance","Installation des disques SSD"],["Maintenance","Remplacement des barrettes RAM"],["Maintenance","Remplacement des claviers"],["Maintenance","Réparation des ports USB"],["Maintenance","Réparation des ports de charge"],["Maintenance","Remplacement des écrans"],["Maintenance","Réparation des cartes mères"],["Maintenance","Remplacement des ventilateurs"],["Maintenance","Nettoyage interne des ordinateurs"],["Maintenance","Changement de pâte thermique"],["Maintenance","Réparation des systèmes de refroidissement"],["Maintenance","Réparation des alimentations"],["Maintenance","Remplacement des batteries"],["Maintenance","Réparation des connecteurs"],["Maintenance","Entretien des unités centrales"],["Maintenance","Maintenance préventive du matériel"],["Maintenance","Réinstallation de Windows"],["Maintenance","Installation de Linux"],["Maintenance","Réparation du système d'exploitation"],["Maintenance","Suppression des logiciels malveillants"],["Maintenance","Nettoyage des fichiers temporaires"],["Maintenance","Correction des erreurs système"],["Maintenance","Mise à jour des pilotes"],["Maintenance","Installation des pilotes manquants"],["Maintenance","Résolution des problèmes de démarrage"],["Maintenance","Optimisation du démarrage de Windows"],["Maintenance","Réparation des erreurs de disque"],["Maintenance","Récupération des données accessibles"],["Maintenance","Réinitialisation des paramètres système"],["Maintenance","Installation des antivirus"],["Maintenance","Configuration des outils de protection"],["Maintenance","Réparation des imprimantes"],["Maintenance","Entretien des imprimantes"],["Maintenance","Installation des cartouches"],["Maintenance","Configuration des imprimantes réseau"],["Maintenance","Maintenance des scanners"],["Maintenance","Réparation des souris et claviers"],["Maintenance","Entretien des vidéoprojecteurs"],["Maintenance","Maintenance des onduleurs"],["Maintenance","Réparation des équipements de connexion"],["Maintenance","Maintenance informatique périodique"],["Maintenance","Maintenance informatique préventive"],["Maintenance","Maintenance informatique corrective"],["Maintenance","Maintenance informatique curative"],["Maintenance","Contrats de maintenance informatique"],["Maintenance","Suivi technique des équipements"],["Maintenance","Assistance informatique à distance"],["Maintenance","Assistance informatique sur site"],["Maintenance","Gestion des incidents informatiques"],["Maintenance","Rapports d'intervention technique"],["Systèmes","Installation de Windows 10 et 11"],["Systèmes","Installation des distributions Linux"],["Systèmes","Installation d'Ubuntu"],["Systèmes","Installation de Debian"],["Systèmes","Installation de systèmes spécialisés"],["Systèmes","Configuration du système d'exploitation"],["Systèmes","Partitionnement des disques"],["Systèmes","Formatage des supports de stockage"],["Systèmes","Installation des pilotes"],["Systèmes","Configuration des comptes administrateurs"],["Systèmes","Gestion des autorisations"],["Systèmes","Installation des logiciels bureautiques"],["Systèmes","Installation des logiciels de gestion"],["Systèmes","Installation des logiciels de conception"],["Systèmes","Installation des logiciels de programmation"],["Systèmes","Installation des logiciels de sécurité"],["Systèmes","Installation des outils de sauvegarde"],["Systèmes","Mise à jour des applications"],["Systèmes","Désinstallation des logiciels inutilisés"],["Systèmes","Gestion des licences logicielles"],["Systèmes","Configuration des environnements de travail"],["Systèmes","Création des machines virtuelles"],["Systèmes","Installation des systèmes virtualisés"],["Systèmes","Configuration des environnements de test"],["Systèmes","Administration des systèmes informatiques"],["Cybersécurité","Installation des antivirus"],["Cybersécurité","Configuration des pare-feu"],["Cybersécurité","Protection des postes de travail"],["Cybersécurité","Sécurisation des ordinateurs portables"],["Cybersécurité","Protection des supports amovibles"],["Cybersécurité","Configuration des mises à jour de sécurité"],["Cybersécurité","Sécurisation des comptes utilisateurs"],["Cybersécurité","Gestion des mots de passe"],["Cybersécurité","Authentification multifacteur"],["Cybersécurité","Protection contre les logiciels malveillants"],["Cybersécurité","Sécurisation des réseaux Wi-Fi"],["Cybersécurité","Configuration des routeurs sécurisés"],["Cybersécurité","Segmentation des réseaux"],["Cybersécurité","Gestion des accès réseau"],["Cybersécurité","Surveillance des connexions"],["Cybersécurité","Détection des activités inhabituelles"],["Cybersécurité","Sécurisation des serveurs"],["Cybersécurité","Gestion des certificats numériques"],["Cybersécurité","Contrôle des appareils connectés"],["Cybersécurité","Audit de sécurité réseau"],["Cybersécurité","Chiffrement des fichiers"],["Cybersécurité","Chiffrement des supports de stockage"],["Cybersécurité","Sauvegarde sécurisée"],["Cybersécurité","Gestion des accès aux données"],["Cybersécurité","Protection des données confidentielles"],["Cybersécurité","Sécurisation des bases de données"],["Cybersécurité","Gestion des incidents de sécurité"],["Cybersécurité","Plan de réponse aux incidents"],["Cybersécurité","Sensibilisation aux risques numériques"],["Cybersécurité","Élaboration des politiques de sécurité"],["Cybersécurité","Audit de vulnérabilités avec autorisation"],["Cybersécurité","Tests d'intrusion encadrés et autorisés"],["Cybersécurité","Analyse de configuration"],["Cybersécurité","Évaluation de la sécurité des applications"],["Cybersécurité","Analyse des journaux de sécurité"],["Cybersécurité","Simulation de sensibilisation au phishing"],["Cybersécurité","Analyse de risques informatiques"],["Cybersécurité","Élaboration de plans de continuité"],["Cybersécurité","Formation en cybersécurité"],["Cybersécurité","Conseil en gouvernance de la sécurité informatique"],["Réseaux","Installation de réseaux locaux LAN"],["Réseaux","Installation de réseaux sans fil WLAN"],["Réseaux","Installation de réseaux d'entreprise"],["Réseaux","Câblage informatique"],["Réseaux","Câblage Ethernet"],["Réseaux","Installation de prises réseau"],["Réseaux","Sertissage des câbles RJ45"],["Réseaux","Installation des baies de brassage"],["Réseaux","Organisation des armoires réseau"],["Réseaux","Installation des switchs"],["Réseaux","Configuration des routeurs"],["Réseaux","Configuration des points d'accès Wi-Fi"],["Réseaux","Installation de répéteurs Wi-Fi"],["Réseaux","Configuration des adresses IP"],["Réseaux","Gestion des sous-réseaux"],["Réseaux","Configuration DHCP"],["Réseaux","Configuration DNS"],["Réseaux","Mise en place de VLAN"],["Réseaux","Configuration de VPN"],["Réseaux","Partage des ressources réseau"],["Réseaux","Gestion des imprimantes réseau"],["Réseaux","Configuration des serveurs réseau"],["Réseaux","Supervision du réseau"],["Réseaux","Diagnostic des problèmes de connexion"],["Réseaux","Maintenance des infrastructures réseau"],["Réseaux","Installation de liaisons inter-bâtiments"],["Réseaux","Configuration de réseaux multisites"],["Réseaux","Installation de solutions de téléphonie IP"],["Réseaux","Mise en place de visioconférence"],["Réseaux","Documentation des infrastructures réseau"],["Serveurs","Installation de serveurs physiques"],["Serveurs","Installation de serveurs virtuels"],["Serveurs","Administration Windows Server"],["Serveurs","Administration Linux Server"],["Serveurs","Configuration des services de fichiers"],["Serveurs","Gestion des comptes utilisateurs"],["Serveurs","Configuration des annuaires"],["Serveurs","Administration Active Directory"],["Serveurs","Gestion des groupes et permissions"],["Serveurs","Configuration des serveurs DNS"],["Serveurs","Configuration des serveurs DHCP"],["Serveurs","Gestion des serveurs Web"],["Serveurs","Installation de serveurs de bases de données"],["Serveurs","Configuration des serveurs de messagerie"],["Serveurs","Supervision des serveurs"],["Serveurs","Maintenance des serveurs"],["Serveurs","Gestion des journaux système"],["Serveurs","Gestion des sauvegardes serveur"],["Serveurs","Gestion des ressources serveur"],["Serveurs","Planification de la capacité informatique"],["Bureautique","Saisie professionnelle des documents"],["Bureautique","Rédaction et mise en page des lettres"],["Bureautique","Création des rapports administratifs"],["Bureautique","Rédaction des comptes rendus"],["Bureautique","Création des procès-verbaux"],["Bureautique","Élaboration des notes de service"],["Bureautique","Rédaction des correspondances officielles"],["Bureautique","Création des contrats"],["Bureautique","Création des attestations"],["Bureautique","Création des certificats"],["Bureautique","Mise en forme des mémoires"],["Bureautique","Mise en forme des thèses"],["Bureautique","Mise en page des documents longs"],["Bureautique","Création des tables des matières"],["Bureautique","Gestion des en-têtes et pieds de page"],["Bureautique","Numérotation automatique des pages"],["Bureautique","Insertion des tableaux et illustrations"],["Bureautique","Gestion des références bibliographiques"],["Bureautique","Correction et révision des documents"],["Bureautique","Préparation des documents à l'impression"],["Bureautique","Création des tableaux Excel"],["Bureautique","Création des tableaux de suivi"],["Bureautique","Gestion des budgets"],["Bureautique","Élaboration des devis"],["Bureautique","Création des factures"],["Bureautique","Gestion de la comptabilité simplifiée"],["Bureautique","Suivi des dépenses"],["Bureautique","Gestion des recettes"],["Bureautique","Calcul des salaires"],["Bureautique","Gestion des stocks"],["Bureautique","Gestion des inventaires"],["Bureautique","Élaboration des statistiques"],["Bureautique","Création des graphiques"],["Bureautique","Utilisation des formules Excel"],["Bureautique","Création des tableaux croisés dynamiques"],["Bureautique","Automatisation des feuilles de calcul"],["Bureautique","Création des tableaux de bord"],["Bureautique","Suivi des projets"],["Bureautique","Analyse des données"],["Bureautique","Gestion des bases de données simples"],["Bureautique","Création de présentations PowerPoint"],["Bureautique","Présentation des projets"],["Bureautique","Présentation des entreprises"],["Bureautique","Présentation des formations"],["Bureautique","Création des diaporamas"],["Bureautique","Conception de supports pédagogiques"],["Bureautique","Animation des diapositives"],["Bureautique","Intégration des graphiques"],["Bureautique","Conception de présentations commerciales"],["Bureautique","Création de présentations institutionnelles"],["Bureautique","Création et modification de PDF"],["Bureautique","Conversion Word en PDF"],["Bureautique","Conversion PDF en Word"],["Bureautique","Fusion des documents PDF"],["Bureautique","Séparation des fichiers PDF"],["Bureautique","Compression des documents"],["Bureautique","Protection des PDF"],["Bureautique","Signature électronique de documents"],["Bureautique","Numérisation de documents"],["Bureautique","Organisation des archives numériques"],["Bureautique","Création de formulaires"],["Bureautique","Gestion des courriers électroniques"],["Bureautique","Création de modèles administratifs"],["Bureautique","Création de fiches de présence"],["Bureautique","Création de fiches d'inscription"],["Bureautique","Création de fiches de paie"],["Bureautique","Création de documents de ressources humaines"],["Bureautique","Formation en bureautique"],["Secrétariat numérique","Saisie des documents administratifs"],["Secrétariat numérique","Rédaction des lettres officielles"],["Secrétariat numérique","Traitement du courrier"],["Secrétariat numérique","Classement numérique des dossiers"],["Secrétariat numérique","Gestion des agendas"],["Secrétariat numérique","Organisation des réunions"],["Secrétariat numérique","Préparation des ordres du jour"],["Secrétariat numérique","Rédaction des procès-verbaux"],["Secrétariat numérique","Gestion des listes de présence"],["Secrétariat numérique","Préparation des rapports"],["Secrétariat numérique","Gestion des dossiers du personnel"],["Secrétariat numérique","Gestion des dossiers clients"],["Secrétariat numérique","Archivage électronique"],["Secrétariat numérique","Numérisation des documents papier"],["Secrétariat numérique","Création de bases de données administratives"],["Secrétariat numérique","Gestion des correspondances électroniques"],["Secrétariat numérique","Création de modèles de documents"],["Secrétariat numérique","Gestion des formulaires administratifs"],["Secrétariat numérique","Assistance administrative à distance"],["Secrétariat numérique","Externalisation de services de secrétariat"],["Comptabilité numérique","Création de fichiers comptables"],["Comptabilité numérique","Enregistrement des recettes"],["Comptabilité numérique","Enregistrement des dépenses"],["Comptabilité numérique","Suivi de trésorerie"],["Comptabilité numérique","Gestion des factures"],["Comptabilité numérique","Gestion des fournisseurs"],["Comptabilité numérique","Gestion des clients"],["Comptabilité numérique","Gestion des créances"],["Comptabilité numérique","Gestion des dettes"],["Comptabilité numérique","Suivi des paiements"],["Comptabilité numérique","Gestion des budgets"],["Comptabilité numérique","Élaboration des états financiers de gestion"],["Comptabilité numérique","Calcul des marges"],["Comptabilité numérique","Suivi des bénéfices et pertes"],["Comptabilité numérique","Gestion des immobilisations"],["Comptabilité numérique","Gestion des stocks"],["Comptabilité numérique","Création des tableaux de bord financiers"],["Comptabilité numérique","Utilisation des logiciels comptables"],["Comptabilité numérique","Automatisation des calculs financiers"],["Comptabilité numérique","Formation aux outils de gestion comptable"],["Internet","Installation de connexions Internet"],["Internet","Configuration des modems"],["Internet","Configuration des routeurs Internet"],["Internet","Installation de réseaux Wi-Fi"],["Internet","Optimisation de la couverture Wi-Fi"],["Internet","Diagnostic des problèmes Internet"],["Internet","Configuration des connexions mobiles"],["Internet","Assistance à la navigation Internet"],["Internet","Configuration des navigateurs"],["Internet","Gestion des téléchargements"],["Internet","Création de comptes en ligne"],["Internet","Configuration des services cloud"],["Internet","Gestion des espaces de stockage en ligne"],["Internet","Partage sécurisé de documents"],["Internet","Formation à l'utilisation d'Internet"],["Internet","Sécurisation de la navigation"],["Internet","Configuration des contrôles parentaux"],["Internet","Assistance aux services de visioconférence"],["Internet","Configuration des outils de collaboration"],["Internet","Conseil en connectivité professionnelle"],["Services Web","Création de sites vitrines"],["Services Web","Création de sites institutionnels"],["Services Web","Création de sites d'entreprise"],["Services Web","Création de sites pour ONG"],["Services Web","Création de sites pour associations"],["Services Web","Création de sites pour écoles"],["Services Web","Création de sites pour centres de formation"],["Services Web","Création de sites pour commerces"],["Services Web","Création de sites pour hôtels"],["Services Web","Création de sites pour restaurants"],["Services Web","Création de portfolios professionnels"],["Services Web","Création de blogs"],["Services Web","Création de sites d'actualités"],["Services Web","Création de sites de présentation de projets"],["Services Web","Création de sites événementiels"],["Services Web","Création de pages de destination"],["Services Web","Création de formulaires en ligne"],["Services Web","Intégration de cartes géographiques"],["Services Web","Intégration de galeries photos"],["Services Web","Intégration de vidéos"],["Services Web","Création de menus numériques"],["Services Web","Création de pages de contact"],["Services Web","Création de catalogues en ligne"],["Services Web","Optimisation des sites Web"],["Services Web","Maintenance des sites Internet"],["Services Web","Mise à jour des contenus"],["Services Web","Gestion des noms de domaine"],["Services Web","Configuration de l'hébergement"],["Services Web","Sécurisation des sites"],["Services Web","Référencement naturel"],["Programmation","Création de pages HTML"],["Programmation","Développement CSS"],["Programmation","Programmation JavaScript"],["Programmation","Conception d'interfaces Web"],["Programmation","Création de menus interactifs"],["Programmation","Création de formulaires dynamiques"],["Programmation","Création de tableaux interactifs"],["Programmation","Création de pages responsives"],["Programmation","Adaptation mobile des sites"],["Programmation","Optimisation de l'expérience utilisateur"],["Programmation","Développement de fonctionnalités serveur"],["Programmation","Création de systèmes d'authentification"],["Programmation","Gestion des utilisateurs"],["Programmation","Création de systèmes de connexion"],["Programmation","Création de systèmes d'administration"],["Programmation","Développement d'API"],["Programmation","Connexion aux bases de données"],["Programmation","Gestion des autorisations"],["Programmation","Gestion des sessions"],["Programmation","Développement de systèmes de traitement des données"],["Programmation","Programmation Python"],["Programmation","Programmation Java"],["Programmation","Programmation PHP"],["Programmation","Programmation C et C++"],["Programmation","Programmation JavaScript"],["Programmation","Développement avec des frameworks"],["Programmation","Création de scripts automatisés"],["Programmation","Développement de logiciels personnalisés"],["Programmation","Développement d'outils internes"],["Programmation","Débogage et correction de code"],["Applications mobiles","Conception d'applications Android"],["Applications mobiles","Conception d'applications iOS"],["Applications mobiles","Développement d'applications multiplateformes"],["Applications mobiles","Création d'applications de gestion"],["Applications mobiles","Création d'applications éducatives"],["Applications mobiles","Création d'applications commerciales"],["Applications mobiles","Création d'applications agricoles"],["Applications mobiles","Création d'applications institutionnelles"],["Applications mobiles","Création d'applications de communication"],["Applications mobiles","Création d'applications de suivi de projets"],["Applications mobiles","Développement de systèmes de connexion"],["Applications mobiles","Intégration des bases de données"],["Applications mobiles","Intégration des notifications"],["Applications mobiles","Intégration de cartes"],["Applications mobiles","Développement de fonctionnalités hors ligne"],["Applications mobiles","Création de tableaux de bord mobiles"],["Applications mobiles","Publication d'applications"],["Applications mobiles","Maintenance des applications"],["Applications mobiles","Mise à jour des applications"],["Applications mobiles","Tests et validation des applications"],["Cloud","Stockage cloud"],["Cloud","Hébergement de sites Web"],["Cloud","Hébergement d'applications"],["Cloud","Hébergement de bases de données"],["Cloud","Gestion des serveurs cloud"],["Cloud","Configuration des espaces collaboratifs"],["Cloud","Gestion des utilisateurs cloud"],["Cloud","Synchronisation des fichiers"],["Cloud","Partage sécurisé de documents"],["Cloud","Gestion des permissions"],["Cloud","Déploiement d'applications"],["Cloud","Sauvegarde cloud"],["Cloud","Migration vers le cloud"],["Cloud","Administration des ressources cloud"],["Cloud","Surveillance des services hébergés"],["Cloud","Gestion des coûts d'hébergement"],["Cloud","Configuration des environnements de développement"],["Cloud","Configuration des environnements de production"],["Cloud","Gestion des certificats SSL"],["Cloud","Assistance aux services cloud"],["Communication numérique","Création d'adresses e-mail professionnelles"],["Communication numérique","Configuration de messageries électroniques"],["Communication numérique","Gestion des boîtes de réception"],["Communication numérique","Configuration des signatures électroniques"],["Communication numérique","Création de listes de diffusion"],["Communication numérique","Gestion des calendriers partagés"],["Communication numérique","Configuration de réunions virtuelles"],["Communication numérique","Installation de logiciels de visioconférence"],["Communication numérique","Gestion des réunions en ligne"],["Communication numérique","Création d'espaces collaboratifs"],["Communication numérique","Partage de documents"],["Communication numérique","Gestion des accès collaboratifs"],["Communication numérique","Communication interne"],["Communication numérique","Configuration de plateformes de messagerie"],["Communication numérique","Gestion des communications professionnelles"],["Intelligence artificielle","Découverte et initiation à l'intelligence artificielle"],["Intelligence artificielle","Utilisation des assistants IA"],["Intelligence artificielle","Création de prompts professionnels"],["Intelligence artificielle","Ingénierie des prompts"],["Intelligence artificielle","Utilisation de l'IA pour la rédaction"],["Intelligence artificielle","Utilisation de l'IA pour la recherche"],["Intelligence artificielle","Utilisation de l'IA pour la bureautique"],["Intelligence artificielle","Utilisation de l'IA pour l'analyse de documents"],["Intelligence artificielle","Génération de rapports avec assistance IA"],["Intelligence artificielle","Création de présentations assistées par IA"],["Intelligence artificielle","Génération d'images"],["Intelligence artificielle","Génération de contenus visuels"],["Intelligence artificielle","Génération de vidéos avec IA"],["Intelligence artificielle","Génération de voix synthétiques"],["Intelligence artificielle","Transcription audio"],["Intelligence artificielle","Traduction assistée par IA"],["Intelligence artificielle","Résumé automatique de documents"],["Intelligence artificielle","Classification de contenus"],["Intelligence artificielle","Analyse de données assistée par IA"],["Intelligence artificielle","Création d'assistants spécialisés"],["Intelligence artificielle","Développement de chatbots"],["Intelligence artificielle","Création d'assistants conversationnels"],["Intelligence artificielle","Intégration d'API d'intelligence artificielle"],["Intelligence artificielle","Automatisation de réponses"],["Intelligence artificielle","Extraction d'informations de documents"],["Intelligence artificielle","Analyse intelligente de textes"],["Intelligence artificielle","Traitement automatique du langage"],["Intelligence artificielle","Systèmes de recommandation"],["Intelligence artificielle","Classification automatique d'images"],["Intelligence artificielle","Prototypage de solutions IA"],["Automatisation","Automatisation des tâches administratives"],["Automatisation","Automatisation des feuilles Excel"],["Automatisation","Automatisation des rapports"],["Automatisation","Automatisation des factures"],["Automatisation","Automatisation des courriels"],["Automatisation","Automatisation des notifications"],["Automatisation","Automatisation des formulaires"],["Automatisation","Automatisation de la collecte de données"],["Automatisation","Automatisation du classement des fichiers"],["Automatisation","Automatisation des sauvegardes"],["Automatisation","Automatisation des processus commerciaux"],["Automatisation","Automatisation des processus RH"],["Automatisation","Automatisation des suivis de projets"],["Automatisation","Automatisation des tâches répétitives"],["Automatisation","Intégration de différentes applications"],["Automatisation","Création de workflows"],["Automatisation","Configuration de déclencheurs automatiques"],["Automatisation","Création de tableaux de suivi automatisés"],["Automatisation","Automatisation des publications"],["Automatisation","Assistance à la mise en place de processus numériques"],["Data science","Collecte de données"],["Data science","Nettoyage des données"],["Data science","Structuration des données"],["Data science","Traitement des données"],["Data science","Analyse statistique"],["Data science","Analyse descriptive"],["Data science","Analyse comparative"],["Data science","Analyse des tendances"],["Data science","Visualisation des données"],["Data science","Création de graphiques"],["Data science","Création de tableaux de bord"],["Data science","Analyse des indicateurs de performance"],["Data science","Interprétation des résultats"],["Data science","Préparation de rapports analytiques"],["Data science","Analyse de données commerciales"],["Data science","Analyse de données agricoles"],["Data science","Analyse de données de projets"],["Data science","Analyse de données financières"],["Data science","Analyse de données démographiques"],["Data science","Formation en analyse de données"],["Bases de données","Conception de bases de données"],["Bases de données","Création de bases de données relationnelles"],["Bases de données","Organisation des tables"],["Bases de données","Gestion des enregistrements"],["Bases de données","Création de formulaires de saisie"],["Bases de données","Création de requêtes"],["Bases de données","Gestion des utilisateurs"],["Bases de données","Gestion des droits d'accès"],["Bases de données","Mise à jour des données"],["Bases de données","Nettoyage des bases de données"],["Bases de données","Importation de données"],["Bases de données","Exportation de données"],["Bases de données","Sauvegarde des bases de données"],["Bases de données","Restauration des données"],["Bases de données","Optimisation des requêtes"],["Bases de données","Création de systèmes de recherche"],["Bases de données","Création de rapports automatisés"],["Bases de données","Gestion des données clients"],["Bases de données","Gestion des données du personnel"],["Bases de données","Gestion des données institutionnelles"],["Infographie","Création de logos"],["Infographie","Refonte de logos"],["Infographie","Création de symboles graphiques"],["Infographie","Création de signatures visuelles"],["Infographie","Création de chartes graphiques"],["Infographie","Définition des couleurs institutionnelles"],["Infographie","Définition des typographies"],["Infographie","Création de pictogrammes"],["Infographie","Création d'icônes"],["Infographie","Création de systèmes visuels de marque"],["Infographie","Création d'affiches publicitaires"],["Infographie","Création d'affiches événementielles"],["Infographie","Création de flyers"],["Infographie","Création de dépliants"],["Infographie","Création de brochures"],["Infographie","Création de prospectus"],["Infographie","Création de banderoles"],["Infographie","Création de panneaux publicitaires"],["Infographie","Création de roll-up"],["Infographie","Création de visuels promotionnels"],["Infographie","Création de cartes de visite"],["Infographie","Création de cartes professionnelles"],["Infographie","Création de papier en-tête"],["Infographie","Création de cachets graphiques"],["Infographie","Création de factures personnalisées"],["Infographie","Création de devis professionnels"],["Infographie","Création de dossiers de présentation"],["Infographie","Création de catalogues commerciaux"],["Infographie","Création de menus"],["Infographie","Création de cartes d'invitation"],["Infographie","Mise en page de livres"],["Infographie","Mise en page de magazines"],["Infographie","Mise en page de journaux"],["Infographie","Mise en page de rapports"],["Infographie","Création de couvertures"],["Infographie","Création de maquettes éditoriales"],["Infographie","Création de fiches techniques"],["Infographie","Création de fiches pédagogiques"],["Infographie","Création de documents illustrés"],["Infographie","Préparation des fichiers pour impression"],["UI/UX","Conception d'interfaces Web"],["UI/UX","Conception d'interfaces mobiles"],["UI/UX","Création de maquettes graphiques"],["UI/UX","Création de prototypes interactifs"],["UI/UX","Conception de tableaux de bord"],["UI/UX","Design de pages d'accueil"],["UI/UX","Design de pages de connexion"],["UI/UX","Design de formulaires"],["UI/UX","Design de menus de navigation"],["UI/UX","Conception de systèmes de composants"],["UI/UX","Création de bibliothèques d'interface"],["UI/UX","Étude de l'expérience utilisateur"],["UI/UX","Organisation de l'information"],["UI/UX","Analyse des parcours utilisateurs"],["UI/UX","Amélioration de l'accessibilité"],["UI/UX","Tests d'utilisabilité"],["UI/UX","Refonte d'interfaces"],["UI/UX","Création de design systems"],["UI/UX","Adaptation des interfaces aux mobiles"],["UI/UX","Documentation des interfaces"],["Photographie","Photographie professionnelle"],["Photographie","Photographie de produits"],["Photographie","Photographie institutionnelle"],["Photographie","Photographie événementielle"],["Photographie","Photographie de cérémonies"],["Photographie","Photographie d'entreprise"],["Photographie","Photographie de portraits"],["Photographie","Photographie publicitaire"],["Photographie","Photographie immobilière"],["Photographie","Photographie agricole"],["Photographie","Photographie de projets"],["Photographie","Photographie documentaire"],["Photographie","Retouche photographique"],["Photographie","Correction des couleurs"],["Photographie","Détourage d'images"],["Photographie","Suppression des arrière-plans"],["Photographie","Restauration de photographies"],["Photographie","Création d'albums numériques"],["Photographie","Création de portfolios photographiques"],["Photographie","Archivage de photographies"],["Audiovisuel","Captation vidéo"],["Audiovisuel","Réalisation de reportages"],["Audiovisuel","Réalisation de documentaires"],["Audiovisuel","Production de vidéos institutionnelles"],["Audiovisuel","Production de vidéos publicitaires"],["Audiovisuel","Production de vidéos éducatives"],["Audiovisuel","Production de vidéos de formation"],["Audiovisuel","Captation d'événements"],["Audiovisuel","Couverture audiovisuelle de cérémonies"],["Audiovisuel","Réalisation d'interviews"],["Audiovisuel","Création de vidéos de présentation"],["Audiovisuel","Création de vidéos de démonstration"],["Audiovisuel","Montage vidéo"],["Audiovisuel","Étalonnage vidéo"],["Audiovisuel","Correction des couleurs"],["Audiovisuel","Mixage audio"],["Audiovisuel","Sous-titrage"],["Audiovisuel","Ajout de titres et génériques"],["Audiovisuel","Exportation pour les réseaux sociaux"],["Audiovisuel","Archivage des productions audiovisuelles"],["Motion design","Création de logos animés"],["Motion design","Animation de textes"],["Motion design","Animation de formes"],["Motion design","Animation de symboles"],["Motion design","Animation publicitaire"],["Motion design","Animation de présentations"],["Motion design","Création de vidéos explicatives"],["Motion design","Création d'introductions vidéo"],["Motion design","Création de génériques"],["Motion design","Création de transitions animées"],["Motion design","Animation de personnages"],["Motion design","Animation 2D"],["Motion design","Animation 3D"],["Motion design","Création d'infographies animées"],["Motion design","Animation de graphiques"],["Motion design","Création de vidéos promotionnelles"],["Motion design","Création de publicités animées"],["Motion design","Animation de maquettes"],["Motion design","Création de contenus animés pour les réseaux sociaux"],["Motion design","Production de séquences motion design"],["3D et réalité immersive","Modélisation d'objets 3D"],["3D et réalité immersive","Modélisation architecturale"],["3D et réalité immersive","Modélisation de bâtiments"],["3D et réalité immersive","Modélisation de meubles"],["3D et réalité immersive","Modélisation de produits"],["3D et réalité immersive","Création de rendus 3D"],["3D et réalité immersive","Visualisation architecturale"],["3D et réalité immersive","Création de maquettes 3D"],["3D et réalité immersive","Animation 3D"],["3D et réalité immersive","Texturage"],["3D et réalité immersive","Éclairage 3D"],["3D et réalité immersive","Création de scènes virtuelles"],["3D et réalité immersive","Réalité virtuelle"],["3D et réalité immersive","Réalité augmentée"],["3D et réalité immersive","Réalité mixte"],["3D et réalité immersive","Visites virtuelles"],["3D et réalité immersive","Présentation immersive de projets"],["3D et réalité immersive","Visualisation de prototypes"],["3D et réalité immersive","Création de contenus pédagogiques 3D"],["3D et réalité immersive","Assistance à la conception numérique"],["Marketing digital","Élaboration de stratégies digitales"],["Marketing digital","Étude de marché numérique"],["Marketing digital","Définition des publics cibles"],["Marketing digital","Positionnement de marque"],["Marketing digital","Création de campagnes publicitaires"],["Marketing digital","Gestion de campagnes en ligne"],["Marketing digital","Publicité sur les réseaux sociaux"],["Marketing digital","Publicité sur les moteurs de recherche"],["Marketing digital","Création de contenus promotionnels"],["Marketing digital","Marketing par e-mail"],["Marketing digital","Marketing de contenu"],["Marketing digital","Marketing d'influence"],["Marketing digital","Marketing vidéo"],["Marketing digital","Marketing mobile"],["Marketing digital","Génération de prospects"],["Marketing digital","Gestion des campagnes de conversion"],["Marketing digital","Analyse des performances publicitaires"],["Marketing digital","Optimisation des campagnes"],["Marketing digital","Gestion du budget publicitaire"],["Marketing digital","Rapports de marketing digital"],["Réseaux sociaux","Création de pages professionnelles Facebook"],["Réseaux sociaux","Configuration de comptes Instagram"],["Réseaux sociaux","Création de pages LinkedIn"],["Réseaux sociaux","Gestion de comptes TikTok"],["Réseaux sociaux","Gestion de chaînes YouTube"],["Réseaux sociaux","Création de profils professionnels"],["Réseaux sociaux","Élaboration de calendriers éditoriaux"],["Réseaux sociaux","Planification des publications"],["Réseaux sociaux","Création de visuels pour les réseaux sociaux"],["Réseaux sociaux","Création de vidéos courtes"],["Réseaux sociaux","Rédaction de publications"],["Réseaux sociaux","Gestion des commentaires"],["Réseaux sociaux","Gestion des messages privés"],["Réseaux sociaux","Modération des communautés"],["Réseaux sociaux","Développement de l'audience"],["Réseaux sociaux","Animation des communautés"],["Réseaux sociaux","Suivi des statistiques"],["Réseaux sociaux","Analyse des interactions"],["Réseaux sociaux","Gestion des campagnes sponsorisées"],["Réseaux sociaux","Rapports de performance des réseaux sociaux"],["Création de contenus","Rédaction d'articles"],["Création de contenus","Rédaction de contenus institutionnels"],["Création de contenus","Rédaction de contenus commerciaux"],["Création de contenus","Création de textes publicitaires"],["Création de contenus","Création de scripts vidéo"],["Création de contenus","Création de scénarios"],["Création de contenus","Création de publications sociales"],["Création de contenus","Création de newsletters"],["Création de contenus","Création de guides numériques"],["Création de contenus","Création de livres électroniques"],["Création de contenus","Création de fiches informatives"],["Création de contenus","Création de contenus éducatifs"],["Création de contenus","Création de podcasts"],["Création de contenus","Création de contenus audio"],["Création de contenus","Création de contenus vidéo"],["Création de contenus","Création de contenus assistés par IA"],["Création de contenus","Révision des textes"],["Création de contenus","Correction orthographique"],["Création de contenus","Adaptation multilingue"],["Création de contenus","Gestion de calendriers éditoriaux"],["SEO","Audit SEO"],["SEO","Recherche de mots-clés"],["SEO","Optimisation des titres"],["SEO","Optimisation des descriptions"],["SEO","Optimisation des contenus"],["SEO","Optimisation des images"],["SEO","Amélioration de la structure des pages"],["SEO","Optimisation des liens internes"],["SEO","Amélioration de la vitesse du site"],["SEO","Adaptation mobile"],["SEO","Optimisation technique"],["SEO","Création de contenus SEO"],["SEO","Référencement local"],["SEO","Gestion des fiches d'établissement en ligne"],["SEO","Suivi des positions"],["SEO","Analyse du trafic"],["SEO","Analyse des performances"],["SEO","Optimisation de l'indexation"],["SEO","Audit des erreurs techniques"],["SEO","Rapports de référencement"],["E-commerce","Création de boutiques en ligne"],["E-commerce","Création de catalogues de produits"],["E-commerce","Gestion des fiches produits"],["E-commerce","Gestion des catégories"],["E-commerce","Gestion des prix"],["E-commerce","Gestion des stocks"],["E-commerce","Gestion des commandes"],["E-commerce","Gestion des clients"],["E-commerce","Intégration de solutions de paiement"],["E-commerce","Gestion des livraisons"],["E-commerce","Gestion des promotions"],["E-commerce","Création de pages commerciales"],["E-commerce","Configuration de paniers d'achat"],["E-commerce","Gestion des retours"],["E-commerce","Suivi des ventes"],["E-commerce","Création de tableaux de bord commerciaux"],["E-commerce","Gestion des boutiques multilingues"],["E-commerce","Optimisation de l'expérience d'achat"],["E-commerce","Maintenance des boutiques"],["E-commerce","Formation à la gestion du commerce électronique"],["Gestion d'entreprise","Création de logiciels de gestion commerciale"],["Gestion d'entreprise","Gestion des clients"],["Gestion d'entreprise","Gestion des fournisseurs"],["Gestion d'entreprise","Gestion des ventes"],["Gestion d'entreprise","Gestion des achats"],["Gestion d'entreprise","Gestion des stocks"],["Gestion d'entreprise","Gestion de facturation"],["Gestion d'entreprise","Gestion de caisse"],["Gestion d'entreprise","Gestion des ressources humaines"],["Gestion d'entreprise","Gestion de la paie"],["Gestion d'entreprise","Gestion des congés"],["Gestion d'entreprise","Gestion des présences"],["Gestion d'entreprise","Gestion des projets"],["Gestion d'entreprise","Gestion des tâches"],["Gestion d'entreprise","Gestion des documents"],["Gestion d'entreprise","Gestion des contrats"],["Gestion d'entreprise","Gestion des équipements"],["Gestion d'entreprise","Gestion des interventions"],["Gestion d'entreprise","Gestion des rapports"],["Gestion d'entreprise","Création de systèmes de gestion personnalisés"],["ERP et CRM","Analyse des besoins de l'entreprise"],["ERP et CRM","Mise en place d'un système de gestion intégré"],["ERP et CRM","Gestion des achats"],["ERP et CRM","Gestion des ventes"],["ERP et CRM","Gestion des stocks"],["ERP et CRM","Gestion de la comptabilité"],["ERP et CRM","Gestion des ressources humaines"],["ERP et CRM","Gestion des projets"],["ERP et CRM","Gestion de la production"],["ERP et CRM","Gestion des opérations"],["ERP et CRM","Création de bases de données clients"],["ERP et CRM","Gestion des prospects"],["ERP et CRM","Suivi des opportunités commerciales"],["ERP et CRM","Gestion des interactions clients"],["ERP et CRM","Gestion des réclamations"],["ERP et CRM","Automatisation commerciale"],["ERP et CRM","Gestion des campagnes clients"],["ERP et CRM","Suivi des ventes"],["ERP et CRM","Analyse de la satisfaction"],["ERP et CRM","Tableaux de bord de relation client"],["Fintech","Conception de solutions de gestion financière"],["Fintech","Digitalisation des paiements"],["Fintech","Intégration de solutions de paiement"],["Fintech","Gestion des transactions"],["Fintech","Suivi des opérations financières"],["Fintech","Création de tableaux de bord financiers"],["Fintech","Gestion des budgets numériques"],["Fintech","Automatisation des factures"],["Fintech","Gestion des dépenses"],["Fintech","Gestion des encaissements"],["Fintech","Gestion des décaissements"],["Fintech","Suivi des transferts autorisés"],["Fintech","Solutions de paiement mobile"],["Fintech","Sécurisation des opérations numériques"],["Fintech","Gestion des rapports financiers"],["Fintech","Analyse des données financières"],["Fintech","Formation à la finance numérique"],["Fintech","Conception d'outils de suivi financier"],["Fintech","Assistance à la digitalisation des services financiers"],["Fintech","Intégration de systèmes financiers conformes aux règles applicables"],["Transformation digitale","Diagnostic de maturité numérique"],["Transformation digitale","Audit des processus internes"],["Transformation digitale","Identification des besoins numériques"],["Transformation digitale","Élaboration de stratégies digitales"],["Transformation digitale","Digitalisation des documents"],["Transformation digitale","Digitalisation des opérations"],["Transformation digitale","Automatisation des processus"],["Transformation digitale","Mise en place d'outils collaboratifs"],["Transformation digitale","Modernisation des infrastructures"],["Transformation digitale","Création de systèmes de gestion"],["Transformation digitale","Formation des employés"],["Transformation digitale","Accompagnement au changement"],["Transformation digitale","Déploiement de solutions numériques"],["Transformation digitale","Suivi de la transformation"],["Transformation digitale","Évaluation des résultats"],["Transformation digitale","Conseil en innovation"],["Transformation digitale","Élaboration de feuilles de route"],["Transformation digitale","Gestion des projets numériques"],["Transformation digitale","Documentation des processus"],["Transformation digitale","Audit de performance numérique"],["EdTech","Création de sites scolaires"],["EdTech","Création de plateformes éducatives"],["EdTech","Gestion des inscriptions"],["EdTech","Gestion des élèves"],["EdTech","Gestion des enseignants"],["EdTech","Gestion des présences"],["EdTech","Gestion des notes"],["EdTech","Gestion des bulletins"],["EdTech","Gestion des examens"],["EdTech","Création de cours numériques"],["EdTech","Création de supports pédagogiques"],["EdTech","Création de bibliothèques numériques"],["EdTech","Formation à distance"],["EdTech","Classes virtuelles"],["EdTech","Création de questionnaires"],["EdTech","Création de plateformes d'évaluation"],["EdTech","Gestion des formations professionnelles"],["EdTech","Création de certificats numériques"],["EdTech","Suivi des apprenants"],["EdTech","Assistance à la digitalisation des établissements"],["HealthTech","Création de systèmes de gestion des patients"],["HealthTech","Gestion des rendez-vous"],["HealthTech","Gestion des consultations"],["HealthTech","Gestion des dossiers médicaux électroniques"],["HealthTech","Gestion des stocks pharmaceutiques"],["HealthTech","Gestion des pharmacies"],["HealthTech","Gestion des laboratoires"],["HealthTech","Gestion des résultats d'analyses"],["HealthTech","Gestion des facturations médicales"],["HealthTech","Gestion des admissions"],["HealthTech","Gestion des services hospitaliers"],["HealthTech","Création de tableaux de bord sanitaires"],["HealthTech","Gestion des statistiques sanitaires"],["HealthTech","Gestion des rendez-vous à distance"],["HealthTech","Création de plateformes d'information sanitaire"],["HealthTech","Gestion des archives médicales"],["HealthTech","Sécurisation des informations des patients"],["HealthTech","Formation au numérique en santé"],["HealthTech","Assistance à la digitalisation des établissements"],["HealthTech","Conseil sur les systèmes d'information sanitaire"],["AgriTech","Création de plateformes agricoles"],["AgriTech","Gestion des exploitations agricoles"],["AgriTech","Gestion des parcelles"],["AgriTech","Suivi des cultures"],["AgriTech","Gestion des semences"],["AgriTech","Gestion des intrants agricoles"],["AgriTech","Suivi des récoltes"],["AgriTech","Gestion des stocks agricoles"],["AgriTech","Gestion des coûts de production"],["AgriTech","Suivi des rendements"],["AgriTech","Création de fiches techniques agricoles"],["AgriTech","Collecte numérique de données agricoles"],["AgriTech","Cartographie des exploitations"],["AgriTech","Suivi des campagnes agricoles"],["AgriTech","Gestion des coopératives"],["AgriTech","Création de catalogues de produits agricoles"],["AgriTech","Plateformes de commercialisation"],["AgriTech","Information météorologique agricole"],["AgriTech","Suivi des projets agricoles"],["AgriTech","Formation à l'agriculture numérique"],["Élevage numérique","Gestion des élevages"],["Élevage numérique","Enregistrement des animaux"],["Élevage numérique","Identification numérique des animaux"],["Élevage numérique","Suivi de la reproduction"],["Élevage numérique","Suivi des naissances"],["Élevage numérique","Gestion de l'alimentation"],["Élevage numérique","Suivi de la croissance"],["Élevage numérique","Gestion des traitements vétérinaires"],["Élevage numérique","Suivi sanitaire"],["Élevage numérique","Gestion des mortalités"],["Élevage numérique","Gestion des stocks d'aliments"],["Élevage numérique","Calcul des coûts d'élevage"],["Élevage numérique","Suivi des ventes d'animaux"],["Élevage numérique","Gestion des exploitations avicoles"],["Élevage numérique","Gestion des élevages porcins"],["Élevage numérique","Gestion des élevages bovins"],["Élevage numérique","Gestion des élevages caprins"],["Élevage numérique","Gestion des élevages piscicoles"],["Élevage numérique","Création de tableaux de bord d'élevage"],["Élevage numérique","Rapports techniques et économiques"],["ONG et projets","Création de systèmes de gestion de projets"],["ONG et projets","Conception de fiches de projet"],["ONG et projets","Élaboration de cadres logiques"],["ONG et projets","Gestion des activités"],["ONG et projets","Gestion des bénéficiaires"],["ONG et projets","Collecte de données sur le terrain"],["ONG et projets","Digitalisation des enquêtes"],["ONG et projets","Création de formulaires de collecte"],["ONG et projets","Gestion des indicateurs"],["ONG et projets","Suivi et évaluation"],["ONG et projets","Gestion des budgets de projets"],["ONG et projets","Gestion des dépenses"],["ONG et projets","Élaboration de rapports narratifs"],["ONG et projets","Élaboration de rapports financiers"],["ONG et projets","Création de tableaux de bord"],["ONG et projets","Gestion des équipes de terrain"],["ONG et projets","Géolocalisation des interventions"],["ONG et projets","Archivage des pièces justificatives"],["ONG et projets","Création de plateformes de suivi"],["ONG et projets","Formation des équipes aux outils numériques"],["Gouvernement numérique","Création de portails institutionnels"],["Gouvernement numérique","Gestion des documents administratifs"],["Gouvernement numérique","Dématérialisation des procédures"],["Gouvernement numérique","Gestion des courriers"],["Gouvernement numérique","Gestion des dossiers des citoyens"],["Gouvernement numérique","Création de formulaires administratifs"],["Gouvernement numérique","Gestion des archives publiques"],["Gouvernement numérique","Gestion des rendez-vous"],["Gouvernement numérique","Publication d'informations institutionnelles"],["Gouvernement numérique","Création de plateformes de consultation"],["Gouvernement numérique","Gestion des services en ligne"],["Gouvernement numérique","Création de tableaux de bord administratifs"],["Gouvernement numérique","Gestion des ressources institutionnelles"],["Gouvernement numérique","Gestion des équipements publics"],["Gouvernement numérique","Digitalisation des processus administratifs"],["Gouvernement numérique","Assistance informatique aux administrations"],["Gouvernement numérique","Formation des agents"],["Gouvernement numérique","Sécurisation des systèmes institutionnels"],["Gouvernement numérique","Documentation des procédures"],["Gouvernement numérique","Conseil en modernisation numérique"],["SIG","Collecte de coordonnées GPS"],["SIG","Création de cartes numériques"],["SIG","Cartographie des infrastructures"],["SIG","Cartographie des parcelles"],["SIG","Cartographie agricole"],["SIG","Cartographie des établissements"],["SIG","Cartographie des routes"],["SIG","Cartographie des ressources naturelles"],["SIG","Cartographie des zones d'intervention"],["SIG","Cartographie des risques"],["SIG","Création de cartes thématiques"],["SIG","Géolocalisation des équipements"],["SIG","Analyse spatiale"],["SIG","Traitement des données géographiques"],["SIG","Création de bases de données géographiques"],["SIG","Cartographie avec QGIS"],["SIG","Cartographie avec ArcGIS"],["SIG","Production de cartes professionnelles"],["SIG","Intégration de cartes dans les sites Web"],["SIG","Formation aux systèmes d'information géographique"],["IoT","Installation de capteurs connectés"],["IoT","Suivi de température"],["IoT","Suivi de l'humidité"],["IoT","Surveillance des équipements"],["IoT","Gestion des dispositifs connectés"],["IoT","Automatisation des installations"],["IoT","Systèmes de surveillance à distance"],["IoT","Gestion de capteurs agricoles"],["IoT","Suivi des paramètres environnementaux"],["IoT","Suivi des consommations énergétiques"],["IoT","Domotique"],["IoT","Gestion intelligente de l'éclairage"],["IoT","Surveillance des installations"],["IoT","Transmission de données par capteurs"],["IoT","Création de tableaux de bord IoT"],["IoT","Intégration de systèmes connectés"],["IoT","Prototypage électronique"],["IoT","Programmation de microcontrôleurs"],["IoT","Tests de dispositifs connectés"],["IoT","Maintenance des solutions IoT"],["Robotique","Initiation à la robotique"],["Robotique","Programmation de robots éducatifs"],["Robotique","Prototypage robotique"],["Robotique","Programmation de microcontrôleurs"],["Robotique","Conception de systèmes automatisés"],["Robotique","Automatisation de tâches simples"],["Robotique","Contrôle de moteurs"],["Robotique","Commande de capteurs"],["Robotique","Développement de systèmes embarqués"],["Robotique","Conception de maquettes électroniques"],["Robotique","Simulation de systèmes"],["Robotique","Programmation de cartes électroniques"],["Robotique","Maintenance de prototypes"],["Robotique","Formation à la robotique"],["Robotique","Démonstrations pédagogiques"],["Robotique","Intégration de capteurs"],["Robotique","Gestion des actionneurs"],["Robotique","Projets de robotique éducative"],["Robotique","Documentation technique"],["Robotique","Conseil en automatisation"],["Blockchain","Initiation à la blockchain"],["Blockchain","Compréhension des registres distribués"],["Blockchain","Étude des cas d'utilisation"],["Blockchain","Conception de prototypes blockchain"],["Blockchain","Développement de contrats intelligents"],["Blockchain","Étude des systèmes de traçabilité"],["Blockchain","Vérification de l'intégrité des données"],["Blockchain","Gestion de registres numériques"],["Blockchain","Étude des identités numériques"],["Blockchain","Analyse des architectures décentralisées"],["Blockchain","Audit technique de contrats intelligents"],["Blockchain","Documentation de solutions blockchain"],["Blockchain","Formation aux technologies décentralisées"],["Blockchain","Étude des risques et limites"],["Blockchain","Conseil en expérimentation blockchain"],["Drones","Prise de vues aériennes"],["Drones","Photographie aérienne"],["Drones","Vidéographie aérienne"],["Drones","Cartographie par drone"],["Drones","Inspection visuelle d'infrastructures"],["Drones","Suivi de chantiers"],["Drones","Suivi de parcelles agricoles"],["Drones","Observation de sites"],["Drones","Modélisation de terrain"],["Drones","Production d'orthophotos"],["Drones","Collecte d'images géolocalisées"],["Drones","Traitement de données aériennes"],["Drones","Création de rapports visuels"],["Drones","Documentation de projets"],["Drones","Formation à l'utilisation responsable des drones"],["Vidéosurveillance","Installation de caméras IP"],["Vidéosurveillance","Installation de caméras analogiques"],["Vidéosurveillance","Configuration des enregistreurs DVR"],["Vidéosurveillance","Configuration des enregistreurs NVR"],["Vidéosurveillance","Installation de systèmes de surveillance"],["Vidéosurveillance","Configuration de la visualisation à distance"],["Vidéosurveillance","Installation de détecteurs"],["Vidéosurveillance","Installation de systèmes d'alarme"],["Vidéosurveillance","Contrôle d'accès électronique"],["Vidéosurveillance","Gestion des badges"],["Vidéosurveillance","Installation de systèmes d'interphone"],["Vidéosurveillance","Installation de dispositifs de contrôle"],["Vidéosurveillance","Maintenance des caméras"],["Vidéosurveillance","Diagnostic des problèmes de surveillance"],["Vidéosurveillance","Configuration des systèmes de stockage vidéo"],["Vidéosurveillance","Gestion des utilisateurs autorisés"],["Vidéosurveillance","Sécurisation des équipements"],["Vidéosurveillance","Documentation des installations"],["Vidéosurveillance","Formation des utilisateurs"],["Vidéosurveillance","Contrats de maintenance"],["GED","Numérisation de documents"],["GED","Classement électronique"],["GED","Indexation des fichiers"],["GED","Gestion des archives numériques"],["GED","Création de bibliothèques documentaires"],["GED","Gestion des versions de documents"],["GED","Recherche documentaire"],["GED","Gestion des droits d'accès"],["GED","Organisation des dossiers"],["GED","Gestion des documents administratifs"],["GED","Gestion des contrats"],["GED","Gestion des factures"],["GED","Gestion des rapports"],["GED","Archivage sécurisé"],["GED","Conservation des documents"],["GED","Gestion des flux de validation"],["GED","Circulation électronique des documents"],["GED","Création de systèmes GED"],["GED","Migration des archives"],["GED","Formation à la gestion documentaire"],["Sauvegarde","Sauvegarde des ordinateurs"],["Sauvegarde","Sauvegarde des serveurs"],["Sauvegarde","Sauvegarde des bases de données"],["Sauvegarde","Sauvegarde des documents administratifs"],["Sauvegarde","Sauvegarde des photos et vidéos"],["Sauvegarde","Sauvegarde sur disques externes"],["Sauvegarde","Sauvegarde cloud"],["Sauvegarde","Planification des sauvegardes"],["Sauvegarde","Vérification de l'intégrité des copies"],["Sauvegarde","Restauration des fichiers"],["Sauvegarde","Récupération de données dans les limites techniques"],["Sauvegarde","Gestion des archives"],["Sauvegarde","Plan de continuité informatique"],["Sauvegarde","Plan de reprise après incident"],["Sauvegarde","Gestion des supports de stockage"],["Sauvegarde","Protection contre la perte de données"],["Sauvegarde","Documentation des procédures"],["Sauvegarde","Tests de restauration"],["Sauvegarde","Gestion des copies de sécurité"],["Sauvegarde","Conseil en continuité d'activité"],["Audit et assistance","Diagnostic informatique"],["Audit et assistance","Audit du parc informatique"],["Audit et assistance","Audit des logiciels"],["Audit et assistance","Audit des réseaux"],["Audit et assistance","Audit de sécurité"],["Audit et assistance","Audit des systèmes"],["Audit et assistance","Conseil en acquisition de matériel"],["Audit et assistance","Conseil en choix de logiciels"],["Audit et assistance","Étude des besoins informatiques"],["Audit et assistance","Élaboration de cahiers des charges"],["Audit et assistance","Planification des infrastructures"],["Audit et assistance","Assistance à la mise en œuvre"],["Audit et assistance","Assistance technique à distance"],["Audit et assistance","Assistance sur site"],["Audit et assistance","Support aux utilisateurs"],["Audit et assistance","Gestion des tickets d'incidents"],["Audit et assistance","Formation des utilisateurs"],["Audit et assistance","Rédaction de rapports techniques"],["Audit et assistance","Élaboration de recommandations"],["Audit et assistance","Suivi des améliorations"],["Formation","Initiation à l'informatique"],["Formation","Découverte de l'ordinateur"],["Formation","Utilisation de Windows"],["Formation","Gestion des fichiers"],["Formation","Navigation Internet"],["Formation","Utilisation du courrier électronique"],["Formation","Sécurité informatique de base"],["Formation","Utilisation du smartphone"],["Formation","Culture numérique"],["Formation","Bonnes pratiques numériques"],["Formation","Formation Microsoft Word"],["Formation","Formation Microsoft Excel"],["Formation","Formation Microsoft PowerPoint"],["Formation","Formation Microsoft Access"],["Formation","Formation aux outils PDF"],["Formation","Formation en secrétariat numérique"],["Formation","Formation en gestion administrative"],["Formation","Formation en comptabilité informatisée"],["Formation","Formation aux tableaux de bord"],["Formation","Formation à la productivité bureautique"],["Formation","Maintenance informatique"],["Formation","Dépannage informatique"],["Formation","Installation des systèmes"],["Formation","Réseaux informatiques"],["Formation","Administration système"],["Formation","Cybersécurité"],["Formation","Gestion des serveurs"],["Formation","Développement Web"],["Formation","Programmation informatique"],["Formation","Gestion des bases de données"],["Formation","Infographie"],["Formation","Design graphique"],["Formation","Photoshop"],["Formation","Illustrator"],["Formation","CorelDRAW"],["Formation","Canva"],["Formation","Montage vidéo"],["Formation","Photographie numérique"],["Formation","Motion design"],["Formation","Création de contenus numériques"],["Formation","Intelligence artificielle"],["Formation","Ingénierie des prompts"],["Formation","Automatisation numérique"],["Formation","Analyse de données"],["Formation","Marketing digital"],["Formation","Gestion des réseaux sociaux"],["Formation","Création de sites Internet"],["Formation","Commerce électronique"],["Formation","Cartographie numérique"],["Formation","Internet des objets"],["DevOps","Gestion de versions avec Git"],["DevOps","Organisation des dépôts de code"],["DevOps","Automatisation des tests"],["DevOps","Intégration continue"],["DevOps","Déploiement continu"],["DevOps","Gestion des environnements logiciels"],["DevOps","Conteneurisation"],["DevOps","Gestion de conteneurs"],["DevOps","Orchestration de services"],["DevOps","Surveillance des applications"],["DevOps","Gestion des journaux"],["DevOps","Automatisation des déploiements"],["DevOps","Gestion des configurations"],["DevOps","Tests de performance"],["DevOps","Documentation technique"],["Accessibilité","Audit d'accessibilité des sites Web"],["Accessibilité","Amélioration de la lisibilité"],["Accessibilité","Contraste des couleurs"],["Accessibilité","Navigation au clavier"],["Accessibilité","Compatibilité avec les lecteurs d'écran"],["Accessibilité","Structuration accessible des documents"],["Accessibilité","Sous-titrage des vidéos"],["Accessibilité","Transcription des contenus audio"],["Accessibilité","Adaptation des interfaces"],["Accessibilité","Sensibilisation à l'inclusion numérique"],["Services mobiles","Configuration de smartphones"],["Services mobiles","Installation d'applications"],["Services mobiles","Gestion des comptes mobiles"],["Services mobiles","Configuration des e-mails mobiles"],["Services mobiles","Transfert de données"],["Services mobiles","Sauvegarde des contacts"],["Services mobiles","Configuration de la sécurité mobile"],["Services mobiles","Gestion des autorisations des applications"],["Services mobiles","Optimisation du stockage"],["Services mobiles","Assistance aux utilisateurs Android"],["Services mobiles","Configuration de la synchronisation"],["Services mobiles","Gestion des fichiers mobiles"],["Services mobiles","Assistance aux outils de communication"],["Services mobiles","Formation à l'utilisation des smartphones"],["Services mobiles","Maintenance logicielle des appareils"],["Identité institutionnelle","Création d'identités visuelles d'entreprises"],["Identité institutionnelle","Création d'identités visuelles d'ONG"],["Identité institutionnelle","Création d'identités visuelles d'écoles"],["Identité institutionnelle","Création d'identités visuelles de projets"],["Identité institutionnelle","Création de chartes institutionnelles"],["Identité institutionnelle","Création de modèles de rapports"],["Identité institutionnelle","Création de modèles de présentations"],["Identité institutionnelle","Création de dossiers de presse"],["Identité institutionnelle","Création de supports événementiels"],["Identité institutionnelle","Harmonisation des documents de communication"],["Identité institutionnelle","Création de signatures électroniques"],["Identité institutionnelle","Création de modèles de correspondance"],["Identité institutionnelle","Conception de supports de sensibilisation"],["Identité institutionnelle","Création de supports de campagne"],["Identité institutionnelle","Conseil en image institutionnelle"],["Digitalisation des processus","Étude des processus existants"],["Digitalisation des processus","Cartographie des procédures"],["Digitalisation des processus","Identification des tâches répétitives"],["Digitalisation des processus","Définition des besoins fonctionnels"],["Digitalisation des processus","Création de workflows numériques"],["Digitalisation des processus","Développement de formulaires électroniques"],["Digitalisation des processus","Gestion des validations"],["Digitalisation des processus","Gestion des autorisations"],["Digitalisation des processus","Automatisation des notifications"],["Digitalisation des processus","Centralisation des données"],["Digitalisation des processus","Création de tableaux de bord opérationnels"],["Digitalisation des processus","Déploiement des solutions"],["Digitalisation des processus","Formation des utilisateurs"],["Digitalisation des processus","Suivi des processus"],["Digitalisation des processus","Amélioration continue"],["Digitalisation des processus","Informatique générale — services informatiques"],["Digitalisation des processus","Maintenance — réparation et dépannage"],["Digitalisation des processus","Systèmes — systèmes d'exploitation"],["Digitalisation des processus","Cybersécurité — protection numérique"],["Digitalisation des processus","Réseaux — infrastructure et connectivité"],["Digitalisation des processus","Serveurs — administration système"],["Digitalisation des processus","Bureautique — productivité professionnelle"],["Digitalisation des processus","Secrétariat numérique — gestion administrative"],["Digitalisation des processus","Comptabilité numérique — gestion financière"],["Digitalisation des processus","Internet — connectivité et services en ligne"],["Digitalisation des processus","Services Web — présence sur Internet"],["Digitalisation des processus","Programmation — développement logiciel"],["Digitalisation des processus","Applications mobiles — solutions Android et iOS"],["Digitalisation des processus","Cloud — hébergement et stockage"],["Digitalisation des processus","Communication numérique — messagerie et collaboration"],["Digitalisation des processus","Intelligence artificielle — assistants et solutions IA"],["Digitalisation des processus","Automatisation — workflows numériques"],["Digitalisation des processus","Data science — analyse des données"],["Digitalisation des processus","Bases de données — gestion de l'information"],["Digitalisation des processus","Infographie — design graphique"],["Digitalisation des processus","UI/UX — design des interfaces"],["Digitalisation des processus","Photographie — production photographique"],["Digitalisation des processus","Audiovisuel — production vidéo"],["Digitalisation des processus","Motion design — animation numérique"],["Digitalisation des processus","3D et réalité immersive — modélisation et visualisation"],["Digitalisation des processus","Marketing digital — publicité numérique"],["Digitalisation des processus","Réseaux sociaux — community management"],["Digitalisation des processus","Création de contenus — production éditoriale"],["Digitalisation des processus","SEO — référencement Web"],["Digitalisation des processus","E-commerce — vente en ligne"],["Digitalisation des processus","Gestion d'entreprise — logiciels métiers"],["Digitalisation des processus","ERP et CRM — gestion intégrée et clients"],["Digitalisation des processus","Fintech — solutions financières"],["Digitalisation des processus","Transformation digitale — modernisation des organisations"],["Digitalisation des processus","EdTech — solutions éducatives"],["Digitalisation des processus","HealthTech — solutions sanitaires"],["Digitalisation des processus","AgriTech — solutions agricoles"],["Digitalisation des processus","Élevage numérique — gestion des exploitations"],["Digitalisation des processus","ONG et projets — gestion et suivi des projets"],["Digitalisation des processus","Gouvernement numérique — services institutionnels"],["Digitalisation des processus","SIG — cartographie numérique"],["Digitalisation des processus","IoT — objets connectés"],["Digitalisation des processus","Robotique — systèmes automatisés"],["Digitalisation des processus","Blockchain — technologies décentralisées"],["Digitalisation des processus","Drones — imagerie aérienne"],["Digitalisation des processus","Vidéosurveillance — sécurité électronique"],["Digitalisation des processus","GED — gestion documentaire"],["Digitalisation des processus","Sauvegarde — continuité numérique"],["Digitalisation des processus","Audit et assistance — conseil informatique"],["Digitalisation des processus","Formation — enseignement numérique"],["Digitalisation des processus","DevOps — ingénierie logicielle"],["Digitalisation des processus","Accessibilité — inclusion numérique"],["Digitalisation des processus","Services mobiles — téléphonie numérique"],["Digitalisation des processus","Identité institutionnelle — communication visuelle"],["Digitalisation des processus","Digitalisation des processus — transformation opérationnelle"],["Digitalisation des processus","**RAMS COD – IT Services :** maintenance, dépannage, réseaux, systèmes, cybersécurité et assistance"],["Digitalisation des processus","**RAMS COD – Digital Solutions :** développement Web, applications, logiciels, cloud, automatisation et bases"],["Digitalisation des processus","**RAMS COD – Creative Studio :** infographie, identité visuelle, photographie, vidéo, animation et design"],["Digitalisation des processus","**RAMS COD – AI & Innovation :** intelligence artificielle, analyse des données, solutions intelligentes et"],["Digitalisation des processus","**RAMS COD – Professional Training & Consulting :** formations, audits, accompagnement, conseil et"],["BTP et hydraulique","AutoCAD : dessin technique 2D et 3D"],["BTP et hydraulique","AutoCAD Architecture : conception architecturale"],["BTP et hydraulique","AutoCAD Civil 3D : conception routière et génie civil"],["BTP et hydraulique","Autodesk Revit : modélisation des bâtiments (BIM)"],["BTP et hydraulique","Archicad : conception architecturale et modélisation 3D"],["BTP et hydraulique","SketchUp Pro : modélisation et visualisation 3D"],["BTP et hydraulique","Allplan : conception et ingénierie des bâtiments"],["BTP et hydraulique","Tekla Structures : modélisation des structures métalliques et en béton armé"],["BTP et hydraulique","Advance Steel : conception des charpentes métalliques"],["BTP et hydraulique","Robot Structural Analysis : calcul des structures"],["BTP et hydraulique","ETABS : analyse et calcul des bâtiments"],["BTP et hydraulique","SAP2000 : calcul des structures complexes"],["BTP et hydraulique","SAFE : dimensionnement des fondations et des dalles"],["BTP et hydraulique","STAAD.Pro : calcul et analyse des structures"],["BTP et hydraulique","CYPECAD : calcul et dimensionnement des bâtiments"],["BTP et hydraulique","PLAXIS : calcul géotechnique et mécanique des sols"],["BTP et hydraulique","GEO5 : études géotechniques et dimensionnement des fondations"],["BTP et hydraulique","Microsoft Project : planification des travaux"],["BTP et hydraulique","Primavera P6 : gestion des grands projets"],["BTP et hydraulique","Procore : gestion numérique des chantiers"],["BTP et hydraulique","Autodesk Construction Cloud : coordination des projets"],["BTP et hydraulique","Fieldwire : suivi des équipes sur chantier"],["BTP et hydraulique","PlanRadar : gestion des inspections et des réserves"],["BTP et hydraulique","Buildertrend : gestion des projets de construction"],["BTP et hydraulique","CostX : métrés et estimation des coûts"],["BTP et hydraulique","Sage Batigest : gestion commerciale et devis BTP"],["BTP et hydraulique","ArcGIS : systèmes d'information géographique"],["BTP et hydraulique","QGIS : cartographie et analyse géographique"],["BTP et hydraulique","Global Mapper : traitement des données géospatiales"],["BTP et hydraulique","Trimble Business Center : traitement des levés topographiques"],["BTP et hydraulique","Leica Infinity : traitement des données topographiques"],["BTP et hydraulique","Pix4D : photogrammétrie par drone"],["BTP et hydraulique","Agisoft Metashape : modélisation 3D à partir d'images aériennes"],["BTP et hydraulique","Surfer : cartographie et modélisation des surfaces"],["BTP et hydraulique","EPANET : simulation des réseaux de distribution d'eau"],["BTP et hydraulique","WaterGEMS : conception et gestion des réseaux d'eau"],["BTP et hydraulique","InfoWater Pro : modélisation des réseaux d'eau potable"],["BTP et hydraulique","Bentley OpenFlows : analyse et optimisation hydraulique"],["BTP et hydraulique","InfoWorks WS Pro : simulation et gestion des réseaux d'eau"],["BTP et hydraulique","AFT Fathom : calcul des réseaux hydrauliques sous pression"],["BTP et hydraulique","EPA SWMM : simulation des réseaux d'assainissement et des eaux pluviales"],["BTP et hydraulique","SewerGEMS : conception des réseaux d'assainissement"],["BTP et hydraulique","InfoWorks ICM : modélisation des réseaux d'assainissement et des inondations"],["BTP et hydraulique","HEC-RAS : simulation des écoulements et des inondations"],["BTP et hydraulique","HEC-HMS : modélisation hydrologique des bassins versants"],["BTP et hydraulique","AutoCAD Civil 3D : conception des réseaux de drainage"],["BTP et hydraulique","HEC-RAS : analyse des cours d'eau et des zones inondables"],["BTP et hydraulique","HEC-HMS : simulation des précipitations et des ruissellements"],["BTP et hydraulique","MIKE 11 : modélisation des écoulements fluviaux"],["BTP et hydraulique","MIKE 21 : modélisation hydraulique en deux dimensions"],["BTP et hydraulique","SWAT+ : modélisation hydrologique des bassins versants"],["BTP et hydraulique","Iber : simulation des écoulements à surface libre"],["BTP et hydraulique","MODFLOW : simulation des eaux souterraines"],["BTP et hydraulique","AQTESOLV : analyse des essais de pompage"],["BTP et hydraulique","Visual MODFLOW Flex : modélisation des aquifères"],["BTP et hydraulique","RockWorks : modélisation géologique et hydrogéologique"],["BTP et hydraulique","QGIS : cartographie hydrogéologique"],["BTP et hydraulique","Surfer : cartographie et modélisation des surfaces"],["BTP et hydraulique","IrriPro : conception des systèmes d'irrigation"],["BTP et hydraulique","EPANET : simulation des réseaux d'irrigation sous pression"],["BTP et hydraulique","CROPWAT : calcul des besoins en eau des cultures"],["BTP et hydraulique","AquaCrop : simulation des rendements agricoles et des besoins hydriques"],["BTP et hydraulique","FAO ETo Calculator : calcul de l'évapotranspiration de référence"],["BTP et hydraulique","Automatisation des pompes immergées"],["BTP et hydraulique","Démarrage et arrêt automatique des pompes"],["BTP et hydraulique","Gestion alternée de plusieurs pompes"],["BTP et hydraulique","Régulation automatique de la pression"],["BTP et hydraulique","Contrôle automatique du niveau des réservoirs"],["BTP et hydraulique","Protection contre la marche à sec"],["BTP et hydraulique","Variation de vitesse des moteurs"],["BTP et hydraulique","Automatisation des stations de relevage"],["BTP et hydraulique","Gestion automatique des stations de traitement d'eau"],["BTP et hydraulique","Contrôle intelligent des systèmes de pompage solaire"],["BTP et hydraulique","Siemens SIMATIC S7-1200 et S7-1500"],["BTP et hydraulique","Schneider Electric Modicon"],["BTP et hydraulique","Allen-Bradley / Rockwell Automation"],["BTP et hydraulique","Omron PLC"],["BTP et hydraulique","Delta PLC"],["BTP et hydraulique","Programmation et configuration des automates"],["BTP et hydraulique","Installation et maintenance des armoires électriques"],["BTP et hydraulique","Commande automatique des installations hydrauliques"],["BTP et hydraulique","Programmation des systèmes de contrôle industriel"],["BTP et hydraulique","Siemens WinCC"],["BTP et hydraulique","Schneider EcoStruxure"],["BTP et hydraulique","AVEVA System Platform"],["BTP et hydraulique","Ignition SCADA"],["BTP et hydraulique","FactoryTalk View"],["BTP et hydraulique","VTScada"],["BTP et hydraulique","Supervision à distance des installations"],["BTP et hydraulique","Historisation des données"],["BTP et hydraulique","Alarmes et notifications automatiques"],["BTP et hydraulique","Tableaux de bord de contrôle"],["BTP et hydraulique","Surveillance des stations de pompage et de traitement d'eau"],["BTP et hydraulique","Capteurs de pression"],["BTP et hydraulique","Capteurs de niveau"],["BTP et hydraulique","Débitmètres électromagnétiques"],["BTP et hydraulique","Débitmètres ultrasoniques"],["BTP et hydraulique","Capteurs de température"],["BTP et hydraulique","Sondes de qualité de l'eau"],["BTP et hydraulique","Détecteurs de fuite"],["BTP et hydraulique","Transmetteurs de pression"],["BTP et hydraulique","Compteurs d'eau intelligents"],["BTP et hydraulique","Capteurs de surveillance des installations"],["BTP et hydraulique","Gestion technique centralisée des bâtiments (GTC)"],["BTP et hydraulique","Gestion technique du bâtiment (GTB)"],["BTP et hydraulique","Automatisation de l'éclairage"],["BTP et hydraulique","Gestion automatique de la climatisation"],["BTP et hydraulique","Contrôle d'accès intelligent"],["BTP et hydraulique","Systèmes de vidéosurveillance IP"],["BTP et hydraulique","Détection automatique des incendies"],["BTP et hydraulique","Automatisation des groupes électrogènes"],["BTP et hydraulique","Gestion intelligente de l'énergie"],["BTP et hydraulique","Domotique et bâtiments connectés"],["BTP et hydraulique","Solutions KNX"],["BTP et hydraulique","Solutions BACnet"],["BTP et hydraulique","Solutions Modbus"],["BTP et hydraulique","Systèmes de monitoring énergétique"],["BTP et hydraulique","Gestion automatisée des équipements techniques des bâtiments"],["BTP et hydraulique","Développement d'applications de suivi des chantiers"],["BTP et hydraulique","Applications de gestion des travaux"],["BTP et hydraulique","Applications de calcul des métrés"],["BTP et hydraulique","Applications de gestion des devis et factures"],["BTP et hydraulique","Applications de suivi des stocks de matériaux de construction"],["BTP et hydraulique","Applications de suivi des forages"],["BTP et hydraulique","Applications de gestion des abonnés d'eau"],["BTP et hydraulique","Applications de facturation de la consommation d'eau"],["BTP et hydraulique","Applications de détection des fuites"],["BTP et hydraulique","Applications de relevé des compteurs intelligents"],["BTP et hydraulique","Applications de maintenance préventive"],["BTP et hydraulique","Applications de géolocalisation des infrastructures"],["BTP et hydraulique","Applications de gestion des interventions techniques"],["BTP et hydraulique","Plateformes numériques de gestion des projets BTP"],["BTP et hydraulique","Plateformes de suivi et de contrôle des réseaux hydrauliques"],["BTP et hydraulique","Développement de logiciels de gestion des entreprises BTP"],["BTP et hydraulique","Développement de logiciels de gestion des projets de construction"],["BTP et hydraulique","Développement de logiciels de gestion des réseaux d'eau"],["BTP et hydraulique","Développement de plateformes de facturation et de gestion des abonnés"],["BTP et hydraulique","Développement d'applications mobiles Android et iOS"],["BTP et hydraulique","Développement de logiciels ERP spécialisés BTP et hydraulique"],["BTP et hydraulique","Création de bases de données techniques"],["BTP et hydraulique","Développement de solutions de cartographie et de géolocalisation"],["BTP et hydraulique","Intégration des systèmes de gestion et de supervision"],["BTP et hydraulique","Développement de solutions IoT"],["BTP et hydraulique","Intégration de l'intelligence artificielle dans la maintenance prédictive"],["BTP et hydraulique","Automatisation des processus administratifs et techniques"],["BTP et hydraulique","Hébergement et maintenance des plateformes numériques"],["BTP et hydraulique","Installation de systèmes de télésurveillance des stations de pompage"],["BTP et hydraulique","Surveillance à distance des niveaux d'eau"],["BTP et hydraulique","Surveillance de la pression dans les canalisations"],["BTP et hydraulique","Contrôle à distance des pompes"],["BTP et hydraulique","Suivi automatique de la consommation d'eau"],["BTP et hydraulique","Détection intelligente des fuites"],["BTP et hydraulique","Transmission des données par GSM, GPRS, 4G et autres réseaux"],["BTP et hydraulique","Installation de passerelles IoT"],["BTP et hydraulique","Géolocalisation des équipements hydrauliques"],["BTP et hydraulique","Surveillance des installations solaires de pompage"],["BTP et hydraulique","Gestion intelligente des réservoirs et châteaux d'eau"],["BTP et hydraulique","Maintenance prédictive des équipements"],["BTP et hydraulique","Collecte et analyse des données techniques"],["BTP et hydraulique","Vente de logiciels informatiques spécialisés"],["BTP et hydraulique","Vente de licences logicielles"],["BTP et hydraulique","Distribution de solutions CAO, DAO et BIM"],["BTP et hydraulique","Distribution de logiciels de calcul et de dimensionnement"],["BTP et hydraulique","Vente de logiciels hydrauliques et hydrologiques"],["BTP et hydraulique","Vente de systèmes d'automatisation industrielle"],["BTP et hydraulique","Vente d'automates programmables et d'accessoires"],["BTP et hydraulique","Vente de capteurs et d'instruments de mesure"],["BTP et hydraulique","Vente de solutions de supervision et de contrôle"],["BTP et hydraulique","Études techniques assistées par ordinateur"],["BTP et hydraulique","Modélisation 2D et 3D"],["BTP et hydraulique","Modélisation des infrastructures en BIM"],["BTP et hydraulique","Calcul et dimensionnement des structures"],["BTP et hydraulique","Modélisation des réseaux hydrauliques"],["BTP et hydraulique","Études hydrologiques et hydrogéologiques"],["BTP et hydraulique","Études topographiques et cartographiques"],["BTP et hydraulique","Simulation des réseaux d'eau potable"],["BTP et hydraulique","Simulation des systèmes d'assainissement"],["BTP et hydraulique","Études de faisabilité technique"],["BTP et hydraulique","Installation de logiciels professionnels"],["BTP et hydraulique","Configuration des systèmes informatiques"],["BTP et hydraulique","Installation et programmation des automates"],["BTP et hydraulique","Installation des systèmes SCADA"],["BTP et hydraulique","Installation des capteurs et instruments de mesure"],["BTP et hydraulique","Intégration des systèmes de pompage automatisés"],["BTP et hydraulique","Installation des systèmes de télésurveillance"],["BTP et hydraulique","Intégration des solutions IoT"],["BTP et hydraulique","Mise en service des équipements automatisés"],["BTP et hydraulique","Formation en AutoCAD et Civil 3D"],["BTP et hydraulique","Formation en Revit et BIM"],["BTP et hydraulique","Formation en logiciels de calcul des structures"],["BTP et hydraulique","Formation en EPANET et WaterGEMS"],["BTP et hydraulique","Formation en HEC-RAS et HEC-HMS"],["BTP et hydraulique","Formation en programmation PLC"],["BTP et hydraulique","Formation en supervision SCADA"],["BTP et hydraulique","Formation en instrumentation industrielle"],["BTP et hydraulique","Formation en gestion numérique des chantiers"],["BTP et hydraulique","Assistance technique et accompagnement des utilisateurs"],["BTP et hydraulique","Maintenance des logiciels et systèmes informatiques"],["BTP et hydraulique","Mise à jour des licences et applications"],["BTP et hydraulique","Maintenance des automates programmables"],["BTP et hydraulique","Maintenance des systèmes SCADA"],["BTP et hydraulique","Maintenance des installations automatisées"],["BTP et hydraulique","Diagnostic des pannes"],["BTP et hydraulique","Maintenance préventive et corrective"],["BTP et hydraulique","Assistance technique à distance et sur site"]];
const STOP_MOTS = new Set('le la les un une des de du au aux et ou a en dans pour par sur avec sans ce cet cette ces son sa ses leur leurs qui que quoi dont est sont etre avoir plus moins tres tout tous toute toutes vos votre nos notre mon ma mes ton ta tes il elle ils elles on nous vous je tu se ne pas comme aussi mais si quand comment pourquoi quel quelle quels quelles peut pouvez pourrais voudrais besoin faire fait donne donner vers chez apres avant entre chaque autre autres meme ici la-bas'.split(' '));

function motsCles(texte) {
  return normTexte(texte).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/)
    .filter(function (m) { return m.length >= 4 && !STOP_MOTS.has(m); });
}
function normTexte(t) {
  return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function prestationsProches(texte) {
  var brut = normTexte(texte);
  if (/memoire vive|barrette|ram\b/.test(brut)) return 'Remplacement des barrettes RAM';
  var mots = motsCles(texte);
  if (!mots.length) return '';
  var scores = [], i;
  for (i = 0; i < PRESTATIONS_INDEX.length; i++) {
    var dom = normTexte(PRESTATIONS_INDEX[i][0]), pres = normTexte(PRESTATIONS_INDEX[i][1]);
    var sc = 0, j;
    for (j = 0; j < mots.length; j++) {
      var m = mots[j];
      var rp = new RegExp('(^|[^a-z0-9])' + m + '([^a-z0-9]|$)');
      if (rp.test(pres)) sc += 3;
      else if (pres.indexOf(m) > -1 && m.length >= 7) sc += 1;
      if (rp.test(dom)) sc += 2;
    }
    if (sc > 0) scores.push([sc, PRESTATIONS_INDEX[i][0], PRESTATIONS_INDEX[i][1]]);
  }
  scores.sort(function (a, b) { return b[0] - a[0]; });
  var vus = {}, out = [];
  for (i = 0; i < scores.length && out.length < 6; i++) {
    var cle = scores[i][2];
    if (vus[cle]) continue;
    vus[cle] = 1;
    out.push(scores[i][2]);
  }
  return out.join(' ; ');
}

async function appelModele(env, systeme, messages) {
  if (env.AI) {
    const modeles = ['@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3.1-8b-instruct-fast', '@cf/meta/llama-3.2-3b-instruct'];
    for (const m of modeles) {
      try {
        const r = await env.AI.run(m, { messages: [{ role: 'system', content: systeme }].concat(messages), max_tokens: 180 });
        if (r && r.response) return { texte: r.response, modele: 'workers-ai/' + m.split('/').pop() };
      } catch (e) {}
    }
  }
  if (env.GEMINI_KEY) {
    try {
      const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + env.GEMINI_KEY, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: systeme }] }, contents: messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })) })
      });
      const d = await r.json();
      const t = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].text;
      if (t) return { texte: t, modele: 'gemini-3.5-flash-lite' };
    } catch (e) {}
  }
  if (env.GROQ_KEY) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.GROQ_KEY },
        body: JSON.stringify({ model: 'openai/gpt-oss-120b', messages: [{ role: 'system', content: systeme }].concat(messages), max_tokens: 180 })
      });
      const d = await r.json();
      const t = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
      if (t) return { texte: t, modele: 'groq/gpt-oss-120b' };
    } catch (e) {}
  }
  return null;
}

async function contexte(env, texte) {
  if (!env.AI || !env.VECTORIZE) return '';
  try {
    const emb = await env.AI.run('@cf/baai/bge-m3', { text: [texte] });
    const vec = emb && emb.data && emb.data[0];
    if (!vec) return '';
    const res = await env.VECTORIZE.query(vec, { topK: 5, returnMetadata: 'none' });
    const ids = (res.matches || []).map((m) => m.id);
    if (!ids.length) return '';
    const q = 'SELECT text FROM kb_chunks WHERE id IN (' + ids.map(() => '?').join(',') + ')';
    const rows = await env.DB.prepare(q).bind(...ids).all();
    return (rows.results || []).map((r) => r.text).join('\n---\n').slice(0, 4000);
  } catch (e) { return ''; }
}


/* ==== Reponses deterministes catalogue (v12) ==== */
var PRESTATIONS_EXACTES = null;
function normExact(t) {
  return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2019\u2018\u0060\u00b4]/g, "'").replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}
function prestationExacte(texte) {
  if (!PRESTATIONS_EXACTES) {
    PRESTATIONS_EXACTES = Object.create(null);
    for (var i = 0; i < PRESTATIONS_INDEX.length; i++) {
      var nom = PRESTATIONS_INDEX[i][1];
      if (/\*\*/.test(nom)) continue;
      var cle = normExact(nom);
      if (cle && !(cle in PRESTATIONS_EXACTES)) PRESTATIONS_EXACTES[cle] = nom;
    }
  }
  var t = String(texte || '').trim().replace(/[.?!\s]+$/, '');
  var m = t.match(/^(?:est[- ]ce que vous proposez|proposez[- ]vous)\s*:?\s*(.+)$/i);
  if (!m) return null;
  return PRESTATIONS_EXACTES[normExact(m[1])] || null;
}
function prestationDirecte(texte) {
  var nom = prestationExacte(texte);
  if (!nom) return null;
  return 'Oui, je propose ce service : ' + nom + '. Vous souhaitez en savoir plus ?';
}
function retireContactNonDemande(texteClient, reponse) {
  var t = normTexte(texteClient);
  if (/\b(devis|prix|tarif|combien|cout|budget|facture|contact|telephone|whatsapp|appel|joindre|ecrire|email|mail|rendez|rdv|payer|paiement)\b/.test(t)) return reponse;
  if (!/(\+?243|0814|0856|whatsapp|ramsesbardettech@gmail|wa\.me|t\.me)/i.test(reponse)) return reponse;
  var parts = reponse.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [reponse];
  var gardees = parts.filter(function (p) { return !/(\+?243|0814|0856|whatsapp|ramsesbardettech@gmail|wa\.me|t\.me|@)/i.test(p); });
  if (!gardees.length) return reponse;
  var out = gardees.join(' ').replace(/\s+/g, ' ').trim();
  return out || reponse;
}

async function chat(env, request, origin) {
  const ip = request.headers.get('cf-connecting-ip') || '0.0.0.0';
  if (!(await limite(env, 'chat:' + ip, 30, 3600))) return json({ erreur: 'trop_de_requetes' }, 429, origin);
  const corps = await request.json().catch(() => null);
  if (!corps || !corps.message) return json({ erreur: 'message_manquant' }, 400, origin);
  const texte = propre(corps.message, 1200);
  if (texte.length < 1) return json({ erreur: 'message_vide' }, 400, origin);

  const E = globalThis.RamsCodEngine;
  const etat = corps.etat || {};
  let decision;
  try { decision = E.traiter(texte, etat); }
  catch (err) {
    return json({ reponse: 'Je ne parviens pas à répondre correctement pour l\'instant. Reformulez votre question ou réessayez dans un moment, je vous répondrai avec plaisir.', langue: 'fr', agent: 'agent.accueil', voie: 0, conversationId: corps.conversationId || null }, 200, origin);
  }
  const langue = decision.langue || 'fr';

  let convId = corps.conversationId;
  if (convId) {
    try {
      const connu = await env.DB.prepare('SELECT id FROM conversations WHERE id = ?').bind(convId).first();
      if (!connu) convId = null;
    } catch (e) { convId = null; }
  }
  if (!convId) {
    convId = crypto.randomUUID();
    const contactId = crypto.randomUUID();
    await env.DB.prepare('INSERT INTO contacts (id, channel, lang) VALUES (?, ?, ?)').bind(contactId, corps.channel || 'web', langue).run();
    await env.DB.prepare('INSERT INTO conversations (id, contact_id, channel, lang) VALUES (?, ?, ?, ?)').bind(convId, contactId, corps.channel || 'web', langue).run();
  }

  const dernier = await env.DB.prepare('SELECT COALESCE(MAX(seq),0) AS s FROM messages WHERE conversation_id = ?').bind(convId).first();
  const seq = (dernier ? dernier.s : 0) + 1;
  await env.DB.prepare('INSERT INTO messages (id, conversation_id, seq, role, content, lang) VALUES (?, ?, ?, ?, ?, ?)').bind(crypto.randomUUID(), convId, seq, 'client', texte, langue).run();

  // Voie 4 : transfert humain immediat, sans passer par le modele.
  if (decision.voie === 4) {
    await env.DB.prepare('INSERT INTO handoffs (id, conversation_id, reason, summary, requested_by) VALUES (?, ?, ?, ?, ?)').bind(crypto.randomUUID(), convId, (decision.handoff && decision.handoff.motif) || 'demande_humaine', (decision.resumeInterne || '').slice(0, 500), 'moteur').run();
    await env.DB.prepare('UPDATE conversations SET status = ?, updated_at = datetime(\'now\') WHERE id = ?').bind('handoff', convId).run();
    const msg = decision.consigneVoie && decision.consigneVoie.texte ? decision.consigneVoie.texte : 'Je transmets votre demande à un collègue. Vous pouvez aussi écrire au ' + IDENTITE.devis + '.';
    await env.DB.prepare('INSERT INTO messages (id, conversation_id, seq, role, content, lang) VALUES (?, ?, ?, ?, ?, ?)').bind(crypto.randomUUID(), convId, seq + 1, 'assistant', msg, langue).run();
    if (env.NOTIFY) await env.NOTIFY.send({ type: 'handoff', conversationId: convId, resume: decision.resumeInterne || '' });
    return json({ conversationId: convId, reponse: msg, langue, voie: 4, agent: decision.agent }, 200, origin);
  }

  const ctx = await contexte(env, texte);
  const agent = (decision.agent || '').replace('agent.', '');
  const ligne = await env.DB.prepare('SELECT name_fr, instructions FROM agents WHERE key = ? AND active = 1').bind(agent).first();
  const NOMS_LANGUE = { fr: 'français', en: 'anglais', sw: 'kiswahili', ln: 'lingala' };
  const systeme = [
    'Tu es l assistant officiel de Rams Cod Innovation.',
    'À une salutation simple, réponds comme une personne : bonjour et une question courte sur le besoin. Ne te présente pas, ne décris pas ta nature, ne dis jamais que tu n es pas humain.',
    'Horaires officiels : du lundi au samedi, de 07h30 a 17h30. Ferme le dimanche. Reponds-le directement, sans renvoyer au devis.',
    'Contacts officiels : devis +243 814 856 353, support +243 993 598 248, courriel ramsesbardettech@gmail.com. À ne citer que si la personne demande un contact, un devis ou un prix.',
    'Memoire : au plus 6 informations conservees 90 jours ; la personne peut ecrire oublie pour les effacer.',
    'Regle de longueur, prioritaire : deux phrases au maximum, 45 mots au plus. Pas de liste, pas de repetition de la question, pas de formule de politesse longue. Une seule question posee, et seulement si elle est indispensable.',
    'Réponds exclusivement en ' + (NOMS_LANGUE[langue] || 'français') + ', dans cette limite de deux phrases.',
    'Vouvoie toujours la personne. N ecris jamais tu, ton, ta, tes, te, toi.',
    'Respecte la casse du français : aucune majuscule aux pronoms vous, votre, vos, et aucune majuscule au milieu d\'une phrase.',
    'Parle à la première personne du singulier : je, mon équipe. N\'utilise jamais nous, notre société, nos services.',
    'Quand la question porte sur un service, nomme le service exact du catalogue, en reprenant ses mots, sans en inventer d\'autres et sans ajouter de parenthèses ni de nom de domaine après le service.',
    'Quand la personne demande seulement si un service existe, réponds oui en nommant ce service exact, puis pose une question courte : n ajoute ni numéro, ni courriel, ni mention de devis.',
    'Écris dans la langue de ta réponse, avec une orthographe correcte et tous les accents si tu réponds en français. Ne donne jamais de prix, de délai, d\'adresse ni de disponibilité.',
    (function () { var pr = prestationsProches(texte); return pr ? 'Prestations du catalogue les plus proches de la demande, a reprendre mot pour mot et sans en inventer d autres : ' + pr + '.' : ''; })(),
    ligne ? 'Role : ' + ligne.name_fr + '. ' + ligne.instructions : '',
    ctx ? 'Extraits de la base de connaissances :\n' + ctx : '',
    'Dernière consigne, prioritaire sur toutes les autres : rédige la réponse entièrement en ' + (NOMS_LANGUE[langue] || 'français') + ', sans mélanger deux langues.'
  ].filter(Boolean).join('\n');

  const hist = await env.DB.prepare('SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY seq DESC LIMIT 11').bind(convId).all();
  const messages = (hist.results || []).reverse().map((m) => ({ role: m.role === 'client' ? 'user' : 'assistant', content: m.content }));

  const directe = prestationDirecte(texte);
  const res = directe ? { texte: directe, modele: 'catalogue' } : await appelModele(env, systeme, messages);
  // Correction déterministe de la casse initiale.
  let reponse = res ? res.texte.trim() : reponseSure(langue);
  reponse = reponse.replace(/^([a-zà-öø-ÿ])/, function (c) { return c.toUpperCase(); });
  if (!directe) reponse = retireContactNonDemande(texte, reponse);
  if (!garde(reponse)) reponse = reponseSure(langue);

  await env.DB.prepare('INSERT INTO messages (id, conversation_id, seq, role, content, lang, agent_key, model) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(crypto.randomUUID(), convId, seq + 1, 'assistant', reponse, langue, agent, res ? res.modele : 'aucun').run();
  await env.DB.prepare('UPDATE conversations SET updated_at = datetime(\'now\'), channel = COALESCE(channel, ?) WHERE id = ?').bind(corps.channel || 'web', convId).run();

  return json({ conversationId: convId, reponse, langue, voie: decision.voie, agent: decision.agent, modele: res ? res.modele : null }, 200, origin);
}

async function devis(env, request, origin) {
  const ip = request.headers.get('cf-connecting-ip') || '0.0.0.0';
  if (!(await limite(env, 'devis:' + ip, 5, 3600))) return json({ erreur: 'trop_de_requetes' }, 429, origin);
  const c = await request.json().catch(() => null);
  if (!c) return json({ erreur: 'corps_invalide' }, 400, origin);
  if (!(await turnstile(env, c.turnstile, ip))) return json({ erreur: 'verification_requise' }, 403, origin);
  const nom = propre(c.nom, 120), tel = propre(c.telephone, 40), mail = propre(c.email, 160), service = propre(c.service, 120), desc = propre(c.description, 2000);
  if (!nom || !tel || !service) return json({ erreur: 'champs_manquants' }, 400, origin);

  const contactId = crypto.randomUUID();
  await env.DB.prepare('INSERT INTO contacts (id, channel, name, phone, email, lang) VALUES (?, ?, ?, ?, ?, ?)').bind(contactId, 'web', nom, tel, mail || null, propre(c.langue, 2) || 'fr').run();
  const id = crypto.randomUUID();
  const reference = ref();
  await env.DB.prepare('INSERT INTO quotes (id, ref, contact_id, service, description, urgency, status) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, reference, contactId, service, desc, propre(c.urgence, 60), 'draft').run();
  await env.DB.prepare('INSERT INTO leads (id, contact_id, need, sector, budget_band, deadline, stage, source) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(crypto.randomUUID(), contactId, desc, service, propre(c.budget, 60), propre(c.delai, 60), 'qualified', 'site').run();
  if (env.NOTIFY) await env.NOTIFY.send({ type: 'devis', ref: reference, nom, tel, service });
  await env.DB.prepare('INSERT INTO audit_log (actor_type, action, target, meta_json) VALUES (?, ?, ?, ?)').bind('visiteur', 'devis_cree', reference, JSON.stringify({ nom, service })).run();

  return json({ ok: true, ref: reference, whatsapp: IDENTITE.devisIntl }, 200, origin);
}


async function installation(env, request, origin) {
  if (!env.SETUP_TOKEN) return json({ erreur: 'installation_desactivee' }, 403, origin);
  const c = await request.json().catch(() => null);
  if (!c || c.jeton !== env.SETUP_TOKEN) return json({ erreur: 'jeton_invalide' }, 403, origin);
  const deja = await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first();
  if (deja && deja.n > 0) return json({ erreur: 'deja_installe' }, 409, origin);
  const email = propre(c.email, 160).toLowerCase();
  const mdp = String(c.password || '');
  if (email.length < 5 || mdp.length < 10) return json({ erreur: 'email_ou_mot_de_passe_faible' }, 400, origin);
  const sel = crypto.randomUUID();
  const h = await hashPassword(mdp, sel);
  const id = crypto.randomUUID();
  await env.DB.prepare('INSERT INTO users (id, email, password_hash, password_salt, role, display_name) VALUES (?, ?, ?, ?, ?, ?)').bind(id, email, h, sel, 'owner', propre(c.nom, 80)).run();
  await env.DB.prepare('INSERT INTO audit_log (actor_type, action, target) VALUES (?, ?, ?)').bind('systeme', 'compte_proprietaire_cree', email).run();
  return json({ ok: true, email: email }, 200, origin);
}

async function connexion(env, request, origin) {
  const ip = request.headers.get('cf-connecting-ip') || '0.0.0.0';
  if (!(await limite(env, 'login:' + ip, 8, 900))) return json({ erreur: 'trop_de_requetes' }, 429, origin);
  const c = await request.json().catch(() => null);
  if (!c || !c.email || !c.password) return json({ erreur: 'champs_manquants' }, 400, origin);
  const u = await env.DB.prepare('SELECT id, password_hash, password_salt, role FROM users WHERE email = ? AND active = 1').bind(propre(c.email, 160).toLowerCase()).first();
  if (!u) return json({ erreur: 'identifiants_invalides' }, 401, origin);
  const h = await hashPassword(String(c.password), u.password_salt);
  if (h !== u.password_hash) return json({ erreur: 'identifiants_invalides' }, 401, origin);
  const brut = crypto.randomUUID() + crypto.randomUUID();
  const exp = new Date(Date.now() + 12 * 3600 * 1000).toISOString();
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, ip, expires_at) VALUES (?, ?, ?, ?)').bind(await sha256(brut), u.id, ip, exp).run();
  await env.DB.prepare('UPDATE users SET last_login_at = datetime(\'now\') WHERE id = ?').bind(u.id).run();
  return json({ token: brut, role: u.role, expire: exp }, 200, origin);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('origin') || '';
    if (request.method === 'OPTIONS') return json({}, 200, origin);
    if (url.pathname === '/api/health') return json({ ok: true, service: 'rams-cod', date: new Date().toISOString() }, 200, origin);
    if (url.pathname === '/api/chat' && request.method === 'POST') return chat(env, request, origin);
    if (url.pathname === '/api/devis' && request.method === 'POST') return devis(env, request, origin);
    if (url.pathname === '/api/admin/login' && request.method === 'POST') return connexion(env, request, origin);
    if (url.pathname === '/api/admin/setup' && request.method === 'POST') return installation(env, request, origin);
    if (url.pathname.startsWith('/api/admin/')) {
      const s = await session(env, request);
      if (!s) return json({ erreur: 'non_autorise' }, 401, origin);
      if (url.pathname === '/api/admin/conversations') {
        const rows = await env.DB.prepare('SELECT id, status, lang, channel, updated_at FROM conversations ORDER BY updated_at DESC LIMIT 50').all();
        return json({ conversations: rows.results || [] }, 200, origin);
      }
      if (url.pathname === '/api/admin/stats') {
        const c = await env.DB.prepare('SELECT COUNT(*) AS n FROM conversations').first();
        const d = await env.DB.prepare('SELECT COUNT(*) AS n FROM quotes').first();
        const h = await env.DB.prepare('SELECT COUNT(*) AS n FROM handoffs WHERE status = ?').bind('waiting').first();
        return json({ conversations: c.n, devis: d.n, transferts: h.n }, 200, origin);
      }
      return json({ erreur: 'route_inconnue' }, 404, origin);
    }
    return json({ erreur: 'route_inconnue' }, 404, origin);
  }
};
