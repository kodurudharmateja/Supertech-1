/* home.js - the working example on the front page: real blocks beside the real app. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var ws = Blockly.inject('demo-blocks', {
    readOnly: true, sounds: false, theme: SupertechBlocks.theme, media: 'vendor/blockly/media/', renderer: 'thrasos',
    move: { scrollbars: true, drag: true, wheel: false }, zoom: { startScale: innerWidth < 700 ? 0.6 : 0.8 }
  });
  function show(key) {
    var project = Object.assign(upgradeProject(TEMPLATES[key]), { id: 'demo' });
    SupertechBlocks.use(project);
    Blockly.serialization.workspaces.load(project.blocks, ws);
    Blockly.renderManagement.finishQueuedRenders().then(function () { ws.scroll(4, 4); });
    $('demo-note').textContent = project.blurb + ' These blocks are the whole program.';
    $('demo-name').textContent = project.name;
    var frame = document.createElement('iframe');
    frame.title = project.name + ', running';
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.srcdoc = SupertechPage(project, SupertechBlocks.code(ws), 'preview');
    $('demo-screen').replaceChildren(frame);
    [].forEach.call($('demo-tabs').children, function (b) { b.setAttribute('aria-pressed', b.dataset.key === key); });
  }
  Object.keys(TEMPLATES).forEach(function (key) {
    var b = document.createElement('button');
    b.dataset.key = key; b.textContent = TEMPLATES[key].name;
    b.onclick = function () { show(key); };
    $('demo-tabs').append(b);
  });
  // Wait for the fonts, because Blockly measures text to size each block.
  document.fonts.load('600 12pt Mukta').finally(function () { show('counter'); });
})();
