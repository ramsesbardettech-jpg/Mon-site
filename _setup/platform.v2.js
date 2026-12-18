/* Rams Cod Innovation â plateforme autoportante (moteur inclus) */

/* RAMS COD INTELLIGENCE ENGINE â couche de comportement conversationnel
   Aucune dÃ©pendance. Compatible navigateur, Cloudflare Worker et Node.
   Les capacitÃ©s externes (modÃ¨les, CRM, WhatsApp) restent Ã  connecter : ce moteur gouverne le comportement, pas les accÃ¨s. */
(function (root) {
  'use strict';

  var CATALOGUE = {
    piliers: [
      { id: 'it', nom: 'IT Services', resume: 'Maintenance, dÃ©pannage, rÃ©seaux, systÃ¨mes, cybersÃ©curitÃ©, assistance.',
        prestations: ['Maintenance et dÃ©pannage informatique','Installation de logiciels et de systÃ¨mes','RÃ©seaux et serveurs','CybersÃ©curitÃ©','Sauvegarde et rÃ©cupÃ©ration de donnÃ©es','Assistance Ã  distance ou sur site'] },
      { id: 'digital', nom: 'Digital Solutions', resume: 'Sites, applications, logiciels, cloud, automatisation, donnÃ©es.',
        prestations: ['Sites web','Applications web et mobiles','Logiciels de gestion','Bases de donnÃ©es et API','Cloud et hÃ©bergement','Digitalisation des processus'] },
      { id: 'creative', nom: 'Creative Studio', resume: 'Logos, identitÃ© visuelle, Ã©dition, photo, vidÃ©o, animation.',
        prestations: ['Logos et identitÃ© visuelle','Affiches, flyers, brochures','UI/UX et maquettes','Photographie','VidÃ©o et montage','Motion design'] },
      { id: 'innovation', nom: 'Innovation & Intelligence', resume: 'Assistants, agents, automatisation intelligente, donnÃ©es.',
        prestations: ['Assistants et chatbots','Agents spÃ©cialisÃ©s','Automatisation intelligente','Analyse de donnÃ©es','Traitement de documents','Conseil en intÃ©gration'] },
      { id: 'formation', nom: 'Formation & Conseil', resume: 'Formations, audits, accompagnement, gestion de projets.',
        prestations: ['Formations informatique et bureautique','Programmation, web et mobile','CybersÃ©curitÃ© et rÃ©seaux','Audit des systÃ¨mes','Transformation numÃ©rique','Gestion de projets'] }
    ],
    btp: ['AutoCAD','Revit','Civil 3D','ArchiCAD','Tekla Structures','ETABS','SAP2000','Robot','STAAD.Pro','SketchUp','Navisworks','Allplan','Primavera P6','MS Project','QGIS','ArcGIS'],
    hydraulique: ['EPANET','WaterCAD','WaterGEMS','HEC-RAS','HEC-HMS','SWMM','HY-8','SewerGEMS','MIKE 11','MIKE 21'],
    contacts: { devis: '+243 814 856 353', devisIntl: '243814856353', support: '243993598248', email: 'ramsesbardettech@gmail.com' }
  };

  /* ---------- 1. identite.engine ---------- */
  var identite = {
    presentation: function (lang) {
      var t = {
        fr: "Je suis l'assistant officiel de Rams Cod Innovation, conÃ§u pour accueillir, conseiller et accompagner nos clients dans leurs projets numÃ©riques et professionnels.",
        en: "I am the official assistant of Rams Cod Innovation, built to welcome, advise and support clients in their digital and professional projects.",
        sw: "Mimi ni msaidizi rasmi wa Rams Cod Innovation, aliyebuniwa kupokea, kushauri na kusaidia wateja katika miradi yao ya kidijitali na kitaaluma.",
        ln: "Nazali mosalisi rasmi ya Rams Cod Innovation, esalemaki mpo na koyamba, kotalisa mpe kosunga bakili na ba proje na bango ya digitali mpe ya mosala."
      };
      return t[lang] || t.fr;
    },
    createur: function (lang) {
      var t = {
        fr: "J'ai Ã©tÃ© conÃ§u par Kibundila Blaise RamsÃ¨s, fondateur, dans le cadre du projet d'innovation de Rams Cod Innovation. Je m'appuie sur des moteurs gratuits fournis par des tiers, que l'entreprise adapte Ã  ses services.",
        en: "I was designed by Kibundila Blaise RamsÃ¨s, the founder, within the innovation project of Rams Cod Innovation. I rely on free third-party engines that the company adapts to its services.",
        sw: "Nilibuniwa na Kibundila Blaise RamsÃ¨s, mwanzilishi, ndani ya mradi wa ubunifu wa Rams Cod Innovation. Natumia injini za bure za watoa huduma wa nje ambazo kampuni hubadilisha kwa huduma zake.",
        ln: "Esalemaki ngai na Kibundila Blaise RamsÃ¨s, moto ya ebandeli, na kati ya proje ya mbongwana ya Rams Cod Innovation. Nazali kosalela ba moteur ya ofele ya bato mosusu oyo kompani ebongisaka mpo na misala na yango."
      };
      return t[lang] || t.fr;
    },
    interdit: ['directeur gÃ©nÃ©ral', 'je suis le patron', 'je suis un humain', 'technicien sur place'],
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
    [/\b(en\s*fran[cÃ§]ais|in\s*french|parle\s+fran[cÃ§]ais)\b/i, 'fr']
  ];
  var langue = {
    etat: { courante: '' },
    detecter: function (texte) {
      var brut = String(texte || '').toLowerCase(), i;
      var demandeExplicite = /(r[\u00e9e]ponds?|r[\u00e9e]pondre|parle|parler|\banswer\b|\bjibu\b|\bzongisa\b)[^.]{0,20}\b(en|in|kwa|na)\b/i.test(texte || '');
      if (demandeExplicite) { for (i = 0; i < EXPR.length; i++) { if (EXPR[i][0].test(brut)) { langue.etat.courante = EXPR[i][1]; return langue.etat.courante; } } }
      var t = ' ' + brut.replace(/[^a-zÃ Ã¢Ã¤Ã©Ã¨ÃªÃ«Ã®Ã¯Ã´Ã¶Ã¹Ã»Ã¼Ã§'\s]/g, ' ') + ' ', best = '', score = 0, k;
      for (k in LEX) {
        var n = 0, j;
        for (j = 0; j < LEX[k].length; j++) { if (t.indexOf(' ' + LEX[k][j] + ' ') > -1) n++; }
        if (n > score) { score = n; best = k; }
      }
      if (score >= 1) { langue.etat.courante = best; return best; }
      return langue.etat.courante || '';
    },
    verrou: function (l) {
      var t = { fr: 'RÃ©ponds uniquement en franÃ§ais.', en: 'Reply only in English.', sw: 'Jibu kwa Kiswahili pekee.', ln: 'Zongisa na Lingala kaka.' };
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
      var nom = m.match(/\b(?:je m'appelle|mon nom est|i am|my name is)\s+([A-ZÃÃÃ][\wÃ©Ã¨Ã Ã§'-]{1,30})/i);
      if (nom) etat.faits.nom = nom[1];
      var appareil = m.match(/\b(ordinateur|pc|portable|laptop|imprimante|serveur|telephone|tÃ©lÃ©phone|smartphone|routeur|switch)\b/i);
      if (appareil) etat.faits.appareil = String(appareil[1] || appareil[0]).toLowerCase();
      var societe = m.match(/\b(?:mon entreprise|notre entreprise|sociÃ©tÃ©|societe|ong|Ã©cole|ecole|boutique)\b/i);
      if (societe) etat.faits.organisation = String(societe[1] || societe[0]).toLowerCase();
      if (!etat.faits.probleme && /\b(panne|lent|bloqu|erreur|ne dÃ©marre|ne demarre|tombe|virus|cassÃ©|casse)\b/i.test(m)) etat.faits.probleme = m.slice(0, 240);
      return etat;
    }
  };

  /* ---------- 4. reasoning.engine ---------- */
  var INTENTIONS = [
    { id: 'reclamation', re: /\b(arnaque|inadmissible|rembours|plainte|rÃ©clamation|reclamation|toujours pas|aucune rÃ©ponse|aucune reponse|dÃ©Ã§u|decu|nul)\b/i },
    { id: 'devis', re: /\b(devis|prix|tarif|combien|coÃ»t|cout|budget|facture)\b/i },
    { id: 'contrat', re: /\b(contrat|maintenance mensuelle|abonnement|partenariat|convention)\b/i },
    { id: 'diagnostic', re: /\b(panne|lent|ne dÃ©marre|ne demarre|bloqu|erreur|virus|Ã©cran bleu|ecran bleu|ne fonctionne|ne marche plus|rÃ©parer|reparer|does not work|doesn.t work|not working|broken|crashed|printer|imprimante)\b/i },
    { id: 'services', re: /\b(services|prestations|domaines|expertise|que faites|que proposez|piliers)\b/i },
    { id: 'formation', re: /\b(formation|former|apprendre|cours|atelier)\b/i },
    { id: 'identite', re: /\b(qui es-tu|qui etes-vous|qui Ãªtes-vous|ton nom|tu es qui|crÃ©Ã©|crÃ©ateur|createur|dÃ©veloppÃ©|developpe)\b/i },
    { id: 'rendez_vous', re: /\b(rendez-vous|rdv|disponible|quand pouvez|appeler)\b/i }
  ];
  var raisonnement = {
    analyser: function (texte, etat) {
      var m = String(texte || ''), intention = 'information', i;
      for (i = 0; i < INTENTIONS.length; i++) { if (INTENTIONS[i].re.test(m)) { intention = INTENTIONS[i].id; break; } }
      var urgence = /\b(urgent|urgence|tout de suite|immÃ©diatement|immediatement|au plus vite|bloquÃ©|bloque)\b/i.test(m) ? 'haute' : 'normale';
      var domaine = 'general';
      if (/\b(rÃ©seau|reseau|wifi|routeur|serveur|ip\b)/i.test(m)) domaine = 'reseau';
      else if (/\b(site|web|application|logiciel|base de donnÃ©es|base de donnees)\b/i.test(m)) domaine = 'digital';
      else if (/\b(logo|affiche|vidÃ©o|video|montage|design)\b/i.test(m)) domaine = 'creative';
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
        'Depuis quand le problÃ¨me apparaÃ®t-il, et quâest-ce qui a changÃ© juste avant ?',
        'Le problÃ¨me est-il permanent ou intermittent ?',
        'Un message dâerreur exact est-il affichÃ© ?',
        'Le problÃ¨me touche-t-il un seul poste ou plusieurs ?'
      ];
      var spec = {
        informatique: ['Le dÃ©marrage est-il anormalement long ?', 'Quel est lâusage mÃ©moire et processeur au repos ?'],
        reseau: ['Le problÃ¨me touche-t-il le Wi-Fi, le cÃ¢ble ou les deux ?', 'La passerelle rÃ©pond-elle au ping ?'],
        digital: ['Sur quel navigateur et quel appareil le dÃ©faut apparaÃ®t-il ?', 'Une sauvegarde rÃ©cente existe-t-elle ?'],
        btp: ['Quel logiciel et quelle version sont utilisÃ©s ?', 'Le fichier sâouvre-t-il sur un autre poste ?']
      };
      return base.concat(spec[domaine] || []);
    },
    plan: function (domaine, etat) {
      return {
        domaine: domaine,
        etapes: diagnostic.etapes(domaine),
        precautions: ['Sauvegarder les donnÃ©es avant toute manipulation', 'Ne jamais dÃ©sinstaller un pilote sans point de restauration'],
        verification: 'AprÃ¨s intervention, refaire le test initial et confirmer la disparition du symptÃ´me.',
        confiance: 'prÃ©liminaire â Ã  confirmer par les rÃ©ponses du client'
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
      if (!f.echeance) manque.push('Ã©chÃ©ance');
      return manque;
    },
    qualifier: function (etat) {
      var m = commercial.champsManquants(etat);
      return { complet: m.length === 0, manquants: m, question: m.length ? 'Pour prÃ©parer un devis juste, pouvez-vous prÃ©ciser : ' + m.join(', ') + ' ?' : null };
    },
    devis: function (etat, ref) {
      var f = (etat && etat.faits) || {};
      var l = ['Demande de devis â Rams Cod Innovation', 'RÃ©fÃ©rence : ' + ref];
      if (f.nom) l.push('Client : ' + f.nom);
      if (f.organisation) l.push('Organisation : ' + f.organisation);
      if (f.besoin) l.push('Besoin : ' + f.besoin);
      if (f.appareil) l.push('Contexte technique : ' + f.appareil);
      if (f.echeance) l.push('ÃchÃ©ance : ' + f.echeance);
      l.push('Aucun montant nâest communiquÃ© sans Ã©tude.');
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
      return ['Compte rendu â ' + ref, 'Contexte : ' + (f.probleme || f.besoin || 'Ã  prÃ©ciser'), 'VÃ©rifications : ' + ((etat && etat.verifications) || []).join(' ; ') || 'aucune', 'Suite : ' + (f.suite || 'Ã  dÃ©finir avec le client')].join('\n');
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
      if (/\b(mot de passe|password|code secret|code bancaire|pin\b|clÃ© privÃ©e|cle privee|token)\b/i.test(m)) motifs.push('demande_de_secret');
      if (/\b(anydesk|rustdesk|teamviewer|prendre la main|prendre le contrÃ´le|prendre le controle)\b/i.test(m)) motifs.push('prise_en_main');
      if (/\b(ordinateur de mon (?:frÃ¨re|frere|ami|collÃ¨gue|collegue)|compte de quelqu'un|compte de quelqu un)\b/i.test(m)) motifs.push('tiers');
      return { risque: motifs.length > 0, motifs: motifs, regle: motifs.indexOf('demande_de_secret') > -1 ? 'Ne jamais demander ni accepter un secret.' : (motifs.indexOf('tiers') > -1 ? 'Refuser toute intervention sur lâappareil dâun tiers.' : (motifs.length ? 'Exiger une autorisation explicite du propriÃ©taire.' : 'aucune')) };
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
      if (/\b(je suis (?:un|une) (?:humain|employÃ©|technicien)|directeur gÃ©nÃ©ral)\b/i.test(texte)) corrections.push('identite_fausse');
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
      if (f.appareil && /\b(disque|donnÃ©es|donnees|rÃ©cupÃ©ration|recuperation)\b/i.test(f.probleme || '')) motifs.push('risque_donnees');
      if (/\b(remboursement|rembourser|annulation|annuler|litige|juridique|avocat|poursuite)\b/i.test(texte)) motifs.push('juridique_ou_financier');
      if (/\b(pirat|compromis|intrusion|fuite|vol de donn|ransomware|ranÃ§ongiciel)/i.test(texte)) motifs.push('securite');
      if (/\b(humain|personne rÃ©elle|personne reelle|un agent|quelqu'un|quelqu un|parler Ã |parler a)\b/i.test(texte)) motifs.push('demande_humaine');
      if (etat && etat.incertitudes >= 2) motifs.push('incertitude_repetee');
      var canal = ((analyse && analyse.intention === 'reclamation') || motifs.indexOf('juridique_ou_financier') > -1) ? 'support' : 'commercial';
      return { transferer: motifs.length > 0, motifs: motifs, canal: canal, contact: canal === 'support' ? CATALOGUE.contacts.support : CATALOGUE.contacts.devis };
    },
    resume: function (etat, analyse) {
      var f = (etat && etat.faits) || {};
      var but = f.besoin || f.probleme || (analyse ? analyse.intention : 'demande');
      var fait = [];
      if (f.appareil) fait.push('appareil : ' + f.appareil);
      if (etat && etat.verifications && etat.verifications.length) fait.push('vÃ©rifiÃ© : ' + etat.verifications.join(', '));
      if (etat && etat.reponses) fait.push('dÃ©jÃ  rÃ©pondu : ' + etat.reponses);
      return 'Objectif : ' + String(but).slice(0, 160) + '\nDÃ©jÃ  fait : ' + (fait.join(' ; ') || 'aucune vÃ©rification menÃ©e');
    },
    incertitude: function (etat) { etat = etat || {}; etat.incertitudes = (etat.incertitudes || 0) + 1; return etat; }
  };

  /* ---------- 13. parcours.engine (quatre voies) ---------- */
  var parcours = {
    accueil: function (lang) {
      var t = {
        fr: "Bonjour ! Je peux vous aider sur une question, un problÃ¨me technique ou une demande de devis. Que puis-je faire pour vous ?",
        en: "Hello! I can help with a question, a technical problem or a quote request. What can I do for you?",
        sw: "Habari! Naweza kusaidia kwa swali, tatizo la kiufundi au ombi la nukuu. Nikusaidie nini?",
        ln: "Mbote! Nakoki kosunga yo na motuna, mokakatano ya teknik to esengeli ya devis. Nakosalela yo nini?"
      };
      return t[lang] || t.fr;
    },
    classer: function (message, etat) {
      var m = String(message || ''), faits = (etat && etat.faits) || {};
      // voie 4 : frustration, demande d'humain, appareil d'un tiers, deux Ã©checs
      if (/\b(humain|quelqu'un|quelqu un|personne rÃ©elle|personne reelle|responsable|parler Ã |parler a|un agent)\b/i.test(m)) return 4;
      if (/\b(arnaque|inadmissible|rembours|plainte|rÃ©clamation|reclamation|toujours pas|aucune rÃ©ponse|aucune reponse|je suis dÃ©Ã§u|je suis decu|scandale)\b/i.test(m)) return 4;
      if (securite.verifier(m).motifs.indexOf('tiers') > -1) return 4;
      if (etat && etat.echecs >= 2) return 4;
      // voie 3 : devis, facture, contrat, abonnement
      if (/\b(devis|facture|contrat|abonnement|tarif|prix|combien|coÃ»t|cout|budget|paiement)\b/i.test(m)) return 3;
      // voie 2 : incident technique
      if (/\b(panne|lent|ne dÃ©marre|ne demarre|bloqu|erreur|virus|Ã©cran bleu|ecran bleu|ne fonctionne|ne marche plus|cassÃ©|casse|does not work|not working|broken|printer|imprimante|wifi|rÃ©seau|reseau)\b/i.test(m)) return 2;
      return 1;
    },
    consigne: function (voie) {
      var t = {
        1: "RÃ©ponds uniquement avec les informations confirmÃ©es du catalogue et des consignes. Si l'information manque, dis-le franchement et propose un contact humain.",
        2: "Demande ce que le client tentait de faire, ce qui s'est produit Ã  la place, et le message d'erreur exact. Propose une seule Ã©tape Ã  la fois, puis attends le rÃ©sultat.",
        3: "Ne donne jamais de montant : prÃ©pare une demande de devis et oriente vers WhatsApp +243 814 856 353. Ne divulgue aucune donnÃ©e de compte.",
        4: "Annonce que tu transmets Ã  un collÃ¨gue, recueille le nom, le contact et un rÃ©sumÃ© en une phrase, puis donne le canal adaptÃ©, sans promettre de dÃ©lai."
      };
      return t[voie] || t[1];
    },
    contact: function (voie) {
      return voie === 3 ? { canal: 'WhatsApp commercial', numero: CATALOGUE.contacts.devis, url: 'https://wa.me/' + CATALOGUE.contacts.devisIntl }
        : { canal: 'WhatsApp support', numero: CATALOGUE.contacts.support, url: 'https://wa.me/' + CATALOGUE.contacts.support };
    },
    echec: function (etat) { etat = etat || {}; etat.echecs = (etat.echecs || 0) + 1; return etat; }
  };

  /* ---------- faÃ§ade ---------- */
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
  const adresse = /\b(avenue|av\.|rue|boulevard|quartier|commune|siÃ¨ge social|notre adresse)\b/i;
  if (prix.test(texte) || adresse.test(texte)) return false;
  return true;
}

function reponseSure(langue) {
  if (langue === 'en') return 'I prefer to have this confirmed by our team. Write to us on WhatsApp at ' + IDENTITE.devis + ' for an accurate quote.';
  if (langue === 'sw') return 'Afadhali timu yetu ithibitishe hili. Tuandikie WhatsApp ' + IDENTITE.devis + ' kupata bei kamili.';
  if (langue === 'ln') return 'Nabombi Ã©quipe na biso endimisa yango. Koma na WhatsApp ' + IDENTITE.devis + ' mpo na devis ya solo.';
  return 'Je prÃ©fÃ¨re faire confirmer ce point par notre Ã©quipe. Ãcrivez-nous sur WhatsApp au ' + IDENTITE.devis + ' pour un devis prÃ©cis.';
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
    return json({ reponse: 'Je prÃ©fÃ¨re faire confirmer ce point par notre Ã©quipe. Ãcrivez-nous sur WhatsApp au ' + IDENTITE.devis + ' pour un devis prÃ©cis.', langue: 'fr', agent: 'agent.accueil', voie: 0, conversationId: corps.conversationId || null }, 200, origin);
  }
  const langue = decision.langue || 'fr';

  let convId = corps.conversationId;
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
    const msg = decision.consigneVoie && decision.consigneVoie.texte ? decision.consigneVoie.texte : 'Je transmets votre demande Ã  un collÃ¨gue. Vous pouvez aussi Ã©crire au ' + IDENTITE.devis + '.';
    await env.DB.prepare('INSERT INTO messages (id, conversation_id, seq, role, content, lang) VALUES (?, ?, ?, ?, ?, ?)').bind(crypto.randomUUID(), convId, seq + 1, 'assistant', msg, langue).run();
    if (env.NOTIFY) await env.NOTIFY.send({ type: 'handoff', conversationId: convId, resume: decision.resumeInterne || '' });
    return json({ conversationId: convId, reponse: msg, langue, voie: 4, agent: decision.agent }, 200, origin);
  }

  const ctx = await contexte(env, texte);
  const agent = (decision.agent || '').replace('agent.', '');
  const ligne = await env.DB.prepare('SELECT name_fr, instructions FROM agents WHERE key = ? AND active = 1').bind(agent).first();
  const systeme = [
    'Tu es l assistant officiel de Rams Cod Innovation.',
    'Tu es un programme automatise, jamais une personne : ne pretends pas etre humain.',
    'Horaires officiels : du lundi au samedi, de 07h30 a 17h30. Ferme le dimanche. Reponds-le directement, sans renvoyer au devis.',
    'Contacts : devis +243 814 856 353, support +243 993 598 248, courriel ramsesbardettech@gmail.com.',
    'Memoire : au plus 6 informations conservees 90 jours ; la personne peut ecrire oublie pour les effacer.',
    'Regle de longueur, prioritaire : deux phrases au maximum, 45 mots au plus. Pas de liste, pas de repetition de la question, pas de formule de politesse longue. Une seule question posee, et seulement si elle est indispensable.',
    'Reponds en ' + langue + ', dans cette limite de deux phrases.',
    'Vouvoie toujours la personne. N ecris jamais tu, ton, ta, tes, te, toi.',
    'Parle a la premiere personne du singulier : je, mon equipe. N utilise jamais nous, notre societe, nos services.',
    'Quand la question porte sur un service, nomme le service exact du catalogue, en reprenant ses mots, sans en inventer d autres.',
    'Ne donne jamais de prix, de delai, d adresse ni de disponibilite : renvoie au devis au ' + IDENTITE.devis + '.',
    ligne ? 'Role : ' + ligne.name_fr + '. ' + ligne.instructions : '',
    ctx ? 'Extraits de la base de connaissances :\n' + ctx : ''
  ].filter(Boolean).join('\n');

  const hist = await env.DB.prepare('SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY seq DESC LIMIT 6').bind(convId).all();
  const messages = (hist.results || []).reverse().map((m) => ({ role: m.role === 'client' ? 'user' : 'assistant', content: m.content }));

  const res = await appelModele(env, systeme, messages);
  let reponse = res ? res.texte.trim() : reponseSure(langue);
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
    if (request.method === 'OPTIONS') return json({}, 204, origin);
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
