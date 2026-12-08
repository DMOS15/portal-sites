(function () {
  var grade = document.getElementById('grade');
  var filtros = document.getElementById('filtros');
  var busca = document.getElementById('busca');
  var vazio = document.getElementById('vazio');
  var sites = [], cat = 'Todos';

  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  function render() {
    var q = norm(busca.value);
    var lista = sites.filter(function (s) {
      return (cat === 'Todos' || s.categoria === cat) &&
        (!q || norm(s.titulo + ' ' + s.descricao + ' ' + s.categoria).indexOf(q) >= 0);
    });
    grade.innerHTML = lista.map(function (s, i) {
      var breve = s.status === 'breve' || !s.url;
      var tag = breve ? 'div' : 'a';
      var href = breve ? '' : ' href="' + esc(s.url) + '" target="_blank" rel="noopener"' + (s.pin_hash ? ' data-pin="' + esc(s.pin_hash) + '"' : '');
      return '<' + tag + ' class="cartao c-' + esc(s.cor || 'focus') + (breve ? ' breve' : '') + '"' + href +
        ' style="animation-delay:' + (i * 70) + 'ms">' +
        '<span class="ic" aria-hidden="true">' + esc(s.icone || '🔗') + '</span>' +
        '<span class="cat">' + esc(s.categoria || '') + '</span>' +
        '<h2>' + esc(s.titulo) + '</h2>' +
        '<p>' + esc(s.descricao) + '</p>' +
        '<span class="go">' + (breve ? 'Em breve' : 'Acessar <b aria-hidden="true">→</b>') + '</span>' +
        '</' + tag + '>';
    }).join('');
    vazio.hidden = lista.length > 0;
  }

  function montaFiltros() {
    var cats = ['Todos'];
    sites.forEach(function (s) { if (s.categoria && cats.indexOf(s.categoria) < 0) cats.push(s.categoria); });
    filtros.innerHTML = cats.map(function (c) {
      return '<button type="button" class="chip' + (c === cat ? ' on' : '') + '" data-c="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
  }

  filtros.addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    cat = b.getAttribute('data-c'); montaFiltros(); render();
  });
  busca.addEventListener('input', render);

  // cartões com PIN: pede o PIN antes de abrir (confere o hash SHA-256 salvo em sites.json)
  function sha256(t) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }
  grade.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-pin]'); if (!a) return;
    e.preventDefault();
    var pin = window.prompt('Digite o PIN para acessar este site:');
    if (pin == null) return;
    sha256(pin.trim()).then(function (h) {
      if (h === a.getAttribute('data-pin')) window.open(a.href, '_blank', 'noopener');
      else window.alert('PIN incorreto.');
    });
  });

  // efeito de brilho que segue o mouse
  grade.addEventListener('pointermove', function (e) {
    var c = e.target.closest('.cartao'); if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });

  // tema
  var root = document.documentElement, logo = document.getElementById('logo');
  function tema(t) {
    root.setAttribute('data-tema', t);
    logo.src = t === 'claro' ? 'assets/jde-peets-escuro.png' : 'assets/jde-peets-claro.png';
    document.getElementById('temaIc').textContent = t === 'claro' ? '☾' : '☀';
    document.getElementById('temaTx').textContent = t === 'claro' ? 'Modo escuro' : 'Modo claro';
    try { localStorage.setItem('portal-tema', t); } catch (e) {}
  }
  var salvo = null; try { salvo = localStorage.getItem('portal-tema'); } catch (e) {}
  tema(salvo || 'escuro');
  document.getElementById('tema').addEventListener('click', function () {
    tema(root.getAttribute('data-tema') === 'claro' ? 'escuro' : 'claro');
  });

  fetch('sites.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
    sites = d.sites || [];
    document.getElementById('total').textContent = sites.length + ' sites';
    montaFiltros(); render();
  }).catch(function () {
    grade.innerHTML = '<p class="vazio">Não foi possível carregar a lista de sites.</p>';
  });
})();
