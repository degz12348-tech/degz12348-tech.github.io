// Loaded once by a business website, or inline by the Vibey demo and preview.
(() => {
  const script = document.currentScript;
  const source = new URL('.', script.src);
  const common = new Set('a an the what whats when where how who can do does is it are you we your my i me of with on in at to for please about and or have ask po ba yung ang na ako ko kayo nyo niyo mga sa ng ni pa may please lang pwede what'.split(' '));
  // Synonyms help English and Filipino questions reach the same saved answer.
  const synonyms = [
    'hours hour time open opening opens close closes closing bukas oras anongoras sarado hanggang schedule sked',
    'price prices rate rates cost costs magkano pricing presyo magkakano fee fees',
    'address directions located location saan san nasaan banda',
    'appointment appointments book booking reserve reservation bookings reservations pabook pareserve',
    'ship shipping deliver deliveries delivery shipping padala pagpapadala',
    'payment payments bayad pay paying method methods mode modes magbayad',
    'return refund returns refunds exchange exchanges palit ibalik',
    'offer offers services service available products sell menu options tinda',
    'contact email number call phone tawag tumawag',
    'wifi wi-fi internet',
    'human agent tao team someone staff person kausap'
  ];
  const aliases = new Map();
  for (const group of synonyms) {
    const words = group.split(' ');
    for (const word of words) aliases.set(word, words[0]);
  }

  function tokens(phrase) {
    const words = phrase.toLowerCase().replace(/['’]/g, '').replace(/wi-fi/g,'wifi')
      .replace(/how much/g,'price').replace(/anong oras/g,'oras').match(/[\p{L}\d]+/gu) || [];
    return new Set(words.filter(word => !common.has(word)).map(word => aliases.get(word) || word));
  }

  function findAnswer(query, faqs) {
    const words = tokens(query);
    if (!words.size) return;
    let best;
    let score = 0;
    let tie = false;
    for (const faq of faqs) {
      const keys = tokens(faq.question + ' ' + (faq.keywords || ''));
      if (faq.question.trim().toLowerCase() === query.toLowerCase()) return faq;
      let hits = 0;
      for (const word of words) if (keys.has(word)) hits++;
      if (!hits) continue;
      if (hits === score) tie = true;
      if (hits > score) {
        score = hits;
        best = faq;
        tie = false;
      }
    }
    return tie ? undefined : best;
  }

  function contactLink(value) {
    if (/^[^\s@:/?&#]+@[^\s@:/?&#]+\.[^\s@:/?&#]+$/.test(value)) return 'mailto:' + value;
    try {
      const url = new URL(value);
      if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
    } catch { /* Preview may contain an unfinished address. */ }
    return '';
  }

  const template = document.createElement('template');
  template.innerHTML = `
    <style>
      :host{display:block;min-width:0;text-align:left;font:normal 15px/1.46 "DM Sans",system-ui,sans-serif;color:#173430;letter-spacing:normal;color-scheme:light}
      :host([floating]){position:fixed;bottom:18px;right:18px;z-index:2147483646;max-width:calc(100vw - 28px)}
      *{box-sizing:border-box}
      [hidden]{display:none!important}
      button,input{font:inherit;color:inherit;background:none;border:0;padding:0}
      button{cursor:pointer}
      button:focus-visible,a:focus-visible{outline:3px solid #f4b64c;outline-offset:2px}
      .panel{background:#fff;display:flex;height:100%;min-height:430px;flex-direction:column}
      :host([floating]) .panel{width:min(365px,calc(100vw - 36px));height:min(520px,calc(100vh - 48px));height:min(520px,calc(100dvh - 48px));min-height:0;border-radius:20px;overflow:hidden;box-shadow:0 8px 45px #08312b35;border:1px solid #d3e5de}
      .top,form,.choices,.head,.ico{display:flex;align-items:center}
      .top{padding:16px 21px;border-bottom:1px solid #e5ede9;gap:11px}
      .head{height:46px;width:46px;justify-content:center;flex:none;border-radius:50%;background:#ddf8ed;position:relative}
      .head:after{content:'';position:absolute;bottom:0;right:0;background:#15bc7a;width:10px;height:10px;border-radius:50%;border:2px solid white}
      .head img{height:41px;width:41px;object-fit:contain}
      strong{font-size:17px;font-weight:700}
      .business{font-size:13px;color:#54736d;overflow-wrap:anywhere}
      .ico{justify-content:center;width:36px;height:36px;border-radius:100%;margin-left:auto;color:#35534c;flex:none}
      .ico:hover{background:#f1f7f4}
      .thread{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;height:222px;padding:20px;flex:1 1 222px}
      .bubble{background:#edf5f1;border-radius:4px 16px 16px 16px;padding:12px 15px;width:fit-content;max-width:92%;white-space:pre-line;overflow-wrap:anywhere}
      .bubble + .bubble{margin-top:12px}
      .mine{margin-left:auto;background:#007d67;color:white;border-radius:16px 4px 16px 16px}
      .choices{gap:7px;padding:8px 18px 16px;flex-wrap:wrap;max-height:137px;overflow:auto}
      .choices button,.choices a{font-family:inherit;font-size:13px;font-weight:600;line-height:1.36;display:block;max-width:100%;overflow-wrap:anywhere;text-align:left;border-radius:18px;border:1px solid #87caba;color:#00644f;padding:8px 12px;text-decoration:none}
      .choices button:hover,.choices a:hover{background:#e0f8ed}
      .choices a{display:block}
      .choices.help a{display:block;background:#007b64;color:white}
      form{border:1px solid #b3cfc6;border-radius:25px;padding:5px 6px 5px 16px;margin:0 18px 12px;gap:6px}
      form:focus-within{border-color:#00836c;box-shadow:0 0 0 2px #00836c22}
      input{flex:1;min-width:0;outline:none;font-size:16px}
      input::placeholder{color:#627a77}
      .send,.send:hover{background:#007d66;color:white}
      .send:disabled{background:#ddede7;color:#527970;cursor:default}
      .launcher{display:flex;align-items:center;justify-content:center;width:62px;height:62px;color:white;border-radius:50%;background:#007d66;box-shadow:0 4px 20px #00312840;border:2px solid white}
      .launcher img{width:49px;height:49px}
      .note{color:#647873;display:block;text-align:center;padding:0 6px 12px;font-size:11px}
      .note a{color:inherit}
      svg{display:block;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;width:18px;height:18px;fill:none}
      @media(max-width:460px){.thread{padding:14px}.choices{padding:8px 12px 12px}.top{padding:12px 14px}form{margin:0 12px 9px}}
      @media(max-height:500px){:host([floating]) .choices{max-height:70px}:host([floating]) .note{display:none}:host([floating]) .top{padding:5px 12px}}
    </style>
    <button class="launcher" aria-label="Open Vibey chat" aria-expanded="false" aria-controls="window" hidden><img alt=""></button>
    <section class="panel" id="window" aria-label="Vibey chat">
      <div class="top">
        <div class="head"><img alt=""></div>
        <div><strong>Vibey</strong><div class="business"></div></div>
        <button type="button" class="ico reset" aria-label="Restart conversation" title="Restart conversation"><svg viewBox="0 0 24 24"><path d="M3 4v6h6M3.5 10a9 9 0 1 1 1.8 8"/></svg></button>
        <button type="button" class="ico close" aria-label="Close chat" hidden><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
      </div>
      <div class="thread" role="log" aria-label="Messages" aria-live="polite"></div>
      <div class="choices"></div>
      <form><input type="text" autocomplete="off" aria-label="Ask Vibey" maxlength="300" placeholder="Ask Vibey a question…">
        <button class="ico send" aria-label="Send question" disabled><svg viewBox="0 0 24 24"><path d="M21 3 3 10l8 3 3 8 7-18ZM11 13 21 3"/></svg></button>
      </form>
      <span class="note">FAQ replies by <a target="_blank" rel="noopener">Vibey ↗</a></span>
    </section>`;

  class VibeyChat extends HTMLElement {
    constructor() {
      super();
      const root = this.attachShadow({mode:'open'});
      root.append(template.content.cloneNode(true));
      this.thread = root.querySelector('.thread');
      this.choices = root.querySelector('.choices');
      this.input = root.querySelector('input');
      const send = root.querySelector('.send');
      const launcher = root.querySelector('.launcher');
      const close = root.querySelector('.close');
      const panel = root.querySelector('.panel');
      root.querySelector('.note a').href = source.href;
      root.querySelectorAll('img').forEach(img => img.src = new URL('vibey.webp', source).href);

      const toggle = open => {
        panel.hidden = !open;
        launcher.hidden = open;
        launcher.setAttribute('aria-expanded', String(open));
        (open ? this.input : launcher).focus({preventScroll:true});
      };
      launcher.onclick = () => toggle(true);
      close.onclick = () => toggle(false);
      root.addEventListener('keydown', event => {
        if (event.key === 'Escape' && this.hasAttribute('floating')) toggle(false);
      });
      root.querySelector('.reset').onclick = () => {
        this.setup(this.config);
        toggle(true);
      };
      this.input.oninput = () => { send.disabled = !this.input.value.trim(); };
      root.querySelector('form').onsubmit = event => {
        event.preventDefault();
        const question = this.input.value.trim();
        if (!question) return;
        this.input.value = '';
        send.disabled = true;
        this.reply(question);
        this.input.focus({preventScroll:true});
      };
    }

    contactURL(input) { return contactLink(input); }

    setup(config) {
      this.config = config;
      const root = this.shadowRoot;
      const floating = this.hasAttribute('floating');
      root.querySelector('.close').hidden = !floating;
      root.querySelector('.panel').hidden = floating;
      root.querySelector('.launcher').hidden = !floating;
      root.querySelector('.business').textContent = config.business;
      this.input.value = '';
      root.querySelector('.send').disabled = true;
      this.thread.replaceChildren();
      this.choices.replaceChildren();
      this.choices.classList.remove('help');
      this.message(config.welcome || "Hi! I’m Vibey, the chat assistant for " + config.business + ". How can I help you?");
      for (const pair of config.faqs) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = pair.question;
        button.onclick = () => this.reply(pair.question, pair);
        this.choices.append(button);
      }
      const contact = contactLink(config.contact);
      if (contact) {
        const link = document.createElement('a');
        link.href = contact;
        link.textContent = 'Contact the team ↗';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        this.choices.append(link);
      }
    }

    message(text, mine=false) {
      const item = document.createElement('div');
      item.className = mine ? 'bubble mine' : 'bubble';
      item.textContent = text;
      this.thread.append(item);
      while (this.thread.childElementCount > 31) this.thread.firstElementChild.remove();
      this.thread.scrollTop = this.thread.scrollHeight;
    }

    reply(question, pair) {
      const answer = pair || findAnswer(question, this.config.faqs);
      this.message(question, true);
      const contact = this.choices.querySelector('a');
      const needsTeam = !answer || tokens(question).has('human');
      this.choices.classList.toggle('help', needsTeam);
      if (contact) {
        if (needsTeam) this.choices.prepend(contact);
        else this.choices.append(contact);
      }
      this.choices.scrollTop = 0;
      if (contact && !pair && tokens(question).has('human')) {
        this.message('Use the contact link below to reach the team directly.');
      } else if (answer) this.message(answer.answer);
      else if (/^(hi|hello|hey|kumusta|kamusta|mabuhay)( po)?[ !.?]*$/i.test(question)) {
        this.message('Hello po! What would you like to know about ' + this.config.business + '?');
      } else {
        this.message(contact ? "I don’t have a saved answer for that. Contact the team below for help." :
          "I don’t have that answer yet. Try one of the questions below.");
      }
    }
  }
  if (!customElements.get('vibey-chat')) customElements.define('vibey-chat', VibeyChat);
  if (script.dataset.vibey && !document.querySelector('vibey-chat[floating]')) {
    const settings = JSON.parse(script.dataset.vibey);
    const widget = document.createElement('vibey-chat');
    widget.setAttribute('floating','');
    widget.setup(settings);
    (document.body || document.documentElement).append(widget);
  }
})();
