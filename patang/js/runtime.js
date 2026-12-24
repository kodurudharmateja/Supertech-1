/*
 * runtime.js - draws a Supertech app and runs it.
 *
 * Everything lives inside ONE self-contained function on purpose: the builder
 * uses it for the design preview, and "Export app" copies its source text into
 * the exported HTML file. So: do not use anything from outside this function.
 */
function SupertechRuntime() {
  var CSS =
    '.pt-app{display:flex;flex-wrap:wrap;align-content:flex-start;gap:10px;padding:14px;min-height:100%;box-sizing:border-box;font:16px/1.4 system-ui,sans-serif;color:#1b1b3a}' +
    '.pt-app *{box-sizing:border-box}' +
    '.pt-full{flex:0 0 100%}.pt-half{flex:0 0 calc(50% - 5px)}.pt-full,.pt-half{min-width:0}' +
    '.pt-app button.pt-btn{width:100%;min-height:46px;border:0;border-radius:10px;font:600 17px system-ui,sans-serif;padding:8px 12px;cursor:pointer;overflow-wrap:anywhere}' +
    '.pt-app button.pt-btn:active{transform:translateY(1px);filter:brightness(.92)}' +
    '.pt-text{white-space:pre-wrap;overflow-wrap:anywhere;min-height:1.4em}' +
    '.pt-input{width:100%;min-height:46px;border:1.5px solid #8b8ba7;border-radius:10px;padding:8px 12px;font:16px system-ui,sans-serif;background:#fff;color:#1b1b3a}' +
    '.pt-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:46px}' +
    '.pt-row input{width:24px;height:24px}' +
    '.pt-range{width:100%;height:36px}' +
    '.pt-img{display:block;width:100%;border-radius:10px;object-fit:cover}' +
    '.pt-noimg{display:grid;place-items:center;height:110px;border:1.5px dashed #8b8ba7;border-radius:10px;color:#5a5a78}' +
    '.pt-pad{display:block;width:100%;border-radius:10px;border:1.5px solid #8b8ba7;touch-action:none}' +
    '.pt-field{display:grid;gap:4px}.pt-field span{font-weight:600;font-size:15px}' +
    '.pt-list{border:1.5px solid #8b8ba7;border-radius:10px;overflow:hidden;background:#fff}' +
    '.pt-list button{display:block;width:100%;min-height:46px;padding:8px 14px;border:0;border-bottom:1px solid #d5d7e8;background:#fff;color:#1b1b3a;font:16px system-ui,sans-serif;text-align:left;cursor:pointer;overflow-wrap:anywhere}' +
    '.pt-list button:last-child{border-bottom:0}.pt-list button[aria-pressed=true]{background:#dfe3f5;font-weight:600}' +
    '.pt-bar{height:18px;border-radius:9px;background:#d5d7e8;overflow:hidden}.pt-bar div{height:100%}' +
    '.pt-photo{display:grid;gap:8px}.pt-photo label{display:grid;place-items:center;min-height:46px;border:1.5px solid #1b1b3a;border-radius:10px;background:#fff;font-weight:600;cursor:pointer}' +
    '.pt-photo input{position:absolute;opacity:0;width:1px;height:1px}.pt-photo label:focus-within{outline:3px solid #c2185b}' +
    '.pt-video{display:block;width:100%;border-radius:10px;background:#1b1b3a;aspect-ratio:16/9}' +
    '.pt-stars button{border:0;background:none;font-size:36px;padding:0 4px;cursor:pointer}' +
    '.pt-notice{position:fixed;left:14px;right:14px;bottom:18px;background:#1b1b3a;color:#fff;border-radius:10px;padding:12px 14px;font:15px/1.4 system-ui,sans-serif;overflow-wrap:anywhere}';

  function str(v) { return v === undefined || v === null ? '' : String(v); }
  function num(v, fallback) { var n = Number(v); return isFinite(n) ? n : fallback; }
  function make(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  /*
   * One function per part. Each receives (props, emit) and returns:
   *   el    the element to show (leave out for invisible parts)
   *   apply (key, value) called when a property changes
   *   call  { methodName: function }  for action blocks
   *   stop  clean-up
   */
  var parts = {
    Button: function (p, emit) {
      var el = make('button', 'pt-btn');
      el.type = 'button';
      el.onclick = function () { emit('tap'); };
      return { el: el, apply: function (k, v) {
        if (k === 'text') el.textContent = str(v);
        if (k === 'fill') el.style.background = v;
        if (k === 'color') el.style.color = v;
      } };
    },
    Label: function () {
      var el = make('div', 'pt-text');
      return { el: el, apply: function (k, v) {
        if (k === 'text') el.textContent = str(v);
        if (k === 'size') el.style.fontSize = Math.max(8, num(v, 18)) + 'px';
        if (k === 'color') el.style.color = v;
        if (k === 'align') el.style.textAlign = v;
      } };
    },
    TextBox: function (p, emit) {
      var el = make('input', 'pt-input');
      el.oninput = function () { p.text = el.value; emit('change'); };
      return { el: el, apply: function (k, v) {
        if (k === 'text' && el.value !== str(v)) el.value = str(v);
        if (k === 'hint') { el.placeholder = str(v); el.setAttribute('aria-label', str(v) || 'Text'); }
      } };
    },
    Switch: function (p, emit) {
      var el = make('label', 'pt-row'), t = make('span'), c = make('input');
      c.type = 'checkbox'; el.append(t, c);
      c.onchange = function () { p.on = c.checked; emit('flip'); };
      return { el: el, apply: function (k, v) {
        if (k === 'text') t.textContent = str(v);
        if (k === 'on') c.checked = !!v;
      } };
    },
    Slider: function (p, emit) {
      var el = make('input', 'pt-range');
      el.type = 'range'; el.setAttribute('aria-label', 'Slider');
      el.oninput = function () { p.value = Number(el.value); emit('move'); };
      return { el: el, apply: function () {
        el.min = num(p.min, 0); el.max = num(p.max, 100); el.value = num(p.value, 0);
      } };
    },
    Picture: function () {
      var el = make('div');
      return { el: el, apply: function () {
        el.textContent = '';
        if (!p_src(this.props)) { var n = make('div', 'pt-noimg'); n.textContent = 'No picture yet'; el.append(n); return; }
        var i = make('img', 'pt-img');
        i.src = p_src(this.props); i.alt = str(this.props.alt);
        i.style.height = Math.max(20, num(this.props.height, 160)) + 'px';
        el.append(i);
      } };
    },
    Sketchpad: function (p, emit) {
      var el = make('canvas', 'pt-pad'), g = el.getContext('2d'), down = false;
      el.width = 640;
      function at(e) {
        var r = el.getBoundingClientRect();
        p.lastX = p.x; p.lastY = p.y;
        p.x = Math.round((e.clientX - r.left) * 320 / r.width);
        p.y = Math.round((e.clientY - r.top) * num(p.height, 260) / r.height);
      }
      el.onpointerdown = function (e) {
        down = true; try { el.setPointerCapture(e.pointerId); } catch (err) { /* not captured */ }
        at(e); p.lastX = p.x; p.lastY = p.y; emit('touch');
      };
      el.onpointermove = function (e) { if (down) { at(e); emit('drag'); } };
      el.onpointerup = el.onpointercancel = function () { down = false; };
      return { el: el, apply: function (k, v) {
        // Changing a canvas height also wipes it, so only do that for height.
        if (k === 'height') {
          var h = Math.max(40, num(v, 260));
          el.height = h * 2; el.style.aspectRatio = '320 / ' + h; g.setTransform(2, 0, 0, 2, 0, 0);
        }
        if (k === 'fill') el.style.background = v;
      }, call: {
        line: function (x1, y1, x2, y2) {
          g.strokeStyle = p.ink; g.lineWidth = num(p.thickness, 6); g.lineCap = 'round';
          g.beginPath(); g.moveTo(num(x1, 0), num(y1, 0)); g.lineTo(num(x2, 0), num(y2, 0)); g.stroke();
        },
        dot: function (x, y, r) {
          g.fillStyle = p.ink; g.beginPath(); g.arc(num(x, 0), num(y, 0), Math.max(0, num(r, 5)), 0, 7); g.fill();
        },
        clear: function () { g.clearRect(0, 0, el.width, el.height); }
      } };
    },
    Stars: function (p, emit) {
      var el = make('div', 'pt-stars');
      [1, 2, 3, 4, 5].forEach(function (n) {
        var b = make('button');
        b.type = 'button';
        b.setAttribute('aria-label', n + ' stars');
        b.onclick = function () { p.value = n; draw(); emit('rate'); };
        el.append(b);
      });
      function draw() {
        [].forEach.call(el.children, function (b, i) {
          b.textContent = i < num(p.value, 0) ? '★' : '☆';
          b.style.color = p.color;
        });
      }
      return { el: el, apply: draw };
    },
    Checkbox: function (p, emit) { return parts.Switch(p, function () { emit('change'); }); },
    Dropdown: function (p, emit) {
      var el = make('label', 'pt-field'), t = make('span'), s = make('select', 'pt-input');
      el.append(t, s);
      s.onchange = function () { p.position = s.selectedIndex; p.chosen = p.position ? s.value : ''; emit('choose'); };
      return { el: el, apply: function (k, v) {
        if (k === 'label') t.textContent = str(v);
        if (k === 'items') {
          p.chosen = ''; p.position = 0;
          s.replaceChildren.apply(s, ['Choose…'].concat(rows(v)).map(function (x) { var o = make('option'); o.textContent = o.value = x; return o; }));
        }
      } };
    },
    List: function (p, emit) {
      var el = make('div', 'pt-list');
      return { el: el, apply: function (k, v) {
        if (k !== 'items') return;
        p.chosen = ''; p.position = 0;
        el.replaceChildren.apply(el, rows(v).map(function (x, i) {
          var b = make('button'); b.type = 'button'; b.textContent = x;
          b.onclick = function () {
            p.chosen = x; p.position = i + 1;
            [].forEach.call(el.children, function (c) { c.setAttribute('aria-pressed', c === b); });
            emit('choose');
          };
          return b;
        }));
      } };
    },
    DateBox: function (p, emit) { return picker('date', p, emit); },
    TimeBox: function (p, emit) { return picker('time', p, emit); },
    Progress: function () {
      var el = make('div', 'pt-bar'), fill = make('div');
      el.setAttribute('role', 'progressbar'); el.append(fill);
      return { el: el, apply: function (k, v) {
        if (k === 'value') { var n = Math.min(100, Math.max(0, num(v, 0))); fill.style.width = n + '%'; el.setAttribute('aria-valuenow', n); }
        if (k === 'color') fill.style.background = v;
      } };
    },
    Photo: function (p, emit) {
      var el = make('div', 'pt-photo'), l = make('label'), t = make('span'), f = make('input'), img = make('img', 'pt-img');
      f.type = 'file'; f.accept = 'image/*'; img.alt = 'Your photo'; img.hidden = true;
      l.append(t, f); el.append(l, img);
      f.onchange = function () {
        if (!f.files[0]) return;
        var url = URL.createObjectURL(f.files[0]), big = new Image();
        big.onload = function () { // shrink it, because phone photos are huge
          var k = Math.min(1, 800 / Math.max(big.width, big.height)), c = make('canvas');
          c.width = Math.round(big.width * k); c.height = Math.round(big.height * k);
          c.getContext('2d').drawImage(big, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url); f.value = '';
          p.picture = c.toDataURL('image/jpeg', 0.8); img.src = p.picture; img.hidden = false; emit('take');
        };
        big.onerror = function () { URL.revokeObjectURL(url); host_error('That file is not a picture.'); };
        big.src = url;
      };
      return { el: el, apply: function (k, v) { if (k === 'text') t.textContent = str(v); } };
    },
    Video: function (p, emit) {
      var el = make('video', 'pt-video'); el.controls = true; el.playsInline = true;
      el.onended = function () { emit('finish'); };
      return { el: el, apply: function (k, v) {
        if (k === 'source') { if (media(v, 'video')) el.src = v; else el.removeAttribute('src'); }
      }, call: { play: function () { start(el); }, pause: function () { el.pause(); } }, stop: function () { el.pause(); } };
    },
    Music: function (p, emit) {
      var a = new Audio(); a.onended = function () { emit('finish'); };
      function halt() { a.pause(); if (a.readyState) a.currentTime = 0; }
      return { apply: function (k, v) {
        if (k === 'source') { if (media(v, 'audio')) a.src = v; else a.removeAttribute('src'); }
        if (k === 'volume') a.volume = Math.min(1, Math.max(0, num(v, 80) / 100));
        if (k === 'loop') a.loop = !!v;
      }, call: { play: function () { start(a); }, pause: function () { a.pause(); }, stop: halt }, stop: halt };
    },
    Beeper: function () {
      var ctx = null;
      return { apply: function () {}, call: { play: function (pitch, seconds) {
        ctx = ctx || new AudioContext(); ctx.resume();
        var o = ctx.createOscillator(), g = ctx.createGain(), now = ctx.currentTime;
        var len = Math.min(10, Math.max(0.05, num(seconds, 0.4)));
        o.type = 'triangle'; o.frequency.value = Math.min(8000, Math.max(30, num(pitch, 440)));
        g.gain.setValueAtTime(0.3, now); g.gain.exponentialRampToValueAtTime(0.001, now + len);
        o.connect(g); g.connect(ctx.destination); o.start(now); o.stop(now + len);
      } }, stop: function () { if (ctx) ctx.close(); ctx = null; } };
    },
    Web: function (p, emit) {
      var turn = 0;
      return { apply: function () {}, call: {
        ask: function (url) {
          var mine = ++turn; // only the newest question counts
          if (!/^https?:\/\//i.test(str(url))) { host_error('A web link must start with https://'); return; }
          fetch(str(url), { credentials: 'omit', signal: AbortSignal.timeout(15000) }).then(function (r) {
            return r.text().then(function (text) {
              if (mine !== turn) return;
              p.status = r.status; p.answer = text; emit('answer');
            });
          }).catch(function () { if (mine === turn) { p.status = 0; p.answer = ''; emit('fail'); } });
        },
        // Reads inside a JSON answer: "main.temp" or "items.1.name" (lists count from 1).
        pick: function (path) {
          var v; try { v = JSON.parse(p.answer); } catch (e) { return ''; }
          str(path).split('.').forEach(function (k) {
            if (v === null || typeof v !== 'object') { v = undefined; return; }
            if (Array.isArray(v)) v = v[Number(k) - 1];
            else v = Object.prototype.hasOwnProperty.call(v, k) ? v[k] : undefined;
          });
          return v === undefined || v === null ? '' : typeof v === 'object' && !Array.isArray(v) ? JSON.stringify(v) : v;
        }
      }, stop: function () { turn++; } };
    },
    Location: function (p, emit, host) {
      return { apply: function () {}, call: { find: function () {
        host.locate(function (place) {
          if (!place) { emit('fail'); return; }
          p.latitude = place.latitude; p.longitude = place.longitude; emit('found');
        });
      } } };
    },
    Timer: function (p, emit) {
      var id = null;
      function stop() { clearInterval(id); id = null; }
      return { apply: function (k) {
        if (k !== 'running' && k !== 'every') return;
        stop();
        if (p.running) id = setInterval(function () { emit('tick'); }, Math.max(20, num(p.every, 1) * 1000));
      }, stop: stop };
    },
    Speaker: function (p) {
      return { apply: function () {}, call: { say: function (text) {
        if (!window.speechSynthesis) return;
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(str(text));
        u.lang = p.language; speechSynthesis.speak(u);
      } }, stop: function () { if (window.speechSynthesis) speechSynthesis.cancel(); } };
    },
    Notice: function (p) {
      var box, t;
      function hide() { clearTimeout(t); if (box) box.remove(); box = null; }
      return { apply: function () {}, call: { show: function (text) {
        hide(); box = make('div', 'pt-notice'); box.setAttribute('role', 'status');
        box.textContent = str(text); document.body.append(box);
        t = setTimeout(hide, Math.max(0.5, num(p.seconds, 3)) * 1000);
      } }, stop: hide };
    },
    Store: function (p, emit, host) {
      return { apply: function () {}, call: {
        save: function (value, key) { host.save(str(key), value); },
        read: function (key, fallback) { var v = host.load(str(key)); return v === undefined || v === null ? fallback : v; }
      } };
    }
  };
  function p_src(p) {
    var s = str(p.source);
    return /^(https?:|data:image\/)/i.test(s) ? s : '';
  }

  function media(v, kind) { return new RegExp('^(https?:|data:' + kind + '/)', 'i').test(str(v)); }
  function rows(v) {
    return (Array.isArray(v) ? v : str(v).split('\n')).map(str).filter(function (x) { return x.trim() !== ''; });
  }
  var host_error = function () {}; // run() points this at the real error display
  function start(m) {
    if (!m.getAttribute('src')) { host_error('Choose a file or link to play first.'); return; }
    m.play().catch(function () { host_error('The browser could not play that file.'); });
  }
  function picker(type, p, emit) {
    var el = make('label', 'pt-field'), t = make('span'), i = make('input', 'pt-input');
    i.type = type; el.append(t, i);
    i.onchange = function () { p.value = i.value; emit('change'); };
    return { el: el, apply: function (k, v) {
      if (k === 'label') t.textContent = str(v);
      if (k === 'value') i.value = str(v);
    } };
  }

  /* Build one part. Used by the design preview and by run(). */
  function create(part, emit, host) {
    var props = Object.assign({}, part.props);
    var view = parts[part.type](props, emit || function () {}, host || {});
    view.props = props;
    if (view.el) view.el.classList.add(props.width === 'half' ? 'pt-half' : 'pt-full');
        // Extra settings and events from options.js
    if (view.el) {
      var hold, on = function (name, fn) { view.el.addEventListener(name, fn); };
      on('pointerdown', function () { emit && emit('press'); hold = setTimeout(function () { emit && emit('hold'); }, 1000); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { on(n, function () { clearTimeout(hold); }); });
      on('pointerup', function () { emit && emit('release'); });
      on('dblclick', function () { emit && emit('double'); });
      on('focus', function () { emit && emit('focus'); });
      on('blur', function () { emit && emit('leave'); });
      if (part.type === 'TextBox') on('keydown', function (e) { if (e.key === 'Enter' && emit) emit('enter'); });
      if (part.type === 'Label' || part.type === 'Picture') on('click', function () { emit && emit('tap'); });
    }
    function restyle(k, v) {
      var s = view.el.style;
      if (k === 'enabled') { view.el.inert = !v; s.filter = v ? '' : 'grayscale(1) opacity(.5)'; }
      if (k === 'opacity') s.opacity = Math.min(100, Math.max(0, num(v, 100))) / 100;
      if (k === 'corner') s.borderRadius = Math.max(0, num(v, 10)) + 'px';
      if (k === 'border' || k === 'borderColor') s.border = num(props.border, 0) > 0 ? props.border + 'px solid ' + props.borderColor : '';
      if (k === 'above') s.marginTop = num(v, 0) > 0 ? v + 'px' : '';
      if (k === 'inside') s.padding = num(v, 0) > 0 ? v + 'px' : '';
      if (k === 'tilt') s.transform = num(v, 0) ? 'rotate(' + num(v, 0) + 'deg)' : '';
      if (k === 'shadow') s.boxShadow = v ? '0 4px 12px rgba(27,27,58,.35)' : '';
      if (k === 'textSize') s.fontSize = Math.max(8, num(v, 16)) + 'px';
      if (k === 'bold') s.fontWeight = v ? '800' : '';
      if (k === 'italic') s.fontStyle = v ? 'italic' : '';
      if (k === 'underline') s.textDecoration = v ? 'underline' : '';
      if (k === 'font') s.fontFamily = v;
      if (k === 'lineGap') s.lineHeight = Math.max(0.8, num(v, 1.4));
      if (k === 'filled' || k === 'back') s.background = props.filled ? props.back : '';
      if (k === 'typing') view.el.type = v;
      if (k === 'most') view.el.maxLength = Math.max(1, num(v, 200));
      if (k === 'step') view.el.step = num(v, 1) > 0 ? num(v, 1) : 1;
    }
    function set(k, v) {
      props[k] = v;
      if (view.el) restyle(k, v);
      if (k === 'visible' && view.el) view.el.style.display = v ? '' : 'none';
      view.apply(k, v);
    }
    Object.keys(props).forEach(function (k) { set(k, props[k]); });
    return { el: view.el, props: props, set: set, call: view.call || {}, stop: view.stop || function () {} };
  }

  /* Run a whole project inside `mount`. */
  function run(project, code, mount, host) {
    var live = {}, handlers = {}, steps = 0, depth = 0, roots = {}, moved = false;
    host_error = host.error;
    document.title = project.name;
    project.screens.forEach(function (s) {
      var r = roots[s.id] = make('div', 'pt-app');
      r.style.background = s.fill; r.style.display = 'none';
      mount.append(r);
    });

    function fire(id, event) {
      if (!depth) steps = 0;
      depth++;
      (handlers[id + '.' + event] || []).forEach(function (fn) {
        try { fn(); } catch (err) { host.error(err.message); }
      });
      depth--;
    }
    function show(id, quiet) {
      if (!roots[id]) throw new Error('A block points to a screen that no longer exists.');
      if (depth > 20) throw new Error('Stopped: screens keep opening each other.');
      Object.keys(roots).forEach(function (k) { roots[k].style.display = k === id ? '' : 'none'; });
      moved = true; scrollTo(0, 0);
      if (!quiet) fire('screen:' + id, 'open');
    }
    function need(id) {
      if (!live[id]) throw new Error('A block points to a part that no longer exists.');
      return live[id];
    }
    project.parts.forEach(function (part) {
      live[part.id] = create(part, function (event) { fire(part.id, event); }, host);
      if (live[part.id].el) (roots[part.screen] || roots[project.screens[0].id]).append(live[part.id].el);
    });

    // This object is what generated block code talks to.
    var app = {
      on: function (id, event, fn) { (handlers[id + '.' + event] = handlers[id + '.' + event] || []).push(fn); },
      // Text that is really a number ("5") is handed over as a number, so + adds.
      get: function (id, key) {
        var v = need(id).props[key];
        return typeof v === 'string' && v !== '' && String(Number(v)) === v ? Number(v) : v;
      },
      set: function (id, key, value) { need(id).set(key, value); },
      call: function (id, method) { return need(id).call[method].apply(null, [].slice.call(arguments, 2)); },
      show: function (id) { show(id); },
      later: function (seconds, fn) {
        setTimeout(function () {
          steps = 0;
          try { fn(); } catch (err) { host.error(err.message); }
        }, Math.max(0, num(seconds, 1)) * 1000);
      },
      // Called inside every loop, so a loop that never ends cannot freeze the page.
      step: function () { if (++steps > 200000) throw new Error('Stopped: a loop ran too many times.'); }
    };
    try { new Function('app', code)(app); } catch (err) { host.error(err.message); }
    var first = project.screens[0].id;
    show(first, true);
    moved = false;
    fire('screen', 'start');
    if (!moved) show(first);
    return { stop: function () { Object.keys(live).forEach(function (id) { live[id].stop(); }); Object.keys(roots).forEach(function (id) { roots[id].remove(); }); } };
  }

  return { css: CSS, create: create, run: run };
}

/* Make a complete HTML page that runs a project. mode: 'preview' or 'export'. */
function SupertechPage(project, code, mode, saved) {
  // "<" is escaped so that text typed by a user can never close the script tag.
  var safe = function (v) { return JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' '); };
  var host = mode === 'preview'
    ? 'var mem=' + safe(saved || {}) + ';var host={load:function(k){return mem[k]},' +
      'save:function(k,v){mem[k]=v;parent.postMessage({Supertech:"save",key:k,value:v},"*")},' +
      'error:function(m){parent.postMessage({Supertech:"error",message:m},"*")},' +
      // The builder page asks permission and looks up the place for us.
      'locate:function(cb){waiting.push(cb);parent.postMessage({Supertech:"locate"},"*")}};var waiting=[];' +
      'addEventListener("message",function(e){if(e.source!==parent||!e.data||!("SupertechPlace" in e.data))return;' +
      'waiting.splice(0).forEach(function(cb){cb(e.data.SupertechPlace)})});'
    : 'var pre=' + safe('Supertech-app:' + project.id + ':') + ';var host={' +
      'load:function(k){try{return JSON.parse(localStorage.getItem(pre+k))}catch(e){return null}},' +
      'save:function(k,v){try{localStorage.setItem(pre+k,JSON.stringify(v))}catch(e){}},' +
      'error:function(m){console.error(m)},' +
      'locate:function(cb){if(!navigator.geolocation)return cb(null);navigator.geolocation.getCurrentPosition(' +
      'function(p){cb({latitude:p.coords.latitude,longitude:p.coords.longitude})},function(){cb(null)},{timeout:15000})}};';
  var title = project.name.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>' + title + '</title>' +
    '<style>html,body{margin:0;height:100%}' + SupertechRuntime().css + '</style></head><body><script>' +
    host + 'var rt=(' + SupertechRuntime.toString() + ')();' +
    'rt.run(' + safe(project) + ',' + safe(code) + ',document.body,host);' +
    '</' + 'script></body></html>';
}
