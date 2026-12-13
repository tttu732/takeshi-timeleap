// タケシ タイムリープ 公式サイト：レイヤーの視差・時代の切りかえ・声の再生・スクロールで出す
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ヒーロー：指・マウス・スクロールでレイヤーがずれる（奥行き） ---------- */
  const stage = document.querySelector('.stage');
  const hero = document.querySelector('.hero');
  if (stage && !reduce) {
    let tx = 0, ty = 0, x = 0, y = 0, t0 = performance.now();
    let pointer = false;
    const onMove = (cx, cy) => {
      const r = hero.getBoundingClientRect();
      tx = ((cx - r.left) / r.width - 0.5) * 2;
      ty = ((cy - r.top) / r.height - 0.5) * 2;
      pointer = true;
    };
    hero.addEventListener('pointermove', (e) => onMove(e.clientX, e.clientY), { passive: true });
    hero.addEventListener('pointerleave', () => { pointer = false; });
    const tick = (now) => {
      // 触っていないときは、アプリのタイトルと同じく8の字にゆっくり回り込む
      if (!pointer) {
        const s = (now - t0) / 1000;
        tx = Math.sin(s * (Math.PI / 3.5)) * 0.9;
        ty = Math.sin(s * (Math.PI / 2.9) + 0.6) * 0.8;
      }
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      const sy = Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight));
      stage.style.setProperty('--mx', x.toFixed(4));
      stage.style.setProperty('--my', y.toFixed(4));
      stage.style.setProperty('--sy', sy.toFixed(4));
      if (sy < 1) requestAnimationFrame(tick);
      else idle = true;
    };
    let idle = false;
    requestAnimationFrame(tick);
    addEventListener('scroll', () => { if (idle && scrollY < hero.offsetHeight) { idle = false; requestAnimationFrame(tick); } }, { passive: true });
  }

  /* ---------- 声 ---------- */
  let audio = null, playingBtn = null;
  const stop = () => {
    if (audio) { audio.pause(); audio = null; }
    if (playingBtn) { playingBtn.classList.remove('playing'); playingBtn = null; }
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.voice-btn');
    if (!btn) return;
    const was = btn === playingBtn;
    stop();
    if (was) return;
    audio = new Audio(`voice/takeshi_${btn.dataset.voice}.m4a`);
    playingBtn = btn;
    btn.classList.add('playing');
    audio.addEventListener('ended', stop);
    audio.play().catch(stop);
  });

  /* ---------- 6つの時代 ---------- */
  const ERAS = [
    { name: '石器時代', short: '石器', intro: 'マンモスの鳴き声がする。ここは……数万年前！？\nまずは石と骨で、生きのびる道具を作ろう。', line: 'うほ', boss: ['mammoth', 'マンモスどん'], mobs: [['caveclub', 'こんぼう原始人'], ['cavespear', 'やり原始人'], ['shaman', 'ほねの祈とう師']], mat: 'ほね' },
    { name: '古代文明', short: '古代', intro: 'ピラミッドの影に、青銅のかがやき。\n金属を手に入れれば、武器はもっと強くなる。', line: '星々の配列は定まった。', boss: ['golem', 'すなのゴーレム'], mobs: [['jackal', 'ジャッカル兵'], ['mummy', 'ミイラ剣士'], ['eyestone', 'ひとつ目の石像']], mat: 'どう' },
    { name: '中世', short: '中世', intro: '石の城と鉄の鎧の時代。\nドラゴンのうわさが、村をふるえさせている。', line: '我が剣を君主のために。', boss: ['dragon', 'ちびドラゴン'], mobs: [['knight', 'ちびナイト'], ['archer', 'はぐれ弓兵'], ['mage', 'フードの魔法使い']], mat: 'てつ' },
    { name: '江戸', short: '江戸', intro: 'ちょんまげと、からくり人形。\n職人の技で、道具はさらに細かく、するどくなる。', line: '野暮を言っちゃいけねぇよ。', boss: ['karakuri', 'からくり大将'], mobs: [['ninja', 'しのび'], ['ronin', 'さすらい浪人'], ['teppo', 'てっぽう足軽']], mat: 'たまはがね' },
    { name: '蒸気の時代', short: '蒸気', intro: '汽笛と黒いけむり。機械が世界を動かしはじめた。\nあと少しで、ぼくの時代だ。', line: 'オイルの匂いが消えないうちは、人も機械も同じだ。', boss: ['locomotive', 'れっしゃ機兵'], mobs: [['mechanic', 'スパナ技師'], ['heavybot', 'じょうき重装兵'], ['gunner', 'シルクハット砲手']], mat: 'はぐるま' },
    { name: '現代', short: '現代', intro: '見覚えのある研究室……でも、何かがおかしい。\nタイムリープ装置のAIが、暴走している！', line: '未来は一方向だけに進んでいる訳ではない。', boss: ['genai', '暴走AI ジェネ'], mobs: [['spider', 'クモ型ドローン'], ['guard', 'セキュリティ兵'], ['hacker', 'フードのハッカー']], mat: 'チップ' },
  ];
  const tabs = document.querySelector('.era-tabs');
  const panel = document.getElementById('era-panel');
  if (tabs && panel) {
    const $ = (id) => document.getElementById(id);
    ERAS.forEach((e, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'era-tab';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', 'era-panel');
      b.innerHTML = `<span class="dot"><img src="img/era/hero${i}.webp" alt="" loading="lazy"></span><span>${e.short}</span>`;
      b.addEventListener('click', () => show(i, true));
      tabs.appendChild(b);
    });
    // 先に画像を読んでおく（切りかえでちらつかない）
    addEventListener('load', () => ERAS.forEach((e, i) => {
      [`img/era/scene${i}.webp`, `img/era/hero${i}.webp`, `img/era/${e.boss[0]}.webp`].forEach((s) => { const im = new Image(); im.src = s; });
    }));
    let cur = -1;
    const show = (i, user) => {
      i = (i + ERAS.length) % ERAS.length;
      if (i === cur) return;
      const e = ERAS[i];
      const apply = () => {
        $('era-scene').src = `img/era/scene${i}.webp`;
        $('era-hero').src = `img/era/hero${i}.webp`;
        $('era-hero').alt = `${e.name}のすがたのタケシ`;
        $('era-no').textContent = `ERA ${i + 1} / 6`;
        $('era-name').textContent = e.name;
        $('era-intro').textContent = e.intro;
        $('era-line').textContent = e.line;
        $('era-boss').src = `img/era/${e.boss[0]}.webp`;
        $('era-boss').alt = `ボス：${e.boss[1]}`;
        $('era-boss-name').textContent = e.boss[1];
        $('era-mobs').innerHTML = e.mobs.map(([k, n]) => `<li><img src="img/era/${k}.webp" alt="" loading="lazy">${n}</li>`).join('');
        $('era-mat').textContent = e.mat;
        $('era-name-voice').dataset.voice = `era${i}`;
        $('era-line-voice').dataset.voice = `line${i}`;
        panel.classList.remove('swap');
      };
      tabs.querySelectorAll('.era-tab').forEach((t, j) => {
        t.setAttribute('aria-selected', String(j === i));
        t.tabIndex = j === i ? 0 : -1;
      });
      if (cur < 0 || reduce) apply();
      else { panel.classList.add('swap'); setTimeout(apply, 220); }
      cur = i;
      // アプリと同じく、時代をえらぶと名前を読み上げる（ボタンで選んだときだけ）
      if (user) {
        stop();
        const btn = $('era-name-voice');
        setTimeout(() => { btn.dataset.voice = `era${i}`; btn.click(); }, 240);
      }
    };
    panel.querySelector('.prev').addEventListener('click', () => show(cur - 1, true));
    panel.querySelector('.next').addEventListener('click', () => show(cur + 1, true));
    tabs.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        show(cur + (ev.key === 'ArrowRight' ? 1 : -1), true);
        tabs.children[cur].focus();
      }
    });
    // スワイプでも切りかえ
    let sx = null;
    panel.addEventListener('touchstart', (ev) => { sx = ev.touches[0].clientX; }, { passive: true });
    panel.addEventListener('touchend', (ev) => {
      if (sx == null) return;
      const dx = ev.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1), true);
      sx = null;
    });
    show(0, false);
  }

  /* ---------- スクロールで出す ---------- */
  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    els.forEach((el) => io.observe(el));
  } else els.forEach((el) => el.classList.add('in'));
})();
