/*
* extras.js - makes the builder easier to use:
*   1. search for parts and blocks      2. undo and redo
*   3. show which block went wrong      4. first-time guide
*   5. help with example blocks
* Load it just before builder.js. It uses window.Builder, which builder.js sets up.
*/
(function () {
var $ = function (id) { return document.getElementById(id); };
function h(tag, props, kids) {
var e = Object.assign(document.createElement(tag), props);
(kids || []).forEach(function (k) { e.append(k); });
return e;
}
var toastTimer;
function toast(text) {
clearTimeout(toastTimer);
document.querySelectorAll('.toast').forEach(function (t) { t.remove(); });
var t = h('div', { className: 'toast', textContent: text }); t.setAttribute('role', 'status');
document.body.append(t);
toastTimer = setTimeout(function () { t.remove(); }, 2500);
}
function matches(text, typed) { // every typed word must be somewhere in the text
text = text.toLowerCase();
return typed.toLowerCase().split(/\s+/).every(function (w) { return text.includes(w); });
}

/* ================= 1. SEARCH ================= */
// Other words people may type
var partWords = { Label: 'heading title words', TextBox: 'input type form', Picture: 'image photo', Switch: 'toggle', Checkbox: 'tick', Dropdown: 'select menu', List: 'rows table', DateBox: 'calendar day', TimeBox: 'clock', Photo: 'camera', Music: 'audio sound mp3', Beeper: 'sound tone', Speaker: 'voice talk', Web: 'api internet', Location: 'gps map', Notice: 'popup alert', Store: 'save database remember', Timer: 'clock wait repeat', Sketchpad: 'canvas draw paint', Progress: 'loading bar' };
var blockWords = { math_arithmetic: 'add plus minus subtract multiply times divide power', logic_compare: 'equals same more less greater', controls_if: 'if else condition', controls_repeat_ext: 'loop again', controls_whileUntil: 'loop', controls_for: 'loop count', controls_forEach: 'loop list', text_join: 'combine add text', math_number: 'number', text: 'words', lists_create_with: 'new list make list', later_do: 'wait delay sleep', go_screen: 'page open next', kit_random: 'pick choose', math_random_int: 'dice', kit_newrecord: 'object dictionary', kit_record2: 'object dictionary', kit_monthly: 'emi loan', kit_addtax: 'gst tax' };

var partFind = h('input', { type: 'search', className: 'find', placeholder: 'Search parts, for example camera' });
partFind.setAttribute('aria-label', 'Search parts');
var partNone = h('p', { className: 'none', textContent: 'No part matches that. Try another word.', hidden: true });
$('palette').before(partFind, partNone);
partFind.oninput = function () {
var typed = partFind.value.trim(), head = null, any = false;
[].forEach.call($('palette').children, function (e) {
    if (e.tagName === 'H3') { head = e; head.hidden = !!typed; return; }
    var name = e.querySelector('strong').textContent;
    e.hidden = !!typed && !matches(e.textContent + ' ' + (partWords[name] || ''), typed);
    if (!e.hidden) { any = true; if (head) head.hidden = false; }
});
partNone.hidden = any;
};

var index = [], found = h('div', { className: 'found', hidden: true });
var blockFind = h('input', { type: 'search', className: 'find', placeholder: 'Search blocks, for example random or date' });
blockFind.setAttribute('aria-label', 'Search blocks');
$('workspace').before(h('div', { className: 'find-bar' }, [blockFind, found]));

function buildIndex() { // read the words on every block in the side menu
var hidden = new Blockly.Workspace();
index = [];
PatangBlocks.toolbox().contents.forEach(function (cat) {
    (cat.contents || []).forEach(function (item) {
    var state = JSON.parse(JSON.stringify(item)); delete state.kind;
    var b = Blockly.serialization.blocks.append(state, hidden), more = [cat.name, blockWords[item.type] || ''];
    b.inputList.forEach(function (input) {
        input.fieldRow.forEach(function (f) {
        if (f instanceof Blockly.FieldDropdown) f.getOptions(false).forEach(function (o) { if (typeof o[0] === 'string') more.push(o[0]); });
        });
    });
    var label = b.toString(70);
    index.push({ state: state, cat: cat.name, colour: cat.colour, label: label, text: label + ' ' + more.join(' ') });
    b.dispose(false);
    });
});
hidden.dispose();
}
function place(state) { // put a new block in the middle of what you can see
var ws = Builder.ws(), v = ws.getMetricsManager().getViewMetrics(true), shift = (ws.getTopBlocks(false).length % 6) * 24;
var copy = JSON.parse(JSON.stringify(state));
copy.x = Math.round(v.left + v.width / 4 + shift); copy.y = Math.round(v.top + v.height / 4 + shift);
var b = Blockly.serialization.blocks.append(copy, ws);
Blockly.common.setSelected(b);
return b;
}
function listBlocks() {
var typed = blockFind.value.trim();
found.hidden = !typed;
if (!typed) return;
// Blocks whose own words match come before blocks that match only by category or menu
var hits = index.filter(function (i) { return matches(i.text, typed); }).sort(function (a, b) { return matches(b.label, typed) - matches(a.label, typed); });
found.replaceChildren.apply(found, hits.slice(0, 40).map(function (i) {
    var tag = h('span', { textContent: i.cat }); tag.style.background = i.colour;
    return h('button', { type: 'button', onclick: function () {
    place(i.state); found.hidden = true; blockFind.value = ''; toast('Block added');
    } }, [tag, i.label]);
}));
if (!hits.length) found.append(h('p', { className: 'none', textContent: 'No block matches that. Blocks for a part appear after you add the part.' }));
}
blockFind.onfocus = function () { buildIndex(); listBlocks(); };
blockFind.oninput = listBlocks;
blockFind.onkeydown = function (e) {
if (e.key === 'Escape') found.hidden = true;
if (e.key === 'Enter' && !found.hidden && found.querySelector('button')) found.querySelector('button').click();
};
document.addEventListener('pointerdown', function (e) { if (!e.target.closest('.find-bar')) found.hidden = true; }, true);

/* ================= 2. UNDO AND REDO ================= */
var steps = [], at = -1, projectId = null, lastKey = '', restoring = false;
var undoBtn = h('button', { className: 'btn small', textContent: '↶', title: 'Undo (Ctrl + Z)', onclick: function () { go(-1); } });
var redoBtn = h('button', { className: 'btn small', textContent: '↷', title: 'Redo (Ctrl + Y)', onclick: function () { go(1); } });
var helpBtn = h('button', { className: 'btn', textContent: 'Help', onclick: openHelp });
undoBtn.setAttribute('aria-label', 'Undo'); redoBtn.setAttribute('aria-label', 'Redo');
$('open-projects').before(undoBtn, redoBtn, helpBtn);

function snapshot(p) { return { name: p.name, screens: p.screens, parts: p.parts, blocks: p.blocks }; }
// Greyed-out marks change by themselves, so they do not count as a step.
function keyOf(p) { return JSON.stringify(snapshot(p), function (k, v) { return k === 'disabledReasons' ? undefined : v; }); }
function buttons() { undoBtn.disabled = at <= 0; redoBtn.disabled = at >= steps.length - 1; }

window.onBuilderSave = function (p) { // builder.js calls this after every change and when a project opens
var key = keyOf(p);
if (p.id !== projectId) { projectId = p.id; steps = [JSON.stringify(snapshot(p))]; at = 0; lastKey = key; openedProject(p); }
else if (restoring) lastKey = key;
else if (key !== lastKey) {
    lastKey = key;
    steps = steps.slice(0, at + 1); steps.push(JSON.stringify(snapshot(p)));
    var size = steps.reduce(function (n, s) { return n + s.length; }, 0); // pictures can be big
    while (steps.length > 2 && (steps.length > 60 || size > 2e7)) size -= steps.shift().length;
    at = steps.length - 1;
}
buttons(); guideCheck();
};
function go(by) {
Builder.saveNow(); // include a change made a moment ago
if (!steps[at + by]) return;
var from = JSON.parse(steps[at]), to = JSON.parse(steps[at + by]);
at += by; restoring = true;
try { Builder.restore(to); } finally { restoring = false; }
clearProblem(); buttons();
var same = function (k) { return JSON.stringify(from[k]) === JSON.stringify(to[k]); };
var what = !same('parts') ? 'parts' : !same('screens') ? 'screens' : !same('blocks') ? 'blocks' : 'name';
toast((by < 0 ? 'Undid' : 'Redid') + ' a change to ' + what);
}
addEventListener('keydown', function (e) {
if (!(e.ctrlKey || e.metaKey) || e.altKey || !/^[zy]$/i.test(e.key)) return;
if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
e.preventDefault(); e.stopPropagation();
go(e.key.toLowerCase() === 'y' || e.shiftKey ? 1 : -1);
}, true);

/* ================= 3. SHOW THE BLOCK THAT WENT WRONG ================= */
javascript.javascriptGenerator.STATEMENT_PREFIX = 'app.at(%1);\n'; // each block says its id before it runs
javascript.javascriptGenerator.addReservedWords('problem');
var bad = null;
var showBtn = h('button', { id: 'show-block', className: 'btn', textContent: 'Show me the block', hidden: true, onclick: function () {
var ws = Builder.ws(), b = bad && ws.getBlockById(bad);
if (!b) return;
Builder.mode(true); ws.centerOnBlock(bad); Blockly.common.setSelected(b);
} });
$('run-error').after(showBtn);
function clearProblem() {
var b = bad && Builder.ws().getBlockById(bad);
if (b) { b.setWarningText(null, 'run'); b.getSvgRoot().classList.remove('problem'); }
bad = null; showBtn.hidden = true;
}
function explain(m) {
if (/is not a function|undefined|null|not iterable/i.test(m)) return 'A block got the wrong kind of value. For example, it needed a list but got text, or a space was left empty.';
if (/call stack/i.test(m)) return 'A function keeps calling itself and never stops.';
if (/invalid array length|invalid count/i.test(m)) return 'A block was given a number that is too big or below zero.';
return m;
}
addEventListener('message', function (e) {
var frame = $('phone-screen').querySelector('iframe');
if (!frame || e.source !== frame.contentWindow || !e.data || e.data.patang !== 'error') return;
var text = explain(String(e.data.message)), id = e.data.block;
setTimeout(function () { // after builder.js has shown the plain message
    $('run-error').textContent = text;
    clearProblem();
    var b = typeof id === 'string' && Builder.ws().getBlockById(id);
    if (!b) return;
    bad = id; b.setWarningText(text, 'run'); b.getSvgRoot().classList.add('problem'); showBtn.hidden = false;
}, 0);
});
$('play').addEventListener('click', function () { clearProblem(); if (guideStep === 2) nextTip(); });

/* ================= 4. FIRST-TIME GUIDE ================= */
var tips = [
['1. Add a part', 'Click Button in the list. It lands on the phone.', function () { return document.querySelector('#palette .part'); }],
['2. Join two blocks', 'Open Blocks. Click Button in the side menu and drag out “when Button1 is tapped”. Then put any other block inside it.', function () { return $('mode-blocks'); }],
['3. Press Play', 'Tap your button on the phone and watch what happens.', function () { return $('play'); }],
['You made an app', 'Your work saves in this browser. Use Save file to keep a copy. Open Help for more examples.', function () { return null; }]
];
var guideStep = -1, startParts = 0, startBlocks = 0, card = h('div', { className: 'guide', hidden: true });
card.setAttribute('role', 'status'); document.body.append(card);
function count() { startParts = Builder.project().parts.length; startBlocks = Builder.ws().getAllBlocks(false).length; }
function showTip(n) {
document.querySelectorAll('.look').forEach(function (e) { e.classList.remove('look'); });
guideStep = n; card.hidden = n < 0;
if (n < 0) { try { localStorage.setItem('patang-guide', 'done'); } catch (e) { /* not saved */ } return; }
var target = tips[n][2](); if (target) target.classList.add('look');
card.replaceChildren(h('h3', { textContent: tips[n][0] }), h('p', { textContent: tips[n][1] }),
    h('div', { className: 'acts' }, [h('button', { className: 'btn', textContent: n === 3 ? 'Done' : 'Skip the guide', onclick: function () { showTip(-1); } })]));
}
function nextTip() { count(); showTip(guideStep + 1); }
function guideCheck() {
if (guideStep === 0 && Builder.project().parts.length > startParts) nextTip();
else if (guideStep === 1 && Builder.ws().getAllBlocks(false).length >= startBlocks + 2) nextTip();
}
function openedProject(p) {
if (guideStep >= 0) { showTip(-1); return; }
var seen = true; try { seen = localStorage.getItem('patang-guide'); } catch (e) { /* treat as seen */ }
if (!seen && !p.parts.length) { count(); showTip(0); }
}

/* ================= 5. HELP WITH EXAMPLES ================= */
var T = function (v) { return { shadow: { type: 'text', fields: { TEXT: v } } }; }, N = function (v) { return { shadow: { type: 'math_number', fields: { NUM: v } } }; };
var B = function (type, fields, inputs, next) { var b = { type: type, fields: fields || {}, inputs: inputs || {} }; if (next) b.next = { block: next }; return { block: b }; };
var say = function (id, value, next) { return B('set_Label', { PART: id.Label, PROP: 'text' }, { VALUE: value }, next && next.block); };
var tapped = function (id, inside) { return B('on_Button_tap', { PART: id.Button }, { DO: inside }).block; };
var box = function (name) { return { VAR: { id: 'help_' + name, name: name, type: '' } }; };
// To add a topic: [title, explanation, function that gives the example blocks]
var topics = [
['Records', 'A record keeps several facts about one thing, each with a name. This one keeps a student’s name and marks, then shows the marks.', function (id) {
    return tapped(id, B('variables_set', box('student'), { VALUE: B('kit_record2', {}, { A: T('name'), B: T('Asha'), C: T('marks'), D: N(90) }) },
    say(id, B('kit_getvalue', {}, { K: T('marks'), R: B('variables_get', box('student')), E: T('no marks') })).block)); }],
['Any part', 'These blocks work on every part you can see. This one shows or hides the label each time you tap.', function (id) {
    return tapped(id, B('any_show', { HOW: 'flip', PART: id.Label })); }],
['Lists', 'A list keeps many things in order. This one picks a random item.', function (id) {
    return tapped(id, say(id, B('kit_random', {}, { L: { block: { type: 'lists_create_with', extraState: { itemCount: 3 }, inputs: { ADD0: B('text', { TEXT: 'Idli' }), ADD1: B('text', { TEXT: 'Dosa' }), ADD2: B('text', { TEXT: 'Poha' }) } } } }))); }],
['Date and time', 'Write dates as year-month-day. This one counts the days left until New Year 2027.', function (id) {
    return tapped(id, say(id, B('kit_between', {}, { A: B('kit_today'), B: T('2027-01-01') }))); }],
['Money', 'This one adds 18 percent tax to 1000 and writes the answer in rupees.', function (id) {
    return tapped(id, say(id, B('kit_money', { S: 'INR' }, { A: B('kit_addtax', {}, { A: N(1000), B: N(18) }) }))); }],
['Waiting', 'Only the blocks inside “after” wait. Blocks below it run straight away.', function (id) {
    return tapped(id, say(id, T('Get ready'), B('later_do', {}, { S: N(2), DO: say(id, T('Go!')) }))); }]
];
var helpWs = null, topic = 0;
var tabs = h('div', { className: 'help-tabs' }), words = h('p'), area = h('div', { id: 'help-blocks' });
var dialog = h('dialog', { id: 'help' }, [h('h2', { textContent: 'How the blocks work' }), tabs, words, area,
h('div', { className: 'dialog-end' }, [
    h('button', { className: 'btn main', textContent: 'Add this example to my app', onclick: useExample }),
    h('button', { className: 'btn', textContent: 'Show the first-time guide', onclick: function () { dialog.close(); Builder.stop(); Builder.mode(false); partFind.value = ''; partFind.oninput(); count(); showTip(0); } }),
    h('button', { className: 'btn', textContent: 'Close', onclick: function () { dialog.close(); } })])]);
dialog.setAttribute('aria-label', 'Help'); document.body.append(dialog);
topics.forEach(function (t, i) { tabs.append(h('button', { textContent: t[0], onclick: function () { showTopic(i); } })); });

function openHelp() {
dialog.showModal();
if (!helpWs) helpWs = Blockly.inject(area, { readOnly: true, sounds: false, theme: PatangBlocks.theme, media: 'vendor/blockly/media/', renderer: 'thrasos', move: { scrollbars: true, drag: true, wheel: false }, zoom: { startScale: 0.85 } });
showTopic(topic);
}
function showTopic(i) {
topic = i; words.textContent = topics[i][1];
[].forEach.call(tabs.children, function (b, n) { b.setAttribute('aria-pressed', n === i); });
var demo = { screens: [{ id: 'home', name: 'Home' }], parts: [newPart('Button', 'b', 'Button1'), newPart('Label', 'l', 'Label1')] };
helpWs.clear();
PatangBlocks.use(demo); // the example shows its own Button1 and Label1
try { Blockly.serialization.blocks.append(Object.assign(topics[i][2]({ Button: 'b', Label: 'l' }), { x: 16, y: 16 }), helpWs); }
finally { PatangBlocks.use(Builder.project()); }
Blockly.svgResize(helpWs);
}
function useExample() {
var id = {};
['Button', 'Label'].forEach(function (type) {
    var find = function () { return Builder.project().parts.filter(function (p) { return p.type === type; }); };
    if (!find().length) Builder.add(type);
    id[type] = find()[0].id;
});
dialog.close(); Builder.stop(); Builder.mode(true);
var b = place(topics[topic][2](id));
Builder.ws().centerOnBlock(b.id);
toast('Example added. Press Play to try it.');
}

// Help that appears when the mouse rests on a block
var hints = {
kit_newrecord: 'Makes a record with nothing in it yet.', kit_record2: 'Makes a record with two named values.',
kit_getvalue: 'Finds one value by its name. If the name is not there, you get the last value instead.',
kit_setvalue: 'Adds a named value, or replaces it if the name is already there.', kit_addvalue: 'Adds to a number in the record. Good for scores.',
kit_removevalue: 'Takes one named value out of the record.', kit_hasname: 'True if the record has a value with this name.',
kit_names: 'Gives a list of all the names, or all the values.', kit_recordsize: 'How many named values are in the record.',
kit_merge: 'Makes one record from two. If both have a name, the second one wins.', kit_write: 'Turns a record or list into text, so you can save or send it.',
kit_read: 'Turns JSON text back into a record or list.', any_show: 'Shows, hides or flips any part.',
any_use: 'Turns a part on or off. A part that is off turns grey and cannot be tapped.', any_change: 'Adds to a setting. Use a number below zero to make it smaller.',
try_do: 'If a block in “try” fails, the blocks below it run instead of showing an error.', note_only: 'A note for people. It does nothing when the app runs.'
};
Object.keys(hints).forEach(function (type) {
var def = Blockly.Blocks[type], init = def.init;
def.init = function () { init.call(this); this.setTooltip(hints[type]); };
});
})();