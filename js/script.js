'use strict';
// === НАСТРОЙКИ ===
const CONFIG = {
  online: true,
  track: { src: 'assets/track.mp3', title: 'meow track', artist: '', cover: '' }, // src: файл или прямая ссылка на MP3
  counterUrl: '' // внешний сервис: GET должен вернуть JSON {"count": 123}
};
// === ТЕКСТЫ ===
const I18N = {
  ru: { enter:'нажми, чтобы войти', intT:'Что мне нравится', i1T:'Ночь', i1:'Тишина, мягкий свет экрана и никуда не надо спешить.', i2T:'Музыка', i2:'Наушники и плейлист под настроение.', i3T:'Интернет-эстетика', i3:'Пиксели, Y2K и уютный мрачный стиль.', i4T:'Оверсайз', i4:'Большое худи, в котором можно спрятаться.',
    dayT:'Один вечер чёрного котика', d1:'Проснуться, когда уже темнеет', d2:'Надеть самое большое худи', d3:'Включить музыку и листать интернет', d4:'Пообещать лечь пораньше и не лечь',
    galT:'Кошачья галерея', c1:'соня', c2:'меломан', c3:'ночной дозорный', c4:'просто лапочка',
    conT:'Напиши мне', con:'Хочешь поболтать или обсудить что-нибудь? Выбирай, где удобнее.', digital:'цифровой мир', online:'В сети', offline:'Не в сети', tagline:'ночной кот в оверсайзе', activity:'ᓚᘏᗢ тихо брожу по интернету',
    aboutT:'Обо мне', about:'Маленький чёрный котик, гуляющий по интернету. Живу в своём цифровом мире.', chips:['фембой-культура','чёрные коты','интернет-эстетика','Y2K'],
    musicT:'Сейчас играет', noTitle:'Трек скоро появится', noArtist:'неизвестный котик', noFile:'Музыка ещё не добавлена', playErr:'Не удалось воспроизвести', play:'Играть', pause:'Пауза', seek:'Перемотка',
    open:'открыть', copy:'копировать', copied:'Скопировано!', copyFail:'Скопируйте вручную: lolnps',
    statusT:'Статус', status:'chill mode', moodT:'Настроение', mood:'сонный, но милый', favT:'Любимая музыка', fav:'Ночные плейлисты в наушниках', catT:'Кошачий уголок',
    spaceT:'Цифровое пространство', space:'Meow.space — мой маленький угол в сети.', local:'ваши визиты (только этот браузер)', total:'просмотров', lang:'Switch to English' },
  en: { enter:'click to enter', intT:'Things I like', i1T:'Night', i1:'Silence, soft screen light and nowhere to rush.', i2T:'Music', i2:'Headphones and a playlist for the mood.', i3T:'Internet aesthetic', i3:'Pixels, Y2K and a cosy dark style.', i4T:'Oversize', i4:'A huge hoodie to hide in.',
    dayT:'A black cat’s evening', d1:'Wake up when it is getting dark', d2:'Put on the biggest hoodie', d3:'Play music and scroll the internet', d4:'Promise an early night, then don’t',
    galT:'Cat gallery', c1:'sleepy one', c2:'music lover', c3:'night watch', c4:'just a cutie',
    conT:'Say hi', con:'Want to chat or talk something over? Pick what suits you.', digital:'digital world', online:'Online', offline:'Offline', tagline:'a night cat in oversize', activity:'ᓚᘏᗢ quietly wandering online',
    aboutT:'About me', about:'Just a little black cat wandering through the internet. Living in my own digital world.', chips:['femboy culture','black cats','internet aesthetic','Y2K'],
    musicT:'Now playing', noTitle:'Track coming soon', noArtist:'unknown kitty', noFile:'No music added yet', playErr:'Playback failed', play:'Play', pause:'Pause', seek:'Seek',
    open:'open', copy:'copy', copied:'Copied!', copyFail:'Copy manually: lolnps',
    statusT:'Status', status:'chill mode', moodT:'Mood', mood:'sleepy but cute', favT:'Favourite music', fav:'Late night playlists in headphones', catT:'Cat corner',
    spaceT:'Digital space', space:'Meow.space is my tiny corner of the web.', local:'your visits (this browser only)', total:'views', lang:'Переключить на русский' }
};
const $ = id => document.getElementById(id);
const store = { get(k){ try { return localStorage.getItem(k); } catch { return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch {} } };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lang = store.get('lang') === 'en' ? 'en' : 'ru', hasTrack = false, views = null;
const audio = $('audio'), play = $('play'), seek = $('seek');
const t = k => I18N[lang][k];

function render() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i]').forEach(e => e.textContent = t(e.dataset.i));
  document.querySelectorAll('[data-l]').forEach(e => e.classList.toggle('on', e.dataset.l === lang));
  $('chips').replaceChildren(...t('chips').map(x => Object.assign(document.createElement('li'), { textContent: x })));
  $('online').textContent = t(CONFIG.online ? 'online' : 'offline');
  $('online').classList.toggle('on', CONFIG.online);
  $('lang').setAttribute('aria-label', t('lang'));
  $('title').textContent = CONFIG.track.title || t('noTitle');
  $('artist').textContent = CONFIG.track.artist || t('noArtist');
  $('note').textContent = hasTrack ? '' : t('noFile');
  seek.setAttribute('aria-label', t('seek'));
  playState();
  $('views').textContent = views ? `${views.n} — ${t(views.key)}` : '';
}
$('lang').onclick = () => {
  lang = lang === 'ru' ? 'en' : 'ru'; store.set('lang', lang);
  document.body.classList.add('switch');
  setTimeout(() => { render(); document.body.classList.remove('switch'); }, calm ? 0 : 180);
};

// Плеер
const fmt = s => `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function playState() {
  play.textContent = audio.paused ? '▶' : '❚❚';
  play.setAttribute('aria-label', t(audio.paused ? 'play' : 'pause'));
  document.querySelector('.music').classList.toggle('playing', !audio.paused);
}
audio.onloadedmetadata = () => { hasTrack = true; play.disabled = seek.disabled = false; $('dur').textContent = Number.isFinite(audio.duration) ? fmt(audio.duration) : '--:--'; render(); };
audio.ontimeupdate = () => { $('cur').textContent = fmt(audio.currentTime); if (audio.duration) seek.value = audio.currentTime / audio.duration * 100; };
audio.onplay = audio.onpause = playState;
audio.onerror = () => { hasTrack = false; play.disabled = seek.disabled = true; render(); };
play.onclick = () => audio.paused ? audio.play().catch(() => toast(t('playErr'))) : audio.pause();
seek.oninput = () => { if (Number.isFinite(audio.duration)) audio.currentTime = seek.value / 100 * audio.duration; };
if (CONFIG.track.cover) $('cover').style.backgroundImage = `url("${CONFIG.track.cover}")`, $('cover').replaceChildren();
if (CONFIG.track.src) audio.src = CONFIG.track.src;

// Заставка: браузер разрешает звук только после нажатия
const gate = $('gate'), behind = document.querySelectorAll('body>header,body>main,body>section,body>footer');
behind.forEach(e => e.inert = true);
document.documentElement.classList.add('locked');
gate.focus();
gate.onclick = () => {
  audio.play().catch(() => {});
  gate.classList.add('gone');
  behind.forEach(e => e.inert = false);
  document.documentElement.classList.remove('locked');
};

// Discord
let timer;
function toast(msg) { const el = $('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => el.classList.remove('show'), 2000); }
function legacyCopy(text) {
  const a = document.createElement('textarea'); a.value = text; document.body.append(a); a.select();
  const ok = document.execCommand('copy'); a.remove(); return ok;
}
document.querySelectorAll('.discord').forEach(b => b.onclick = async () => {
  let ok = true;
  try { await navigator.clipboard.writeText('lolnps'); } catch { ok = legacyCopy('lolnps'); }
  toast(t(ok ? 'copied' : 'copyFail'));
});

// Просмотры
(async () => {
  if (CONFIG.counterUrl) {
    try { const d = await (await fetch(CONFIG.counterUrl)).json(); if (Number.isFinite(d.count)) views = { n: d.count, key: 'total' }; } catch {}
  } else {
    const n = (Number(store.get('visits')) || 0) + 1; store.set('visits', n); views = { n, key: 'local' };
  }
  render();
})();

// Котики и курсор
document.querySelectorAll('.pet').forEach(p => p.onclick = () => { p.classList.add('jump'); toast('meow ♡'); setTimeout(() => p.classList.remove('jump'), 500); });
if (!calm) {
  const cur = $('cursor'); let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
  const step = () => {
    cx += (x - cx) * .18; cy += (y - cy) * .18;
    cur.style.transform = `translate(${cx}px,${cy}px)`;
    raf = Math.abs(x - cx) + Math.abs(y - cy) > .5 ? requestAnimationFrame(step) : 0;
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY; cur.classList.add('on');
    cur.classList.toggle('big', !!e.target.closest('a,button,input'));
    // глаза котиков следят за курсором
    const r = document.documentElement.style;
    r.setProperty('--ex', `${(x / innerWidth - .5) * 1.2}px`);
    r.setProperty('--ey', `${(y / innerHeight - .5) * .8}px`);
    raf ||= requestAnimationFrame(step);
  });
}
render();

// Фон и эффекты нажатия
if (!calm) {
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('i');
    s.textContent = ['✦','✧','·','♡'][i % 4];
    s.style.cssText = `left:${Math.random()*100}%;font-size:${10+Math.random()*14}px;animation-duration:${10+Math.random()*14}s;animation-delay:-${Math.random()*24}s`;
    $('sky').append(s);
  }
  const fx = (cls, x, y, text, frames, time) => {
    const e = document.createElement('span'); e.className = cls; e.textContent = text;
    e.style.left = `${x}px`; e.style.top = `${y}px`; document.body.append(e);
    e.animate(frames, { duration: time, easing: 'ease-out', fill: 'forwards' }).onfinish = () => e.remove();
  };
  addEventListener('click', ev => {
    const b = ev.target.closest('button,a'); if (!b) return;
    const box = b.getBoundingClientRect();
    const x = ev.clientX || box.x + box.width / 2, y = ev.clientY || box.y + box.height / 2;
    fx('ripple', x, y, '', [{ scale: 1, opacity: 1 }, { scale: 6, opacity: 0 }], 500);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      fx('spark', x, y, i % 2 ? '♡' : '✦', [{ translate: '-50% -50%', opacity: 1 }, { translate: `${Math.cos(a)*60}px ${Math.sin(a)*60}px`, opacity: 0, rotate: '180deg' }], 700);
    }
  });
}