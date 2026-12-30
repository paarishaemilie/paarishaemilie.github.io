import QUESTIONS from './questions.js';

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
let current = [], missed = [], checked = false, full = true, result = '';

function go(id) {
  scrollTo({top: 0, behavior: 'instant'});
  $(id).focus({preventScroll: true});
}

// The link follows the address the quiz is opened from.
const LINK = new URL('./', location.href).href;

function setUpShare(score, total) {
  const e = encodeURIComponent;
  result = `I scored ${score} out of ${total} on this insurance exam 301 practice quiz. Can you beat my score?`;
  $('share-text').textContent = result;
  $('share-status').textContent = '';
  $('share-whatsapp').href = `https://wa.me/?text=${e(`${result} ${LINK}`)}`;
  $('share-linkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${e(LINK)}`;
  $('share-facebook').href = `https://www.facebook.com/sharer/sharer.php?u=${e(LINK)}`;
  $('share-x').href = `https://twitter.com/intent/tweet?text=${e(result)}&url=${e(LINK)}`;
  $('share-email').href = `mailto:?subject=${e('Can you beat my insurance quiz score?')}&body=${e(`${result}\n\n${LINK}`)}`;
  $('share-device').hidden = !navigator.share;
  $('share').hidden = false;
}

async function copyResult(message) {
  try {
    await navigator.clipboard.writeText(`${result} ${LINK}`);
    $('share-status').textContent = message;
  } catch {
    $('share-status').textContent = `Copy this link to share: ${LINK}`;
  }
}

$('share-device').addEventListener('click', () => {
  navigator.share({title: 'Insurance exam 301 practice quiz', text: result, url: LINK}).catch(() => {});
});
$('share-copy').addEventListener('click', () => copyResult('Copied. You can paste it anywhere.'));
// LinkedIn and Facebook only accept a link, so the score is copied for pasting.
for (const id of ['share-linkedin', 'share-facebook']) {
  $(id).addEventListener('click', () => copyResult('Your score is copied. Paste it into your post.'));
}

function startQuiz(list, title, isFull = true) {
  full = isFull;
  $('share').hidden = true;
  // Options are shuffled each time, so the position of an answer cannot be memorised.
  current = shuffle(list).map(q => ({...q, source: q, options: shuffle([q.correct, ...q.wrong])}));
  checked = false;
  $('quiz-title').textContent = title;
  $('quiz-note').textContent = 'Pick one answer for each question.';
  $('missing').hidden = $('retry').hidden = true;
  $('submit').hidden = false;
  $('questions').className = '';
  $('questions').replaceChildren(...current.map((q, i) => {
    const li = el('li'), set = el('fieldset'), legend = el('legend');
    legend.append(el('span', 'num', `Question ${i + 1} of ${current.length} · ${q.topic}`), q.question);
    set.append(legend, ...q.options.map((o, n) => {
      const label = el('label', 'option'), input = el('input');
      input.type = 'radio'; input.name = `q${i}`; input.value = n;
      label.append(input, el('span', '', `${'ABCD'[n]}. ${o}`));
      return label;
    }));
    li.append(set);
    return li;
  }));
  $('setup').hidden = $('guide').hidden = true;
  $('quiz').hidden = false;
  go('quiz-title');
}

$('start').addEventListener('submit', e => {
  e.preventDefault();
  const count = +new FormData(e.target).get('count');
  startQuiz(shuffle(QUESTIONS).slice(0, count), `${count} questions`);
});

$('answers').addEventListener('submit', e => {
  e.preventDefault();
  if (checked) return;
  const items = [...$('questions').children];
  const picks = items.map(li => li.querySelector('input:checked')), left = picks.filter(p => !p).length;
  if (left) {
    $('missing').textContent = left === 1 ? 'You have 1 question left to answer.' : `You have ${left} questions left to answer.`;
    $('missing').hidden = false;
    items[picks.findIndex(p => !p)].querySelector('input').focus();
    return;
  }
  checked = true;
  missed = [];
  items.forEach((li, i) => {
    const q = current[i], pick = q.options[+picks[i].value];
    if (pick !== q.correct) missed.push(q.source);
    li.querySelectorAll('.option').forEach((label, n) => {
      const o = q.options[n];
      label.firstChild.disabled = true;
      if (o === q.correct) { label.classList.add('right'); label.append(el('b', '', o === pick ? 'Correct' : 'Correct answer')); }
      else if (o === pick) { label.classList.add('wrong'); label.append(el('b', '', 'Your answer')); }
    });
    li.append(el('p', 'why', q.explanation));
  });
  $('questions').className = 'done';
  $('missing').hidden = $('submit').hidden = true;
  $('retry').hidden = !missed.length;
  $('retry').textContent = missed.length === 1 ? 'Retry the 1 you missed' : `Retry the ${missed.length} you missed`;
  $('quiz-title').textContent = `You scored ${current.length - missed.length} out of ${current.length}`;
  $('quiz-note').textContent = missed.length ? 'Each answer is explained below. You can retry the ones you missed at the end.' : 'All correct. Each answer is explained below.';
  if (full) setUpShare(current.length - missed.length, current.length);
  go('quiz-title');
});

$('retry').addEventListener('click', () => startQuiz(missed, 'Questions you missed', false));
$('again').addEventListener('click', () => {
  $('quiz').hidden = true;
  $('setup').hidden = $('guide').hidden = false;
  go('setup-title');
});
