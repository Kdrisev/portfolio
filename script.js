/* ============================================================
   script.js — лабораторная работа (JavaScript)
   Один файл подключается ко всем страницам сайта.
   Каждая функция сначала проверяет, есть ли нужные элементы,
   поэтому скрипт безопасно работает на любой странице:
   если блока нет — ничего не выполняется и ошибок не возникает.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initTheme();          // тёмная/светлая тема (кнопка в шапке)
  initClock();          // часы в подвале
  initGreeting();       // приветствие на главной
  initBioToggle();      // «Показать больше» на «О себе»
  initFriendForm();     // «Добавить друга»
  initGallery();        // галерея-слайдер на «Хобби»
  initScheduleToggle(); // скрыть/показать расписание на «Группа»
  initFormValidation(); // валидация форм (подписка, демо-форма СПС)
  initTableSearch();    // живой поиск по таблицам
  initTodoList();       // To-Do список с сохранением
  initMap();            // интерактивная карта кампуса
  initArchLayers();     // интерактивные слои архитектуры (СПС)
  initScrollReveal();   // плавное появление блоков при скролле
});

/* ---------- 1. Переключение темы (localStorage) ---------- */
function initTheme() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  const apply = (light) => {
    document.body.classList.toggle('light', light);
    btn.textContent = light ? '☀️' : '🌙';
  };

  apply(localStorage.getItem('site-theme') === 'light');

  btn.addEventListener('click', () => {
    const light = !document.body.classList.contains('light');
    apply(light);
    localStorage.setItem('site-theme', light ? 'light' : 'dark');
  });
}

/* ---------- 2. Часы в подвале (обновление каждую секунду) ---------- */
function initClock() {
  const el = document.getElementById('footer-clock');
  if (!el) return;

  const tick = () => {
    el.textContent = new Date().toLocaleTimeString('ru-RU');
  };
  tick();
  setInterval(tick, 1000);
}

/* ---------- 3. Приветствие на главной (первый / повторный визит) ---------- */
function initGreeting() {
  const box = document.getElementById('greeting');
  if (!box) return;

  if (!localStorage.getItem('visited')) {
    localStorage.setItem('visited', 'yes');
    box.textContent = 'Здравствуйте! Рады видеть вас впервые — добро пожаловать на мой сайт!';
  } else {
    box.textContent = 'Рады видеть вас снова! Хорошего дня 🙂';
  }
}

/* ---------- 4. Биография: показать/скрыть ---------- */
function initBioToggle() {
  const btn = document.getElementById('bio-toggle');
  const block = document.getElementById('bio-more');
  if (!btn || !block) return;

  btn.addEventListener('click', () => {
    const open = block.hidden;
    block.hidden = !open;
    btn.textContent = open ? 'Свернуть' : 'Показать больше';
  });
}

/* ---------- 5. «Добавить друга» ---------- */
function initFriendForm() {
  const form = document.getElementById('friend-form');
  const input = document.getElementById('friend-name');
  const list = document.getElementById('friends-list');
  if (!form || !input || !list) return;

  input.addEventListener('input', () => input.classList.remove('invalid'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = input.value.trim();
    if (!name) {
      input.classList.add('invalid');
      input.focus();
      return;
    }

    const card = document.createElement('div');
    card.className = 'card friend-card';
    card.innerHTML =
      '<span class="icon">🙂</span><h3></h3>' +
      '<p>Добавлен вручную через форму «Добавить друга».</p>';
    card.querySelector('h3').textContent = name;

    list.prepend(card);
    input.value = '';
  });
}

/* ---------- 6. Галерея-слайдер ---------- */
function initGallery() {
  const gallery = document.querySelector('.gallery');
  if (!gallery) return;

  const imgs = gallery.querySelectorAll('.gallery-img');
  if (!imgs.length) return;

  const prev = gallery.querySelector('.gallery-prev');
  const next = gallery.querySelector('.gallery-next');
  const counter = gallery.querySelector('.gallery-counter');
  let idx = 0;

  const show = (i) => {
    idx = (i + imgs.length) % imgs.length;
    imgs.forEach((img, n) => img.classList.toggle('active', n === idx));
    if (counter) counter.textContent = (idx + 1) + ' / ' + imgs.length;
  };

  if (prev) prev.addEventListener('click', () => show(idx - 1));
  if (next) next.addEventListener('click', () => show(idx + 1));
  imgs.forEach((img) => img.addEventListener('click', () => show(idx + 1)));

  show(0);
}

/* ---------- 7. Скрыть/показать расписание ---------- */
function initScheduleToggle() {
  const btn = document.getElementById('schedule-toggle');
  const table = document.getElementById('schedule-table');
  if (!btn || !table) return;

  btn.addEventListener('click', () => {
    const open = table.hidden;
    table.hidden = !open;
    btn.textContent = open ? 'Скрыть расписание' : 'Показать расписание';
  });
}

/* ---------- 8. Валидация форм (подписка, демо-форма СПС) ---------- */
function initFormValidation() {
  document.querySelectorAll('form.js-validate, form.demo-form').forEach((form) => {
    if (form.dataset.validReady) return;
    form.dataset.validReady = '1';
    form.setAttribute('novalidate', '');

    // имя выбранного файла — рядом с полем
    form.querySelectorAll('input[type="file"]').forEach((file) => {
      file.addEventListener('change', () => {
        const name = form.querySelector('.file-name');
        if (name) name.textContent = file.files.length ? 'Выбрано: ' + file.files[0].name : '';
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;

      form.querySelectorAll('[required]').forEach((field) => {
        const err = form.querySelector('[data-error-for="' + field.id + '"]');
        let msg = '';

        if (field.type === 'checkbox' && !field.checked) {
          msg = 'Подтвердите этот пункт, пожалуйста';
        } else if (field.type === 'file' && !field.value) {
          msg = 'Прикрепите файл отчёта (PDF)';
        } else if (!String(field.value).trim()) {
          msg = field.tagName === 'SELECT' ? 'Выберите значение из списка' : 'Заполните это поле';
        } else if (field.type === 'email' && !/^\S+@\S+\.\S+$/.test(field.value)) {
          msg = 'Введите корректный e-mail';
        }

        if (err) err.textContent = msg;
        field.classList.toggle('invalid', Boolean(msg));
        if (msg) ok = false;
      });

      const result = form.querySelector('.form-result');
      if (ok) {
        if (result) {
          result.hidden = false;
          result.className = 'form-result ok';
          result.textContent = '✔ Работа отправлена! Преподаватель увидит её в журнале.';
        }
        form.reset();
        const name = form.querySelector('.file-name');
        if (name) name.textContent = '';
      } else if (result) {
        result.hidden = false;
        result.className = 'form-result fail';
        result.textContent = 'Проверьте выделенные поля — форма не отправлена.';
      }
    });
  });
}

/* ---------- 9. Живой поиск по таблицам (группа, журнал СПС) ---------- */
function initTableSearch() {
  document.querySelectorAll('.table-search').forEach((input) => {
    if (input.dataset.searchReady) return;
    input.dataset.searchReady = '1';

    const section = input.closest('section');
    const table = section ? section.querySelector('table') : null;
    const empty = section ? section.querySelector('.search-empty') : null;
    if (!table) return;

    const rows = table.querySelectorAll('tbody tr');

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let visible = 0;

      rows.forEach((row) => {
        const hit = row.textContent.toLowerCase().includes(q);
        row.hidden = !hit;
        if (hit) visible++;
      });

      if (empty) empty.hidden = visible !== 0;
    });
  });
}

/* ---------- 10. To-Do список с сохранением в localStorage ---------- */
function initTodoList() {
  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const list = document.getElementById('todo-list');
  if (!form || !input || !list) return;

  const KEY = 'site-todos';
  const save = () => {
    const data = [];
    list.querySelectorAll('.todo-item').forEach((li) => {
      data.push({
        text: li.querySelector('.todo-text').textContent,
        done: li.classList.contains('done')
      });
    });
    localStorage.setItem(KEY, JSON.stringify(data));
  };

  const add = (text, done) => {
    const li = document.createElement('li');
    li.className = 'todo-item' + (done ? ' done' : '');

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(done);
    cb.addEventListener('change', () => {
      li.classList.toggle('done', cb.checked);
      save();
    });

    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = text;

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'todo-del';
    del.textContent = '✕';
    del.addEventListener('click', () => {
      li.remove();
      save();
    });

    li.append(cb, span, del);
    list.append(li);
  };

  // восстановление сохранённых задач
  try {
    (JSON.parse(localStorage.getItem(KEY) || '[]')).forEach((t) => add(t.text, t.done));
  } catch (err) { /* пустой или битый список — начинаем с чистого */ }

  input.addEventListener('input', () => input.classList.remove('invalid'));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) {
      input.classList.add('invalid');
      input.focus();
      return;
    }
    add(text, false);
    save();
    input.value = '';
  });
}

/* ---------- 11. Интерактивная карта кампуса ---------- */
function initMap() {
  const map = document.getElementById('campus-map');
  const info = document.getElementById('map-info');
  if (!map || !info) return;

  map.querySelectorAll('.map-point').forEach((point) => {
    point.addEventListener('click', () => {
      map.querySelectorAll('.map-point').forEach((p) => p.classList.remove('active'));
      point.classList.add('active');
      info.hidden = false;
      info.innerHTML =
        '<strong>' + point.dataset.name + '</strong><br>' +
        'Координаты: ' + point.dataset.coords;
    });
  });
}

/* ---------- 12. Слои архитектуры СПС ---------- */
function initArchLayers() {
  const flow = document.getElementById('arch-flow');
  const panel = document.getElementById('arch-details');
  if (!flow || !panel) return;

  const title = document.getElementById('arch-details-title');
  const text = document.getElementById('arch-details-text');

  flow.querySelectorAll('.arch-layer').forEach((layer) => {
    layer.setAttribute('tabindex', '0');
    layer.setAttribute('role', 'button');

    const select = () => {
      const alreadyActive = layer.classList.contains('active');
      flow.querySelectorAll('.arch-layer').forEach((l) => l.classList.remove('active'));

      if (alreadyActive) { // повторный клик — закрыть описание
        panel.hidden = true;
        return;
      }

      layer.classList.add('active');
      panel.hidden = false;
      if (title) title.textContent = layer.dataset.layer;
      if (text) text.textContent = layer.dataset.desc;
    };

    layer.addEventListener('click', select);
    layer.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select();
      }
    });
  });
}

/* ---------- 13. Плавное появление блоков при скролле ---------- */
function initScrollReveal() {
  const items = document.querySelectorAll('.js-reveal');
  if (!items.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  items.forEach((el) => observer.observe(el));
}
