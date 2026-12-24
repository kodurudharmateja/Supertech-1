/* builder.js - the app builder: parts, inspector, blocks, play, save and export. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'Supertech-projects';
  var rt = SupertechRuntime(), ws, project, selected = 'screen', current, running = false, saveTimer;
  document.head.appendChild(document.createElement('style')).textContent = rt.css;

  function h(tag, props, kids) {
    var e = Object.assign(document.createElement(tag), props);
    (kids || []).forEach(function (k) { e.append(k); });
    return e;
  }
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  var partById = function (id) { return project.parts.find(function (p) { return p.id === id; }); };

  /* ---- storage: one entry per project ---- */
  function all() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function store(map) {
    try { localStorage.setItem(KEY, JSON.stringify(map)); return true; } catch (e) { return false; }
  }
  function saveNow() {
    clearTimeout(saveTimer);
    if (!project) return;
    project.blocks = Blockly.serialization.workspaces.save(ws);
    project.edited = Date.now();
    var map = all(); map[project.id] = project;
    $('saved').textContent = store(map) ? 'Saved' : 'Not saved. Use Save file.';
  }
  function changed() { $('saved').textContent = 'Saving…'; clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 400); }
  addEventListener('pagehide', saveNow);

  /* ---- opening projects ---- */
  function blank() {
    return { name: 'My app', screens: [{ id: 'home', name: 'Home', fill: '#ffffff' }], parts: [], blocks: {} };
  }
  /* Files come from other people, so keep only what we recognise. */
  function clean(raw) {
    if (!raw || !Array.isArray(raw.parts)) throw new Error('not a project');
    raw = upgradeProject(raw);
    var seen = {}, known = {};
    var out = { id: uid(), name: String(raw.name || 'My app').slice(0, 60), blocks: raw.blocks || {}, memory: {} };
    out.screens = (Array.isArray(raw.screens) ? raw.screens : []).filter(function (s) {
      var ok = s && /^[\w-]+$/.test(s.id) && !known[s.id];
      if (ok) known[s.id] = true;
      return ok;
    }).map(function (s) { return { id: s.id, name: String(s.name || 'Screen').slice(0, 30), fill: colour(s.fill, '#ffffff') }; });
    if (!out.screens.length) throw new Error('no screens');
    out.parts = raw.parts.filter(function (p) {
      var ok = p && Object.prototype.hasOwnProperty.call(PARTS, p.type) && /^[\w-]+$/.test(p.id) && p.id !== 'screen' && !seen[p.id];
      if (ok) seen[p.id] = true;
      return ok;
    }).map(function (p) {
      var part = newPart(p.type, p.id, String(p.name || p.type).slice(0, 40));
      part.screen = known[p.screen] ? p.screen : out.screens[0].id;
      PARTS[p.type].props.forEach(function (d) {
        var v = p.props && p.props[d.key];
        if (v === undefined) return;
        if (d.kind === 'number') { if (isFinite(v)) part.props[d.key] = Number(v); }
        else if (d.kind === 'bool') part.props[d.key] = !!v;
        else if (d.kind === 'color') part.props[d.key] = colour(v, d.value);
        else if (d.kind === 'choice') { if (d.options.some(function (o) { return o[1] === v; })) part.props[d.key] = v; }
        else if (d.kind !== 'hidden') part.props[d.key] = String(v);
      });
      return part;
    });
    return out;
  }
  function colour(v, fallback) { return /^#[0-9a-f]{6}$/i.test(v) ? v : fallback; }

  function open(p) {
    stop();
    project = upgradeProject(p); selected = 'screen'; current = project.screens[0].id;
    SupertechBlocks.use(project);
    loadBlocks(project.blocks);
    ws.clearUndo();
    $('project-name').value = project.name;
    try { history.replaceState(null, '', '?project=' + project.id); } catch (e) { /* some browsers block this for local files */ }
    refresh(); saveNow();
  }
  function loadBlocks(state) {
    Blockly.Events.disable();
    try { ws.clear(); Blockly.serialization.workspaces.load(state || {}, ws); }
    catch (e) { showError('Some blocks could not be opened.'); }
    finally { Blockly.Events.enable(); }
  }
  /* Redraw the parts everywhere after they are added, renamed or removed. */
  function refresh() {
    ws.updateToolbox(SupertechBlocks.toolbox());
    drawPhone(); drawInspector();
  }

  /* ---- phone: design view ---- */
  function drawPhone() {
    $('phone-name').textContent = project.name;
    drawScreens();
    if (running) return;
    var root = h('div', { className: 'pt-app design' });
    root.style.background = screenById(current).fill;
    root.onclick = function () { select('screen'); };
    $('hidden-parts').replaceChildren();
    project.parts.forEach(function (part) {
      var pick = function (e) { e.stopPropagation(); select(part.id); };
      if (PARTS[part.type].invisible) {
        var chip = h('button', { className: 'chip', textContent: PARTS[part.type].icon + ' ' + part.name, onclick: pick });
        chip.setAttribute('aria-pressed', selected === part.id);
        $('hidden-parts').append(chip); return;
      }
      if (part.screen !== current) return;
      var view = rt.create(part);
      view.el.inert = true; view.el.style.display = '';
      var box = h('div', { className: 'slot ' + (part.props.width === 'half' ? 'pt-half' : 'pt-full') + (selected === part.id ? ' on' : '') + (part.props.visible ? '' : ' ghost'), tabIndex: 0, draggable: true, onclick: pick }, [view.el]);
      box.setAttribute('role', 'button'); box.setAttribute('aria-label', part.name + ', ' + part.type);
      box.onkeydown = function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); }
        if (e.key === 'Delete') remove(part.id);
      };
      box.ondragstart = function (e) { e.dataTransfer.setData('text/plain', 'part:' + part.id); };
      box.ondragover = function (e) { e.preventDefault(); };
      box.ondrop = function (e) { e.preventDefault(); e.stopPropagation(); drop(e, part.id); };
      root.append(box);
    });
    if (!root.children.length) root.append(h('p', { className: 'empty', textContent: 'Your screen is empty. Click a part to add it here.' }));
    root.ondragover = function (e) { e.preventDefault(); };
    root.ondrop = function (e) { e.preventDefault(); drop(e, null); };
    $('phone-screen').replaceChildren(root);
  }
  function screenById(id) { return project.screens.find(function (s) { return s.id === id; }); }
  function drawScreens() {
    $('screens').hidden = running;
    $('screens').replaceChildren.apply($('screens'), project.screens.map(function (s) {
      var b = h('button', { textContent: s.name, onclick: function () { current = s.id; select('screen'); } });
      b.setAttribute('aria-pressed', s.id === current);
      return b;
    }).concat(h('button', { className: 'add', textContent: '+ Screen', onclick: function () {
      var n = project.screens.length + 1;
      while (project.screens.some(function (s) { return s.name === 'Screen' + n; })) n++;
      current = uid(); selected = 'screen';
      project.screens.push({ id: current, name: 'Screen' + n, fill: '#ffffff' });
      refresh(); changed();
    } })));
  }
  function dropBlocks(test) {
    ws.getAllBlocks(false).filter(test).forEach(function (b) { if (!b.disposed) b.dispose(true); });
    ws.clearUndo(); // undo must not bring back blocks for something that is gone
  }
  function removeScreen() {
    var ids = {}, id = current;
    project.parts.forEach(function (p) { if (p.screen === id) ids[p.id] = true; });
    var test = function (b) { return b.getFieldValue('SCREEN') === id || ids[b.getFieldValue('PART')]; };
    if (!confirm('Remove the screen ' + screenById(id).name + ', its ' + Object.keys(ids).length + ' part(s) and the blocks that use them?')) return;
    dropBlocks(test);
    project.parts = project.parts.filter(function (p) { return !ids[p.id]; });
    project.screens = project.screens.filter(function (s) { return s.id !== id; });
    current = project.screens[0].id; selected = 'screen';
    refresh(); changed();
  }
  function drop(e, beforeId) {
    var d = e.dataTransfer.getData('text/plain').split(':');
    if (d[0] === 'new' && PARTS[d[1]]) add(d[1], beforeId);
    if (d[0] === 'part' && d[1] !== beforeId && partById(d[1])) {
      var part = partById(d[1]);
      project.parts.splice(project.parts.indexOf(part), 1);
      project.parts.splice(beforeId ? project.parts.indexOf(partById(beforeId)) : project.parts.length, 0, part);
      select(part.id); changed();
    }
  }
  function select(id) { selected = id; drawPhone(); drawInspector(); }

  function add(type, beforeId) {
    stop();
    var n = 1;
    while (project.parts.some(function (p) { return p.name === type + n; })) n++;
    var part = newPart(type, uid(), type + n);
    part.screen = current;
    project.parts.splice(beforeId ? project.parts.indexOf(partById(beforeId)) : project.parts.length, 0, part);
    selected = part.id; refresh(); changed();
  }
  function remove(id) {
    var used = ws.getAllBlocks(false).filter(function (b) { return b.getFieldValue('PART') === id; });
    if (used.length && !confirm('Remove ' + partById(id).name + ' and the ' + used.length + ' block(s) that use it?')) return;
    dropBlocks(function (b) { return b.getFieldValue('PART') === id; });
    project.parts = project.parts.filter(function (p) { return p.id !== id; });
    selected = 'screen'; refresh(); changed();
  }
  function move(id, by) {
    var part = partById(id), i = project.parts.indexOf(part), j = i + by;
    var skip = function (p) { return p.screen !== part.screen || PARTS[p.type].invisible; };
    while (project.parts[j] && skip(project.parts[j])) j += by;
    if (!project.parts[j]) return;
    project.parts.splice(j, 0, project.parts.splice(i, 1)[0]);
    drawPhone(); changed();
  }

  /* ---- inspector ---- */
  function field(def, value, onchange) {
    var input;
    if (def.kind === 'choice') {
      input = h('select', {}, def.options.map(function (o) { return h('option', { textContent: o[0], value: o[1] }); }));
      input.value = value; input.onchange = function () { onchange(input.value); };
    } else if (def.kind === 'bool') {
      input = h('input', { type: 'checkbox', checked: value });
      input.onchange = function () { onchange(input.checked); };
    } else if (def.kind === 'long') {
      input = h('textarea', { value: value, rows: 3 });
      input.oninput = function () { onchange(input.value); };
    } else if (def.kind === 'image' || def.kind === 'audio') {
      var most = def.kind === 'image' ? 700 : 1500, what = def.kind === 'image' ? 'picture' : 'sound';
      input = h('input', { type: 'url', value: /^data:/.test(value) ? '' : value, placeholder: 'https:// link to a ' + what });
      input.oninput = function () { onchange(input.value); };
      var file = h('input', { type: 'file', accept: def.kind + '/*' });
      file.setAttribute('aria-label', 'Choose a ' + what + ' from this device');
      file.onchange = function () {
        var f = file.files[0]; if (!f) return;
        if (f.size > most * 1000) { alert('Please choose a ' + what + ' smaller than ' + most + ' KB.'); file.value = ''; return; }
        var r = new FileReader(); r.onload = function () { input.value = ''; onchange(r.result); }; r.readAsDataURL(f);
      };
      return h('div', { className: 'field wide' }, [h('label', {}, [h('span', { textContent: def.label }), input]), file]);
    } else {
      input = h('input', { type: def.kind === 'color' ? 'color' : /^(number|date|time)$/.test(def.kind) ? def.kind : 'text', value: value, step: 'any' });
      input.oninput = function () { onchange(def.kind === 'number' ? Number(input.value) : input.value); };
    }
    return h('label', { className: 'field' + (/text|long/.test(def.kind) ? ' wide' : '') }, [h('span', { textContent: def.label }), input]);
  }
  /* A name box for a part or a screen. Names must be different from each other. */
  function nameField(thing, all, max) {
    var box = field({ label: 'Name', kind: 'text' }, thing.name, function () {});
    var input = box.querySelector('input'); input.maxLength = max; input.oninput = null;
    input.onchange = function () {
      var v = input.value.trim();
      if (!v || all.some(function (o) { return o !== thing && o.name === v; })) { input.value = thing.name; return; }
      thing.name = v;
      loadBlocks(Blockly.serialization.workspaces.save(ws)); // redraw blocks with the new name
      ws.updateToolbox(SupertechBlocks.toolbox()); drawPhone(); changed();
    };
    return box;
  }
  function drawInspector() {
    var box = $('inspector'), part = partById(selected);
    if (!part) {
      var screen = screenById(current);
      box.replaceChildren(h('h2', { textContent: 'Screen' }), h('div', { className: 'fields' }, [
        nameField(screen, project.screens, 30),
        field({ label: 'Background', kind: 'color' }, screen.fill, function (v) { screen.fill = v; drawPhone(); changed(); })]),
        project.screens.length > 1 ? h('div', { className: 'acts' }, [h('button', { className: 'btn', textContent: 'Remove screen', onclick: removeScreen })]) : '',
        h('p', { className: 'hint', textContent: 'Click a part on the phone to change it.' }));
      return;
    }
    var name = nameField(part, project.parts, 40);
    var place = project.screens.length > 1 && !PARTS[part.type].invisible ? [field({ label: 'On screen', kind: 'choice',
      options: project.screens.map(function (s) { return [s.name, s.id]; }) }, part.screen, function (v) { part.screen = current = v; select(part.id); changed(); })] : [];
    var btn = function (text, fn) { return h('button', { className: 'btn', textContent: text, onclick: fn }); };
    box.replaceChildren(h('h2', { textContent: part.type }), h('div', { className: 'fields' }, [name].concat(place,
      PARTS[part.type].props.filter(function (d) { return d.kind !== 'hidden'; }).map(function (d) {
        return field(d, part.props[d.key], function (v) { part.props[d.key] = v; drawPhone(); changed(); });
      }))), h('div', { className: 'acts' }, [
        btn('Move up', function () { move(part.id, -1); }), btn('Move down', function () { move(part.id, 1); }), btn('Remove', function () { remove(part.id); })]));
  }

  /* ---- play ---- */
  var placeOk = null; // has this run been allowed to use the location?
  function showError(text) { $('run-error').textContent = text; }
  function stop() {
    if (!running) return;
    running = false; $('play').textContent = 'Play'; drawPhone();
  }
  function play() {
    if (running) return stop();
    showError(''); running = true; placeOk = null; drawScreens(); $('play').textContent = 'Stop';
    $('hidden-parts').replaceChildren();
    var frame = h('iframe', { title: project.name + ', running' });
    frame.setAttribute('sandbox', 'allow-scripts'); // the app cannot reach this page or its saved projects
    frame.srcdoc = SupertechPage(project, SupertechBlocks.code(ws), 'preview', project.memory);
    $('phone-screen').replaceChildren(frame);
  }
  addEventListener('message', function (e) {
    var frame = $('phone-screen').querySelector('iframe');
    if (!frame || e.source !== frame.contentWindow || !e.data) return;
    if (e.data.Supertech === 'error') showError(String(e.data.message));
    if (e.data.Supertech === 'locate') {
      var reply = function (place) { if (frame.isConnected) frame.contentWindow.postMessage({ SupertechPlace: place }, '*'); };
      if (placeOk === null) placeOk = confirm('This app wants to know where you are. Allow it for this run?');
      if (!placeOk || !navigator.geolocation) { reply(null); return; }
      navigator.geolocation.getCurrentPosition(function (p) {
        reply({ latitude: p.coords.latitude, longitude: p.coords.longitude });
      }, function () { reply(null); }, { timeout: 15000 });
    }
    if (e.data.Supertech === 'save') { project.memory = project.memory || {}; project.memory[String(e.data.key)] = e.data.value; changed(); }
  });

  /* ---- files ---- */
  function download(name, text, type) {
    var a = h('a', { href: URL.createObjectURL(new Blob([text], { type: type })), download: name });
    a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  var fileName = function () { return project.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'app'; };
  $('save-file').onclick = function () { saveNow(); download(fileName() + '.json', JSON.stringify(project, null, 1), 'application/json'); };
  $('export-app').onclick = function () {
    var copy = Object.assign({}, project); delete copy.blocks; delete copy.memory;
    download(fileName() + '.html', SupertechPage(copy, SupertechBlocks.code(ws), 'export'), 'text/html');
  };

  /* ---- projects window ---- */
  function listProjects() {
    var map = all(), ids = Object.keys(map).sort(function (a, b) { return map[b].edited - map[a].edited; });
    $('project-list').replaceChildren.apply($('project-list'), ids.map(function (id) {
      var del = h('button', { className: 'btn', textContent: 'Delete', disabled: id === project.id, onclick: function () {
        if (!confirm('Delete ' + map[id].name + '? This cannot be undone.')) return;
        var m = all(); delete m[id]; store(m); listProjects();
      } });
      del.setAttribute('aria-label', 'Delete ' + map[id].name);
      return h('li', {}, [h('button', { className: 'link', textContent: map[id].name + (id === project.id ? ' (open now)' : ''), onclick: function () {
        saveNow(); open(all()[id]); $('projects').close();
      } }), del]);
    }));
  }
  $('open-projects').onclick = function () { saveNow(); listProjects(); $('projects').showModal(); };
  $('close-projects').onclick = function () { $('projects').close(); };
  [['Blank app', blank]].concat(Object.keys(TEMPLATES).map(function (k) { return [TEMPLATES[k].name, function () { return TEMPLATES[k]; }]; }))
    .forEach(function (n) {
      $('new-list').append(h('button', { className: 'btn', textContent: n[0], onclick: function () { saveNow(); open(clean(n[1]())); $('projects').close(); } }));
    });
  $('open-file').onchange = function () {
    var f = this.files[0], self = this; if (!f) return;
    f.text().then(function (text) { var p = clean(JSON.parse(text)); saveNow(); open(p); $('projects').close(); })
      .catch(function () { alert('That file is not a Supertech project.'); }).finally(function () { self.value = ''; });
  };

  /* ---- top bar and palette ---- */
  $('play').onclick = play;
  $('project-name').oninput = function () { project.name = this.value || 'My app'; drawPhone(); changed(); };
  function mode(blocks) {
    $('parts-view').hidden = blocks; $('blocks-view').hidden = !blocks;
    $('mode-parts').setAttribute('aria-pressed', !blocks); $('mode-blocks').setAttribute('aria-pressed', blocks);
    if (blocks) { Blockly.svgResize(ws); ws.scroll(20, 20); } else ws.hideChaff();
  }
  $('mode-parts').onclick = function () { mode(false); };
  $('mode-blocks').onclick = function () { mode(true); };
  PART_GROUPS.forEach(function (group) {
    $('palette').append(h('h3', { textContent: group }));
    Object.keys(PARTS).filter(function (t) { return PARTS[t].group === group; }).forEach(addToShelf);
  });
  function addToShelf(type) {
    var icon = h('span', { className: 'icon', textContent: PARTS[type].icon });
    icon.style.background = PARTS[type].color; icon.setAttribute('aria-hidden', 'true');
    var b = h('button', { className: 'part', draggable: true, onclick: function () { add(type); } },
      [icon, h('span', {}, [h('strong', { textContent: type }), h('small', { textContent: PARTS[type].about })])]);
    b.ondragstart = function (e) { e.dataTransfer.setData('text/plain', 'new:' + type); };
    $('palette').append(b);
  }

  /* ---- start ---- */
  document.fonts.load('600 12pt Mukta').finally(function () {
    var ask = new URLSearchParams(location.search), first;
    if (Object.prototype.hasOwnProperty.call(TEMPLATES, ask.get('template'))) first = clean(TEMPLATES[ask.get('template')]);
    else {
      var map = all(), latest = Object.keys(map).sort(function (a, b) { return map[b].edited - map[a].edited; })[0];
      first = map[ask.get('project')] || map[latest] || clean(blank());
    }
    SupertechBlocks.use(first);
    ws = Blockly.inject('workspace', {
      toolbox: SupertechBlocks.toolbox(), theme: SupertechBlocks.theme, media: 'vendor/blockly/media/', renderer: 'thrasos', trashcan: true,
      sounds: location.protocol !== 'file:', // browsers block sound files when opened from a folder
      zoom: { controls: true, wheel: false, startScale: 0.9 }, move: { scrollbars: true, drag: true, wheel: true }
    });
    ws.addChangeListener(Blockly.Events.disableOrphans); // grey out blocks that are not inside a "when"
    ws.addChangeListener(function (e) { if (!e.isUiEvent) changed(); });
    open(first);
  });
})();
