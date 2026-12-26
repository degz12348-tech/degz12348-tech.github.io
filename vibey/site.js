const $ = selector => document.querySelector(selector);
const demo = {
  cafe: {
    business: 'Kape Tala',
    welcome: 'Hi, welcome to Kape Tala! I’m Vibey. Ask me about our hours, menu or location.',
    faqs: [
      ['Open pa po kayo?', 'Yes po! We’re open daily from 8 AM to 6 PM.', 'hours time hanggang kailan'],
      ['How much is a latte?', 'A hot latte is ₱125 and an iced latte is ₱140. Oat milk is an extra ₱35.', 'kape menu prices drinks iced'],
      ['Saan kayo located?', 'We’re on Rizal Street in Tagum City, across from the plaza. Look for the green awning.', 'address branch directions']
    ]
  },
  clinic: {
    business: 'Liwanag Dental',
    welcome: 'Welcome to Liwanag Dental! I’m Vibey. I can help with bookings, hours and service fees.',
    faqs: [
      ['Magkano ang cleaning?', 'Cleaning starts at ₱900. Your dentist will confirm the price before your treatment.', 'cost fee rates linis'],
      ['Can I book a visit?', 'To request an appointment, message the front desk with your preferred day and time. Wait for the team to confirm your slot.', 'appointment slot schedule pabook walk-in'],
      ['What time do you open?', 'We’re open Tuesday to Saturday, 9 AM to 5 PM. Closed po on Sundays and Mondays.', 'hours bukas araw clinic']
    ]
  },
  shop: {
    business: 'Habi Studio',
    welcome: 'Hi! I’m Vibey from Habi Studio. I can help you shop for our handwoven bags.',
    faqs: [
      ['Do you deliver nationwide?', 'Yes po! We ship anywhere in the Philippines. Delivery takes 3–5 business days after dispatch.', 'shipping padala courier'],
      ['How much is the tote?', 'The abaca tote is ₱1,250, excluding shipping. Each bag is woven by hand.', 'bag bags price cost presyo magkano'],
      ['Do you take GCash?', 'Yes, we accept GCash and bank transfers at checkout.', 'payments bank options bayad']
    ]
  }
};

function selectDemo(id) {
  const business = demo[id];
  $('#business').textContent = business.business;
  $('#photo').src = id + '.webp';
  for (const button of document.querySelectorAll('[data-demo]')) {
    button.setAttribute('aria-pressed', button.dataset.demo === id);
  }
  $('#demo-chat').setup({
    business: business.business,
    welcome: business.welcome,
    contact: '',
    faqs: business.faqs.map(([question, answer, keywords]) => ({question, answer, keywords}))
  });
}
document.querySelectorAll('[data-demo]').forEach(button => {
  button.onclick = () => selectDemo(button.dataset.demo);
});
selectDemo('cafe');

const menu = $('#menu');
function toggleNav(open) {
  $('#navigation').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.onclick = () => toggleNav(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleNav(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleNav(false);
    menu.focus();
  }
});

const modal = $('#setup');
const form = $('#builder');
const pairs = $('#answers');
const preview = $('#custom-chat');
const statusText = $('#feedback');
const snippet = $('#snippet');
const src = new URL('widget.js', document.querySelector('link[rel=canonical]').href).href;
const limit = 10;

function fields() {
  return [...pairs.querySelectorAll('fieldset')];
}

function getConfig() {
  return {
    business: form.elements.business.value.trim(),
    contact: form.elements.contact.value.trim(),
    faqs: fields().map(set => ({
      question: set.querySelector('[name=question]').value.trim(),
      answer: set.querySelector('[name=answer]').value.trim(),
      keywords: set.querySelector('[name=keywords]').value.trim()
    }))
  };
}

function refresh() {
  const config = getConfig();
  config.business ||= 'Your business';
  config.faqs = config.faqs.filter(x => x.question && x.answer);
  if (!config.faqs.length) config.welcome = 'Your saved questions will appear here as soon as you add an answer.';
  preview.setup(config);
  const sets = fields();
  sets.forEach((set, i) => {
    set.querySelector('legend span').textContent = i + 1;
    set.querySelector('button').disabled = sets.length === 1;
  });
  $('#add').disabled = sets.length >= limit;
  $('#add').hidden = sets.length >= limit;
  statusText.textContent = '';
}

function addPair(faq = {}) {
  const set = $('#pair').content.firstElementChild.cloneNode(true);
  for (const input of set.querySelectorAll('input,textarea')) input.value = faq[input.name] || '';
  set.querySelector('button').onclick = () => {
    set.remove();
    refresh();
    fields().at(-1).querySelector('[name=question]').focus();
  };
  pairs.append(set);
  return set;
}

function step(id) {
  for (const el of [form, $('#code-step'), $('#import-step')]) el.hidden = el.id !== id;
  statusText.textContent = '';
  modal.scrollTop = 0;
  modal.querySelector('#'+id+' input, #'+id+' h3, #'+id+' textarea').focus({preventScroll:true});
}

document.querySelectorAll('[data-build]').forEach(btn => {
  btn.onclick = () => {
    if (!pairs.children.length) {
      addPair();
      refresh();
    }
    modal.showModal();
    modal.scrollTop = 0;
  };
});
$('#close').onclick = () => modal.close();
modal.addEventListener('click', event => {
  const rect = modal.getBoundingClientRect();
  if (event.target === modal && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom)) modal.close();
});
$('#add').onclick = () => {
  const set = addPair();
  refresh();
  set.querySelector('input').focus();
};
form.addEventListener('input', e => {
  e.target.setCustomValidity('');
  form.querySelectorAll('[name=question]').forEach(el => el.setCustomValidity(''));
  refresh();
});
form.onsubmit = event => {
  event.preventDefault();
  for (const item of form.querySelectorAll('[required]')) {
    item.setCustomValidity(item.value.trim() ? '' : 'Please fill in this field.');
  }
  const config = getConfig();
  const contact = form.elements.contact;
  if (!preview.contactURL(config.contact)) contact.setCustomValidity('Enter an https:// link or a business email address.');
  const questions = new Set();
  for (const set of fields()) {
    const q = set.querySelector('[name=question]');
    const label = q.value.trim().toLowerCase();
    if (questions.has(label)) q.setCustomValidity('Use a different question for each answer.');
    questions.add(label);
  }
  if (!form.reportValidity()) return;
  const data = JSON.stringify(config).replaceAll('&', '&amp;').replaceAll("'", '&#39;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  snippet.value = '<script async src="' + src + '" data-vibey=\'' + data + '\'></script>';
  step('code-step');
};

$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(snippet.value);
    statusText.textContent = 'Copied! Keep a copy to edit Vibey later.';
    $('#copy').textContent = 'Copied!';
    setTimeout(() => { $('#copy').textContent = 'Copy code'; }, 2200);
  } catch {
    snippet.select();
    statusText.textContent = 'Select and copy the code with Ctrl+C or Command+C.';
  }
};
$('#back').onclick = $('#cancel').onclick = () => step('builder');
$('#load').onclick = () => step('import-step');
$('#import').onclick = () => {
  // Only read the data attribute generated above. Never execute pasted HTML.
  try {
    const match = $('#import-code').value.trim().match(/^<script async src="[^"]+" data-vibey='([^']*)'><\/script>$/);
    const config = JSON.parse(match[1].replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&'));
    const valid = (text, max) => typeof text === 'string' && text.length <= max;
    if (!valid(config.business,65) || !valid(config.contact,450) || !Array.isArray(config.faqs) ||
      !config.faqs.length || config.faqs.length>limit ||
      !config.faqs.every(q=>valid(q.question,120) && valid(q.answer,600) && valid(q.keywords,160))) {
      throw new Error('Invalid widget settings');
    }
    form.reset();
    form.elements.business.value = config.business;
    form.elements.contact.value = config.contact;
    pairs.replaceChildren();
    config.faqs.forEach(addPair);
    form.querySelectorAll('input,textarea').forEach(el => el.setCustomValidity(''));
    refresh();
    step('builder');
  } catch {
    statusText.textContent = 'Paste the complete code from the Vibey setup tool.';
    $('#import-code').focus();
  }
};
