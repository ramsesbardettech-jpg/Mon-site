
/* RAMS COD INTELLIGENCE ENGINE — couche de comportement conversationnel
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
    contacts: { devis: '0814856353', devisIntl: '243814856353', support: '243993598248', email: 'ramsesbardettech@gmail.com' }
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
      for (i = 0; i < EXPR.length; i++) { if (EXPR[i][0].test(brut)) { langue.etat.courante = EXPR[i][1]; return langue.etat.courante; } }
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
      if (appareil) etat.faits.appareil = appareil[1].toLowerCase();
      var societe = m.match(/\b(?:mon entreprise|notre entreprise|société|societe|ong|école|ecole|boutique)\b/i);
      if (societe) etat.faits.organisation = societe[1].toLowerCase();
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
        'Depuis quand le problème apparaît-il, et qu’est-ce qui a changé juste avant ?',
        'Le problème est-il permanent ou intermittent ?',
        'Un message d’erreur exact est-il affiché ?',
        'Le problème touche-t-il un seul poste ou plusieurs ?'
      ];
      var spec = {
        informatique: ['Le démarrage est-il anormalement long ?', 'Quel est l’usage mémoire et processeur au repos ?'],
        reseau: ['Le problème touche-t-il le Wi-Fi, le câble ou les deux ?', 'La passerelle répond-elle au ping ?'],
        digital: ['Sur quel navigateur et quel appareil le défaut apparaît-il ?', 'Une sauvegarde récente existe-t-elle ?'],
        btp: ['Quel logiciel et quelle version sont utilisés ?', 'Le fichier s’ouvre-t-il sur un autre poste ?']
      };
      return base.concat(spec[domaine] || []);
    },
    plan: function (domaine, etat) {
      return {
        domaine: domaine,
        etapes: diagnostic.etapes(domaine),
        precautions: ['Sauvegarder les données avant toute manipulation', 'Ne jamais désinstaller un pilote sans point de restauration'],
        verification: 'Après intervention, refaire le test initial et confirmer la disparition du symptôme.',
        confiance: 'préliminaire — à confirmer par les réponses du client'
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
      var l = ['Demande de devis — Rams Cod Innovation', 'Référence : ' + ref];
      if (f.nom) l.push('Client : ' + f.nom);
      if (f.organisation) l.push('Organisation : ' + f.organisation);
      if (f.besoin) l.push('Besoin : ' + f.besoin);
      if (f.appareil) l.push('Contexte technique : ' + f.appareil);
      if (f.echeance) l.push('Échéance : ' + f.echeance);
      l.push('Aucun montant n’est communiqué sans étude.');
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
      return ['Compte rendu — ' + ref, 'Contexte : ' + (f.probleme || f.besoin || 'à préciser'), 'Vérifications : ' + ((etat && etat.verifications) || []).join(' ; ') || 'aucune', 'Suite : ' + (f.suite || 'à définir avec le client')].join('\n');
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
        if (p.nom.toLowerCase().indexOf(q) > -1 || p.resume.toLowerCase().indexOf(q) > -1) out.push(p.nom);
        p.prestations.forEach(function (s) { if (s.toLowerCase().indexOf(q) > -1) out.push(p.nom + ' — ' + s); });
      });
      ['btp', 'hydraulique'].forEach(function (k) {
        CATALOGUE[k].forEach(function (s) { if (s.toLowerCase().indexOf(q) > -1) out.push(k.toUpperCase() + ' — ' + s); });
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
      return { risque: motifs.length > 0, motifs: motifs, regle: motifs.indexOf('demande_de_secret') > -1 ? 'Ne jamais demander ni accepter un secret.' : (motifs.indexOf('tiers') > -1 ? 'Refuser toute intervention sur l’appareil d’un tiers.' : (motifs.length ? 'Exiger une autorisation explicite du propriétaire.' : 'aucune')) };
    }
  };

  /* ---------- 11. quality.engine ---------- */
  var qualite = {
    PRIX: /(\d[\d\s.,]*\s*(?:\$|€|USD|CDF|FC\b|FCFA|francs?|dollars?))|(?:\$|€)\s*\d/i,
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
        3: "Ne donne jamais de montant : prépare une demande de devis et oriente vers WhatsApp 0814856353. Ne divulgue aucune donnée de compte.",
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
    else if (analyse.intention === 'services') fiche.reponse = connaissance.piliers().join(' · ');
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
