/* Rams Cod Innovation â widget de discussion (livrable 6)
   Autonome, sans dÃ©pendance, isolÃ© dans un Shadow DOM.
   Le serveur dÃ©cide de la langue, du ton et du transfert humain. */
(function () {
  if (window.__ramsCodWidget) return;
  window.__ramsCodWidget = true;

  var CONF = window.RamsCodConfig || {};
  var API = (CONF.api || 'https://ramscod-platform.ramsesbardettech.workers.dev').replace(/\/$/, '');
  var DEV = CONF.devis || '+243 814 856 353';
  var LANGUES = [
    { code: 'fr', nom: 'FR' }, { code: 'en', nom: 'EN' },
    { code: 'sw', nom: 'SW' }, { code: 'ln', nom: 'LN' }
  ];

  var TEXTES = {
    fr: { titre: 'Rams Cod Innovation', sous: 'Assistant officiel', accueil: 'Bonjour et bienvenue chez Rams Cod Innovation. Je suis l\'assistant officiel. Comment puis-je vous aider ?', ph: 'Ãcrivez votre messageâ¦', devis: 'Demander un devis', sugg: ['Vos services ?', 'CrÃ©er un site web', 'Un devis, svp', 'Parler Ã  un humain'], erreur: 'La connexion est interrompue. Ãcrivez-nous au ' + DEV + '.' },
    en: { titre: 'Rams Cod Innovation', sous: 'Official assistant', accueil: 'Welcome to Rams Cod Innovation. I am the official assistant. How can I help you?', ph: 'Write your messageâ¦', devis: 'Request a quote', sugg: ['Your services?', 'Build a website', 'A quote, please', 'Talk to a person'], erreur: 'The connection dropped. Reach us on WhatsApp at ' + DEV + '.' },
    sw: { titre: 'Rams Cod Innovation', sous: 'Msaidizi rasmi', accueil: 'Karibu Rams Cod Innovation. Mimi ni msaidizi rasmi. Naweza kukusaidiaje?', ph: 'Andika ujumbe wakoâ¦', devis: 'Omba bei', sugg: ['Huduma zenu?', 'Kutengeneza tovuti', 'Bei tafadhali', 'Kuzungumza na mtu'], errore: '', erreur: 'Muunganisho umekatika. Tuandikie WhatsApp ' + DEV + '.' },
    ln: { titre: 'Rams Cod Innovation', sous: 'Mosungi ya mboka', accueil: 'Boyei malamu na Rams Cod Innovation. Nazali mosungi ya mboka. Nakoki kosalisa yo ndenge nini?', ph: 'Koma message na yoâ¦', devis: 'Senga devis', sugg: ['Misala na bino?', 'Kosala site', 'Devis, svp', 'Kolobela na moto'], erreur: 'Connexion ekata. Koma na WhatsApp ' + DEV + '.' }
  };

  var langue = (CONF.langue || 'fr');
  var conversationId = null;
  var etat = {};
  try {
    conversationId = window.localStorage.getItem('ramscod_conv') || null;
    etat = JSON.parse(window.localStorage.getItem('ramscod_etat') || '{}') || {};
  } catch (e) { conversationId = null; etat = {}; }

  var hote = document.createElement('div');
  hote.setAttribute('data-ramscod', '');
  document.body.appendChild(hote);
  var racine = hote.attachShadow({ mode: 'open' });

  var css = [
    ':host{all:initial}',
    '.bulle{position:fixed;right:18px;bottom:18px;width:58px;height:58px;border-radius:50%;border:0;cursor:pointer;background:linear-gradient(135deg,#0d9488,#2563eb);box-shadow:0 8px 24px rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;z-index:2147483000;transition:transform .18s ease}',
    '.bulle:hover{transform:translateY(-2px)}',
    '.bulle svg{width:26px;height:26px;fill:#fff}',
    '.panneau{position:fixed;right:18px;bottom:88px;width:min(380px,calc(100vw - 24px));height:min(600px,calc(100vh - 120px));background:#0b1220;border:1px solid #1e293b;border-radius:18px;overflow:hidden;display:none;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,.45);z-index:2147483000;font-family:system-ui,-apple-system,\'Segoe UI\',Roboto,sans-serif;color:#e2e8f0}',
    '.panneau.ouvert{display:flex}',
    'header{background:linear-gradient(135deg,#0f766e,#1d4ed8);padding:14px 16px;display:flex;align-items:center;gap:10px}',
    '.logo{width:34px;height:34px;border-radius:10px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;color:#fff;letter-spacing:.5px}',
    'header h1{font-size:14px;margin:0;font-weight:700;color:#fff;line-height:1.2}',
    'header p{margin:2px 0 0;font-size:11px;color:rgba(255,255,255,.78)}',
    '.fermer{margin-left:auto;background:transparent;border:0;color:#fff;font-size:20px;cursor:pointer;line-height:1}',
    '.langues{display:flex;gap:6px;padding:8px 12px;background:#0f172a;border-bottom:1px solid #1e293b}',
    '.langues button{flex:1;border:1px solid #1e293b;background:#111c2e;color:#94a3b8;border-radius:8px;padding:5px 0;font-size:11px;cursor:pointer}',
    '.langues button.actif{background:#0d9488;border-color:#0d9488;color:#fff}',
    '.fil{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:#0b1220}',
    '.msg{max-width:86%;padding:9px 12px;border-radius:14px;font-size:13.5px;line-height:1.45;white-space:pre-wrap;word-break:break-word}',
    '.bot{background:#152238;border-bottom-left-radius:4px;align-self:flex-start}',
    '.moi{background:linear-gradient(135deg,#0d9488,#1d4ed8);color:#fff;border-bottom-right-radius:4px;align-self:flex-end}',
    '.sugg{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 8px}',
    '.sugg button{border:1px solid #24344d;background:#111c2e;color:#cbd5e1;border-radius:999px;padding:6px 11px;font-size:12px;cursor:pointer}',
    '.saisie{display:flex;gap:8px;padding:10px 12px;border-top:1px solid #1e293b;background:#0f172a}',
    '.saisie input{flex:1;border:1px solid #24344d;background:#0b1220;color:#e2e8f0;border-radius:10px;padding:10px 12px;font-size:13px;outline:none}',
    '.saisie input:focus{border-color:#0d9488}',
    '.saisie button{border:0;border-radius:10px;background:#0d9488;color:#fff;padding:0 14px;font-size:13px;font-weight:600;cursor:pointer}',
    '.pied{display:flex;justify-content:space-between;align-items:center;padding:7px 12px;background:#0f172a;border-top:1px solid #1e293b}',
    '.pied a{color:#5eead4;font-size:11.5px;text-decoration:none}',
    '.pied span{color:#64748b;font-size:10.5px}',
    '@media(max-width:480px){.panneau{right:8px;left:8px;width:auto;bottom:80px;height:calc(100vh - 100px)}}'
  ].join('');

  var style = document.createElement('style');
  style.textContent = css;
  racine.appendChild(style);

  var bulle = document.createElement('button');
  bulle.className = 'bulle';
  bulle.setAttribute('aria-label', 'Ouvrir la discussion Rams Cod');
  bulle.innerHTML = '<svg viewBox=\'0 0 24 24\'><path d=\'M12 3C6.5 3 2 6.9 2 11.7c0 2.6 1.3 4.9 3.4 6.5V22l3.3-1.8c1 .3 2.1.4 3.3.4 5.5 0 10-3.9 10-8.7S17.5 3 12 3z\'/></svg>';
  racine.appendChild(bulle);

  var panneau = document.createElement('section');
  panneau.className = 'panneau';
  panneau.setAttribute('role', 'dialog');
  panneau.setAttribute('aria-label', 'Assistant Rams Cod Innovation');
  panneau.innerHTML = [
    '<header><div class="logo">RC</div><div><h1 id="t"></h1><p id="s"></p></div><button class="fermer" aria-label="Fermer">Ã</button></header>',
    '<div class="langues"></div>',
    '<div class="fil" id="fil"></div>',
    '<div class="sugg" id="sugg"></div>',
    '<form class="saisie"><input id="champ" autocomplete="off" maxlength="1200"><button type="submit">â</button></form>',
    '<div class="pied"><a id="devis" target="_blank" rel="noopener"></a><span>DonnÃ©es conservÃ©es pour le suivi</span></div>'
  ].join('');
  racine.appendChild(panneau);

  var $ = function (sel) { return panneau.querySelector(sel); };
  var fil = $('#fil');

  function appliquerLangue(code) {
    langue = TEXTES[code] ? code : 'fr';
    var t = TEXTES[langue];
    $('#t').textContent = t.titre;
    $('#s').textContent = t.sous;
    $('#champ').placeholder = t.ph;
    $('#devis').textContent = t.devis;
    $('#devis').href = 'https://wa.me/243814856353';
    panneau.querySelectorAll('.langues button').forEach(function (b) {
      b.classList.toggle('actif', b.dataset.code === langue);
    });
    var s = $('#sugg');
    s.innerHTML = '';
    t.sugg.forEach(function (q) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = q;
      b.addEventListener('click', function () { envoyer(q); });
      s.appendChild(b);
    });
  }

  var zoneLangues = panneau.querySelector('.langues');
  LANGUES.forEach(function (l) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = l.nom;
    b.dataset.code = l.code;
    b.addEventListener('click', function () { appliquerLangue(l.code); });
    zoneLangues.appendChild(b);
  });

  function ajouter(texte, role) {
    var d = document.createElement('div');
    d.className = 'msg ' + (role === 'moi' ? 'moi' : 'bot');
    d.textContent = texte;
    fil.appendChild(d);
    fil.scrollTop = fil.scrollHeight;
  }

  var occupe = false;
  async function envoyer(texte) {
    texte = (texte || $('#champ').value || '').trim();
    if (!texte || occupe) return;
    occupe = true;
    $('#champ').value = '';
    ajouter(texte, 'moi');
    var attente = document.createElement('div');
    attente.className = 'msg bot';
    attente.textContent = 'â¦';
    fil.appendChild(attente);
    fil.scrollTop = fil.scrollHeight;
    try {
      var r = await fetch(API + '/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ conversationId: conversationId, message: texte, etat: etat, lang: langue })
      });
      var d = await r.json();
      attente.remove();
      if (d && d.reponse) {
        conversationId = d.conversationId || conversationId;
        try { if (conversationId) window.localStorage.setItem('ramscod_conv', conversationId); } catch (e) {}
        ajouter(d.reponse, 'bot');
        if (d.langue) appliquerLangue(d.langue);
        if (d.voie === 4 || d.transfert) ajouter('Un collÃ¨gue prend le relais. Vous pouvez aussi Ã©crire au ' + DEV + '.', 'bot');
      } else {
        ajouter(TEXTES[langue].erreur, 'bot');
      }
    } catch (e) {
      attente.remove();
      ajouter(TEXTES[langue].erreur, 'bot');
    } finally { occupe = false; }
  }

  panneau.querySelector('form').addEventListener('submit', function (e) {
    e.preventDefault();
    envoyer();
  });
  panneau.querySelector('.fermer').addEventListener('click', function () { panneau.classList.remove('ouvert'); });
  bulle.addEventListener('click', function () {
    panneau.classList.toggle('ouvert');
    if (panneau.classList.contains('ouvert')) $('#champ').focus();
  });

  appliquerLangue(langue);
  ajouter(TEXTES[langue].accueil, 'bot');
})();
