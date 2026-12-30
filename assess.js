// "Underwrite me": tap the homepage photo to assess Emilie as a risk.
{
  // Edit, add or remove cards here. Each one is [known hazards, exclusions, safety features].
  // Visitors see the next card each time, and nothing repeats until they have seen them all.
  const CARDS = [
    ['Nut allergy. Peanut bribes will be declined.', 'Messages that only say “hi”', 'Powered by matcha lattes'],
    ['May bring up Edinburgh without warning', 'Anything left slightly crooked', 'VLOOKUP, always within reach'],
    ['Low matcha levels', '“Hi” followed by 20 minutes of silence', 'Keeps everything neat. Very neat.'],
    ['Will straighten things that didn’t ask to be straightened', 'Cakes with surprise walnuts', 'Calms down instantly in Edinburgh'],
    ['Sudden urges to book flights to Edinburgh', 'XLOOKUP, out of loyalty to VLOOKUP', 'Matcha latte in hand, ready for anything'],
  ];
  // The browser remembers the last card, so a returning visitor gets a new one.
  let card = -1;
  try { card = +(localStorage.getItem('risk-card') ?? -1); } catch {}

  const photo = document.querySelector('.hero .photo');
  const calm = matchMedia('(prefers-reduced-motion:reduce)');

  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'assess';
  open.setAttribute('aria-haspopup', 'dialog');
  open.setAttribute('aria-label', 'Underwrite me: open a playful risk assessment of Emilie');
  photo.replaceWith(open);
  open.append(photo);
  open.insertAdjacentHTML('beforeend', '<span class="bubble" aria-hidden="true">Underwrite me?</span>');

  const box = document.createElement('dialog');
  box.className = 'risk';
  box.setAttribute('aria-labelledby', 'risk-title');
  box.innerHTML = `
    <div class="card">
      <button type="button" class="close" aria-label="Close">×</button>
      <p class="form">Risk assessment</p>
      <h2 id="risk-title" tabindex="-1" autofocus>Paarisha Emilie</h2>
      <dl>
        <div><dt>Known hazards</dt><dd></dd></div>
        <div><dt>Exclusions</dt><dd></dd></div>
        <div><dt>Safety features</dt><dd></dd></div>
      </dl>
      <p class="stamp" aria-hidden="true" hidden>Approved</p>
      <p class="verdict" role="status">You’re the underwriter. What’s your decision?</p>
      <div class="choices">
        <button type="button" class="button dark" data-pick="accept">Accept</button>
        <button type="button" class="button" data-pick="refer">Refer</button>
        <button type="button" class="button" data-pick="decline">Decline</button>
      </div>
      <div class="choices after" hidden>
        <a class="button dark" href="#contact">Get in touch</a>
        <button type="button" class="button" data-pick="again">Assess again</button>
      </div>
    </div>`;
  document.body.append(box);

  const $ = s => box.querySelector(s);
  const verdict = $('.verdict'), stamp = $('.stamp'), first = $('.choices'), after = $('.after');
  let dodged = false;

  const reset = () => {
    card = (card + 1) % CARDS.length || 0;
    try { localStorage.setItem('risk-card', card); } catch {}
    box.querySelectorAll('dd').forEach((dd, i) => { dd.textContent = CARDS[card][i]; });
    dodged = false;
    verdict.textContent = 'You’re the underwriter. What’s your decision?';
    stamp.hidden = after.hidden = true;
    first.hidden = false;
    first.classList.remove('dodge');
  };

  const confetti = () => {
    if (calm.matches) return;
    const {left, top, width} = stamp.getBoundingClientRect();
    const colours = ['#e0a24e', '#9c5710', '#261c15', '#ebe0cf'];
    for (let i = 0; i < 44; i++) {
      const bit = document.createElement('i');
      bit.className = 'bit';
      bit.style.cssText = `left:${left + width / 2}px;top:${top + 20}px;background:${colours[i % 4]}`;
      box.append(bit);
      const x = (Math.random() - .5) * 420, up = -60 - Math.random() * 180, spin = Math.random() * 900;
      bit.animate([
        {transform: 'none', opacity: 1},
        {transform: `translate(${x * .7}px,${up}px) rotate(${spin / 2}deg)`, opacity: 1, offset: .35, easing: 'ease-in'},
        {transform: `translate(${x}px,${up + 420}px) rotate(${spin}deg)`, opacity: 0}
      ], {duration: 1500 + Math.random() * 700, easing: 'ease-out'}).onfinish = () => bit.remove();
    }
  };

  const approve = text => {
    verdict.textContent = text;
    first.hidden = true;
    after.hidden = stamp.hidden = false;
    after.querySelector('a').focus({preventScroll: true});
    confetti();
  };

  open.addEventListener('click', () => { reset(); box.showModal(); });
  box.addEventListener('click', e => {
    if (e.target === box || e.target.closest('.close')) return box.close();
    if (e.target.closest('a')) return box.close();
    const pick = e.target.closest('[data-pick]')?.dataset.pick;
    if (pick === 'accept') approve('Accepted at standard rates. Great judgement.');
    if (pick === 'refer') approve('Referred to a senior underwriter. They said yes.');
    if (pick === 'decline' && dodged) approve('Decline noted. Cover starts Monday anyway.');
    else if (pick === 'decline') {
      dodged = true;
      first.classList.add('dodge');
      verdict.textContent = 'Are you sure? The claims history is spotless.';
    }
    if (pick === 'again') { reset(); first.querySelector('button').focus(); }
  });
}
