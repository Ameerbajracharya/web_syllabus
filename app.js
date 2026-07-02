/* ============ SHARED APP — progress, quiz, mission, reveal ============ */

/* ---------- Progress store (localStorage) ---------- */
const Progress = {
  key: 'webdev-progress',
  read() {
    try { return JSON.parse(localStorage.getItem(this.key)) || {}; }
    catch (e) { return {}; }
  },
  write(data) { localStorage.setItem(this.key, JSON.stringify(data)); },
  isDone(mod) { return !!this.read()['m' + mod]; },
  setDone(mod, val) {
    const d = this.read();
    d['m' + mod] = val;
    this.write(d);
  },
  count() {
    const d = this.read();
    let n = 0;
    for (let i = 1; i <= 8; i++) if (d['m' + i]) n++;
    return n;
  },
  firstIncomplete() {
    for (let i = 1; i <= 8; i++) if (!this.isDone(i)) return i;
    return null;
  }
};

/* ---------- Mission checklist store ---------- */
const Missions = {
  key: 'webdev-missions',
  read() {
    try { return JSON.parse(localStorage.getItem(this.key)) || {}; }
    catch (e) { return {}; }
  },
  toggle(id) {
    const d = this.read();
    d[id] = !d[id];
    localStorage.setItem(this.key, JSON.stringify(d));
    return d[id];
  },
  isDone(id) { return !!this.read()[id]; }
};

/* ---------- Quiz engine ----------
   makeQuiz('elementId', [{q, opts:[...], a: correctIndex, why}]) */
function makeQuiz(id, questions) {
  const host = document.getElementById(id);
  if (!host) return;
  let answered = 0, correct = 0;

  const head = document.createElement('div');
  head.className = 'quiz-head';
  head.innerHTML = '<div class="quiz-title">⚡ Check yourself</div><div class="quiz-score"></div>';
  host.appendChild(head);
  const score = head.querySelector('.quiz-score');
  score.textContent = '0 / ' + questions.length;

  questions.forEach((item, qi) => {
    const qq = document.createElement('div');
    qq.className = 'qq';
    qq.innerHTML = '<div class="qtext"><span class="qn">Q' + (qi + 1) + '</span>' + item.q + '</div>';
    const opts = document.createElement('div');
    opts.className = 'opts';
    const why = document.createElement('div');
    why.className = 'why';
    why.innerHTML = item.why;

    item.opts.forEach((label, oi) => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.innerHTML = label;
      b.addEventListener('click', () => {
        opts.querySelectorAll('.opt').forEach(x => x.disabled = true);
        if (oi === item.a) { b.classList.add('correct'); correct++; }
        else {
          b.classList.add('wrong');
          opts.children[item.a].classList.add('correct');
        }
        why.classList.add('show');
        answered++;
        score.textContent = correct + ' / ' + questions.length;
        if (answered === questions.length) {
          score.textContent += correct === questions.length ? '  🏆 perfect!' : '  — nice, review the reds';
        }
      });
      opts.appendChild(b);
    });
    qq.appendChild(opts);
    qq.appendChild(why);
    host.appendChild(qq);
  });
}

/* ---------- Mission checklist ----------
   makeMission('elementId', 'm4', ['step one', 'step two', ...]) */
function makeMission(id, modKey, steps) {
  const host = document.getElementById(id);
  if (!host) return;
  const wrap = document.createElement('div');
  wrap.className = 'steps';
  steps.forEach((text, i) => {
    const key = modKey + '-' + i;
    const row = document.createElement('div');
    row.className = 'step-item' + (Missions.isDone(key) ? ' done' : '');
    row.innerHTML = '<div class="tick">✓</div><span>' + text + '</span>';
    row.addEventListener('click', () => {
      Missions.toggle(key);
      row.classList.toggle('done');
    });
    wrap.appendChild(row);
  });
  host.appendChild(wrap);
}

/* ---------- "Mark module done" button (module pages) ----------
   initModulePage(4) */
function initModulePage(mod) {
  const bar = document.querySelector('.complete-bar');
  if (!bar) return;
  const btn = document.createElement('button');
  btn.className = 'btn-done';
  const paint = () => {
    const done = Progress.isDone(mod);
    btn.classList.toggle('is-done', done);
    btn.textContent = done ? '✓ Module ' + String(mod).padStart(2, '0') + ' complete — well done!' : 'Mark module ' + String(mod).padStart(2, '0') + ' as done';
  };
  btn.addEventListener('click', () => {
    Progress.setDone(mod, !Progress.isDone(mod));
    paint();
  });
  paint();
  bar.appendChild(btn);
}

/* ---------- Index page progress ---------- */
function initIndexPage() {
  const fill = document.getElementById('progressFill');
  if (!fill) return;
  const n = Progress.count();
  document.getElementById('progressCount').textContent = n;
  requestAnimationFrame(() => { fill.style.width = (n / 8 * 100) + '%'; });

  for (let i = 1; i <= 8; i++) {
    if (Progress.isDone(i)) {
      const card = document.querySelector('a.module.m' + i);
      if (card) {
        card.classList.add('is-done');
        const badge = document.createElement('span');
        badge.className = 'm-done-badge';
        badge.textContent = '✓ done';
        card.appendChild(badge);
      }
    }
  }

  const cont = document.getElementById('continueBtn');
  if (cont) {
    const next = Progress.firstIncomplete();
    if (n === 0) {
      cont.href = 'module-1.html';
      cont.innerHTML = 'Start module 01 →';
    } else if (next === null) {
      cont.innerHTML = '🎓 All 8 modules complete!';
      cont.href = 'module-8.html';
    } else {
      cont.href = 'module-' + next + '.html';
      cont.innerHTML = 'Continue → module ' + String(next).padStart(2, '0');
    }
  }
}

/* ---------- Scroll reveal ---------- */
function initReveal(selector) {
  const sel = selector || '.box,.vs,.cards,.demo,.quiz,.mission,.recap,.goals,.terms';
  const io = new IntersectionObserver(
    es => es.forEach(x => x.isIntersecting && x.target.classList.add('in')),
    { threshold: 0.08 }
  );
  document.querySelectorAll(sel).forEach(el => { el.classList.add('reveal'); io.observe(el); });
}
