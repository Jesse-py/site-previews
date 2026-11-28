// Menu search, the group chip that matches what's on screen, and the quote list: "+ Add" on any dish, then the form opens an email to Doug.
(function () {
  // Search: hide items (and whole sections) that don't match every typed word.
  var q = document.getElementById('q'), none = document.getElementById('none');
  var secs = [].slice.call(document.querySelectorAll('main .sec[id]')).filter(function (s) { return s.querySelector('[data-s]'); });
  function filter() {
    var words = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean), any = false;
    secs.forEach(function (sec) {
      var hits = 0;
      sec.querySelectorAll('[data-s]').forEach(function (it) {
        var ok = words.every(function (w) { return it.getAttribute('data-s').indexOf(w) !== -1; });
        it.hidden = !ok; if (ok) hits++;
      });
      sec.hidden = words.length > 0 && hits === 0;
      sec.classList.toggle('searching', words.length > 0);
      if (hits) any = true;
    });
    none.hidden = !(words.length && !any);
  }
  q.addEventListener('input', filter);
  document.getElementById('dock-search').addEventListener('click', function (ev) { ev.preventDefault(); q.focus(); scrollTo(0, document.getElementById('menu').offsetTop); });

  // Highlight the chip for the section in view and keep it visible in the chip row.
  var chips = {};
  document.querySelectorAll('.chips a').forEach(function (a) { chips[a.getAttribute('data-g')] = a; });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var g = en.target.getAttribute('data-g'), c = chips[g];
        Object.keys(chips).forEach(function (k) { chips[k].classList.toggle('on', k === g); });
        if (!c) return;  // quote and about have no chip
        var row = c.parentNode;
        row.scrollTo({ left: c.offsetLeft - row.clientWidth / 2 + c.clientWidth / 2, behavior: 'auto' });
      });
    }, { rootMargin: '-130px 0px -65% 0px' });
    document.querySelectorAll('main .sec[id]').forEach(function (s) { io.observe(s); });
  }

  // Quote list.
  var picked = [], list = document.getElementById('picked'), empty = document.getElementById('picked-none'), count = document.getElementById('count');
  function render() {
    list.innerHTML = '';
    picked.forEach(function (p) {
      var li = document.createElement('li'); li.textContent = p.name + ' (' + p.sec + ') ';
      var x = document.createElement('button'); x.type = 'button'; x.className = 'unpick'; x.textContent = 'Remove';
      x.setAttribute('aria-label', 'Remove ' + p.name);
      x.addEventListener('click', function () { toggle(p.btn); });
      li.appendChild(x); list.appendChild(li);
    });
    empty.hidden = picked.length > 0;
    count.hidden = picked.length === 0; count.textContent = picked.length;
  }
  function toggle(btn) {
    var i = picked.findIndex(function (p) { return p.btn === btn; });
    if (i === -1) picked.push({ btn: btn, name: btn.getAttribute('data-name'), sec: btn.getAttribute('data-sec') });
    else picked.splice(i, 1);
    var on = i === -1;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.innerHTML = on ? '<span aria-hidden="true">✓</span> Added' : '<span aria-hidden="true">+</span> Add';
    render();
  }
  document.querySelectorAll('button.pick').forEach(function (b) { b.addEventListener('click', function () { toggle(b); }); });

  // Builds the mailto link from the form and the picked dishes. Exposed for test.js.
  function mailto(f) {
    var lines = ['Hi Doug,', '', 'I would like a quote for an event.', ''];
    if (f.name) lines.push('Name: ' + f.name);
    if (f.date) lines.push('Date: ' + f.date);
    if (f.guests) lines.push('Guests: ' + f.guests);
    if (f.kind) lines.push('Event: ' + f.kind);
    if (picked.length) { lines.push('', 'Dishes I am interested in:'); picked.forEach(function (p) { lines.push('- ' + p.name + ' (' + p.sec + ')'); }); }
    if (f.notes) lines.push('', f.notes);
    lines.push('', 'Thank you!');
    var subj = 'Quote request' + (f.date ? ' for ' + f.date : '') + (f.guests ? ', ' + f.guests + ' guests' : '');
    return 'mailto:' + window.QUOTE_TO + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(lines.join('\n'));
  }
  var form = document.getElementById('quote-form');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = {}; ['name', 'date', 'guests', 'kind', 'notes'].forEach(function (k) { f[k] = form.elements[k].value.trim(); });
    location.href = mailto(f);
  });
  window.RCMenu = { mailto: mailto, picked: picked };
  render();
})();
