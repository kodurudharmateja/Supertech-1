/*
* more-blocks.js - a big set of extra blocks.
* Load it after blocks.js.
*
* Most blocks are ONE call to add():
*   add(category, name, words, inputs, function, 'do')
*   words     %1 %2 ... mark where the inputs go
*   inputs    [NAME, default]: text or number = a starting value, LIST or RECORD = an empty slot,
*             an array = a menu of choices
*   function  what the block does. It is copied into the finished app, so it must not
*             use anything from outside itself, except `app`.
*   'do'      write this only for blocks that do something and give no answer back
*/
(function () {
var gen = javascript.javascriptGenerator, Order = javascript.Order;
var LIST = {}, RECORD = {}, ANY = {};
var project = null, extra = {};
var colours = { Math: '#4527A0', Text: '#00695C', Lists: '#6D4C41', Logic: '#1565C0', Colours: '#C2185B', Records: '#00695C', 'Date and time': '#AD5A00', Money: '#2E7D32', 'Any part': '#37474F', Loops: '#2E7D32' };
gen.addReservedWords('kit');

function menu(names) { return names.map(function (n) { return [n, n]; }); }
function starter(v) {
return typeof v === 'number' ? { shadow: { type: 'math_number', fields: { NUM: v } } } : { shadow: { type: 'text', fields: { TEXT: v } } };
}
function shelve(cat, type, inputs) {
(extra[cat] = extra[cat] || []).push(inputs ? { kind: 'block', type: type, inputs: inputs } : { kind: 'block', type: type });
}
function add(cat, name, words, inputs, fn, isDo) {
var type = 'kit_' + name, start = {};
inputs.forEach(function (i) { if (typeof i[1] === 'number' || typeof i[1] === 'string') start[i[0]] = starter(i[1]); });
Blockly.Blocks[type] = { init: function () {
    var json = { message0: words, args0: inputs.map(function (i) {
    return Array.isArray(i[1]) ? { type: 'field_dropdown', name: i[0], options: i[1] } : { type: 'input_value', name: i[0] };
    }), colour: colours[cat], inputsInline: true };
    if (isDo) { json.previousStatement = null; json.nextStatement = null; } else json.output = null;
    this.jsonInit(json);
} };
gen.forBlock[type] = function (b, g) {
    var f = g.provideFunction_('kit_' + name, ['var ' + g.FUNCTION_NAME_PLACEHOLDER_ + ' = ' + fn.toString() + ';']);
    var code = f + '(' + inputs.map(function (i) {
    if (Array.isArray(i[1])) return JSON.stringify(b.getFieldValue(i[0]));
    return g.valueToCode(b, i[0], Order.NONE) || (i[1] === LIST ? '[]' : i[1] === RECORD ? '{}' : i[1] === ANY ? '""' : JSON.stringify(i[1]));
    }).join(', ') + ')';
    return isDo ? code + ';\n' : [code, Order.FUNCTION_CALL];
};
shelve(cat, type, start);
}

/* ================= MATH ================= */
add('Math', 'double', 'double of %1', [['A', 5]], function (a) { return a * 2; });
add('Math', 'decimals', 'round %1 to %2 decimals', [['A', 3.14159], ['B', 2]], function (a, b) { return Number(Number(a).toFixed(Math.min(20, Math.max(0, b)))); });
add('Math', 'root', 'root number %1 of %2', [['A', 3], ['B', 27]], function (n, x) { return Number(Math.pow(x, 1 / n).toFixed(12)); });
add('Math', 'log', 'log of %1 in base %2', [['A', 8], ['B', 2]], function (x, b) { return Number((Math.log(x) / Math.log(b)).toFixed(12)); });
add('Math', 'gcd', 'biggest number that divides %1 and %2', [['A', 12], ['B', 18]], function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { app.step(); var t = b; b = a % b; a = t; } return a; });
add('Math', 'lcm', 'smallest number both %1 and %2 divide', [['A', 4], ['B', 6]], function (a, b) { var x = Math.abs(a), y = Math.abs(b); while (y) { app.step(); var t = y; y = x % y; x = t; } return x ? Math.abs(a * b) / x : 0; });
add('Math', 'factorial', 'factorial of %1', [['A', 5]], function (n) { var r = 1; for (var i = 2; i <= Math.min(n, 170); i++) r *= i; return r; });
add('Math', 'fibonacci', 'Fibonacci number %1', [['A', 10]], function (n) { var a = 0, b = 1; for (var i = 0; i < Math.min(n, 1000); i++) { var t = a + b; a = b; b = t; } return a; });
add('Math', 'digitsum', 'add up the digits of %1', [['A', 1234]], function (n) { return String(n).replace(/\D/g, '').split('').reduce(function (s, d) { return s + Number(d); }, 0); });
add('Math', 'tobase', 'write %1 in %2', [['A', 10], ['B', [['binary', '2'], ['octal', '8'], ['hexadecimal', '16']]]], function (n, b) { return Math.trunc(n).toString(Number(b)).toUpperCase(); });
add('Math', 'frombase', 'read %1 as %2', [['A', '1010'], ['B', [['binary', '2'], ['octal', '8'], ['hexadecimal', '16']]]], function (t, b) { return parseInt(t, Number(b)) || 0; });
add('Math', 'distance', 'distance from x %1 y %2 to x %3 y %4', [['A', 0], ['B', 0], ['C', 3], ['D', 4]], function (a, b, c, d) { return Math.hypot(c - a, d - b); });
add('Math', 'scale', 'change %1 from range %2 to %3 into range %4 to %5', [['A', 5], ['B', 0], ['C', 10], ['D', 0], ['E', 100]], function (v, a, b, c, d) { return b === a ? c : c + (v - a) * (d - c) / (b - a); });
add('Math', 'area', 'area of a %1 size %2 by %3', [['S', menu(['rectangle', 'triangle', 'circle', 'oval'])], ['A', 4], ['B', 5]], function (s, a, b) { return s === 'rectangle' ? a * b : s === 'triangle' ? a * b / 2 : s === 'circle' ? Math.PI * a * a : Math.PI * a * b; });
add('Math', 'convert', 'change %1 from %2', [['A', 100], ['U', menu(['°C to °F', '°F to °C', 'km to miles', 'miles to km', 'kg to pounds', 'pounds to kg', 'cm to inches', 'inches to cm', 'metres to feet', 'feet to metres', 'litres to gallons', 'gallons to litres'])]], function (v, u) {
v = Number(v);
if (u === '°C to °F') return v * 9 / 5 + 32;
if (u === '°F to °C') return (v - 32) * 5 / 9;
var k = { km: 0.621371, kg: 2.204623, cm: 0.393701, metres: 3.28084, litres: 0.264172 }, back = { miles: 'km', pounds: 'kg', inches: 'cm', feet: 'metres', gallons: 'litres' };
var from = u.split(' ')[0];
return Number((k[from] ? v * k[from] : v / k[back[from]]).toFixed(6));
});

/* ================= MONEY ================= */
add('Money', 'percent', '%1 percent of %2', [['A', 18], ['B', 500]], function (a, b) { return a * b / 100; });
add('Money', 'percentof', '%1 is what percent of %2', [['A', 45], ['B', 60]], function (a, b) { return Number(b) ? a / b * 100 : 0; });
add('Money', 'change', 'percent change from %1 to %2', [['A', 80], ['B', 100]], function (a, b) { return Number(a) ? (b - a) / a * 100 : 0; });
add('Money', 'addtax', '%1 with %2 percent added', [['A', 1000], ['B', 18]], function (a, b) { return a * (100 + Number(b)) / 100; });
add('Money', 'discount', '%1 with %2 percent off', [['A', 1000], ['B', 25]], function (a, b) { return a * (100 - b) / 100; });
add('Money', 'simple', 'simple interest on %1 at %2 percent for %3 years', [['A', 1000], ['B', 5], ['C', 2]], function (p, r, t) { return p * r * t / 100; });
add('Money', 'compound', 'total of %1 at %2 percent for %3 years, added yearly', [['A', 1000], ['B', 10], ['C', 2]], function (p, r, t) { return Number((p * Math.pow(1 + r / 100, t)).toFixed(2)); });
add('Money', 'monthly', 'monthly payment on %1 at %2 percent a year for %3 months', [['A', 100000], ['B', 12], ['C', 12]], function (p, r, n) { var m = r / 1200; return Number((m ? p * m / (1 - Math.pow(1 + m, -n)) : p / n).toFixed(2)); });
add('Money', 'commas', 'write %1 with commas, %2 style', [['A', 1234567], ['S', [['Indian', 'en-IN'], ['international', 'en-US']]]], function (n, s) { return Number(n).toLocaleString(s); });
add('Money', 'money', 'write %1 as %2', [['A', 2500], ['S', [['₹ rupees', 'INR'], ['$ dollars', 'USD'], ['€ euros', 'EUR'], ['£ pounds', 'GBP']]]], function (n, s) { return Number(n).toLocaleString(s === 'INR' ? 'en-IN' : 'en-GB', { style: 'currency', currency: s, currencyDisplay: 'narrowSymbol' }); });

/* ================= TEXT ================= */
add('Text', 'has', '%1 contains %2', [['A', 'hello world'], ['B', 'world']], function (a, b) { return String(a).includes(String(b)); });
add('Text', 'edges', '%1 %2 %3', [['A', 'hello'], ['S', menu(['starts with', 'ends with'])], ['B', 'he']], function (a, s, b) { return s === 'starts with' ? String(a).startsWith(b) : String(a).endsWith(b); });
add('Text', 'same', '%1 and %2 match, ignoring capitals', [['A', 'Yes'], ['B', 'yes']], function (a, b) { return String(a).trim().toLowerCase() === String(b).trim().toLowerCase(); });
add('Text', 'repeat', 'repeat %1 %2 times', [['A', 'ha'], ['B', 3]], function (a, n) { return String(a).repeat(Math.min(10000, Math.max(0, n))); });
add('Text', 'pad', 'make %1 at least %2 long using %3', [['A', 7], ['B', 3], ['C', '0']], function (a, n, c) { return String(a).padStart(Math.min(10000, n), c); });
add('Text', 'shorten', 'shorten %1 to %2 letters', [['A', 'A very long sentence'], ['B', 6]], function (a, n) { a = String(a); return a.length > n ? a.slice(0, n) + '…' : a; });
add('Text', 'words', 'number of words in %1', [['A', 'one two three']], function (a) { return (String(a).match(/\S+/g) || []).length; });
add('Text', 'word', 'word number %1 of %2', [['A', 2], ['B', 'one two three']], function (n, a) { return (String(a).match(/\S+/g) || [])[n - 1] || ''; });
add('Text', 'keep', 'keep only %1 in %2', [['S', menu(['letters', 'numbers', 'letters and numbers'])], ['A', 'a1-b2']], function (s, a) { return String(a).replace(s === 'letters' ? /[^\p{L}\p{M}]/gu : s === 'numbers' ? /[^0-9]/g : /[^\p{L}\p{M}0-9]/gu, ''); });
add('Text', 'nospace', 'remove all spaces from %1', [['A', 'a b c']], function (a) { return String(a).replace(/\s/g, ''); });
add('Text', 'vowels', 'number of vowels in %1', [['A', 'education']], function (a) { return (String(a).match(/[aeiou]/gi) || []).length; });
add('Text', 'palindrome', '%1 reads the same backwards', [['A', 'level']], function (a) { a = String(a).toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); return a === Array.from(a).reverse().join(''); });
add('Text', 'number', 'turn %1 into a number', [['A', '42']], function (a) { var n = Number(String(a).replace(/,/g, '')); return isFinite(n) ? n : 0; });
add('Text', 'isnumber', '%1 is a number', [['A', '42']], function (a) { return String(a).trim() !== '' && isFinite(Number(a)); });
add('Text', 'isemail', '%1 looks like an email', [['A', 'me@example.com']], function (a) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(a)); });
add('Text', 'code', 'code number of letter %1', [['A', 'A']], function (a) { return String(a).codePointAt(0) || 0; });
add('Text', 'letter', 'letter with code number %1', [['A', 65]], function (n) { return n >= 0 && n <= 1114111 ? String.fromCodePoint(Math.trunc(n)) : ''; });
add('Text', 'secret', 'shift letters of %1 by %2', [['A', 'abc'], ['B', 3]], function (a, n) { return String(a).replace(/[a-z]/gi, function (c) { var s = c <= 'Z' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - s + Math.trunc(n)) % 26 + 26) % 26 + s); }); });
add('Text', 'ordinal', 'write %1 as 1st, 2nd, 3rd', [['A', 2]], function (n) { var t = Math.abs(n) % 100, u = t % 10; return n + (t > 10 && t < 14 ? 'th' : u === 1 ? 'st' : u === 2 ? 'nd' : u === 3 ? 'rd' : 'th'); });
add('Text', 'newline', 'new line', [], function () { return '\n'; });
add('Text', 'forlink', 'make %1 safe for a web link', [['A', 'new delhi']], function (a) { return encodeURIComponent(a); });
add('Text', 'randomtext', '%1 random %2', [['A', 6], ['S', menu(['letters', 'numbers', 'letters and numbers'])]], function (n, s) { var set = s === 'numbers' ? '0123456789' : 'abcdefghijklmnopqrstuvwxyz' + (s === 'letters' ? '' : '0123456789'), out = ''; for (var i = 0; i < Math.min(1000, n); i++) out += set[Math.floor(Math.random() * set.length)]; return out; });
add('Text', 'emoji', 'emoji %1', [['E', menu(['😀', '😂', '😍', '😎', '🤔', '😢', '👍', '👏', '🎉', '❤️', '⭐', '🔥', '✅', '❌', '⚠️', '🏆', '🎵', '📷', '🌧️', '☀️'])]], function (e) { return e; });

/* ================= LISTS ================= */
add('Lists', 'push', 'add %1 to the %2 of list %3', [['A', 'item'], ['S', menu(['end', 'start'])], ['L', LIST]], function (a, s, l) { if (s === 'end') l.push(a); else l.unshift(a); }, 'do');
add('Lists', 'removeitem', 'remove %1 from list %2', [['A', 'item'], ['L', LIST]], function (a, l) { var i = l.findIndex(function (x) { return x == a; }); if (i >= 0) l.splice(i, 1); }, 'do');
add('Lists', 'removeat', 'remove position %1 from list %2', [['A', 1], ['L', LIST]], function (n, l) { if (n >= 1 && n <= l.length) l.splice(n - 1, 1); }, 'do');
add('Lists', 'swap', 'swap positions %1 and %2 in list %3', [['A', 1], ['B', 2], ['L', LIST]], function (a, b, l) { if (a >= 1 && b >= 1 && a <= l.length && b <= l.length) { var t = l[a - 1]; l[a - 1] = l[b - 1]; l[b - 1] = t; } }, 'do');
add('Lists', 'empty', 'empty the list %1', [['L', LIST]], function (l) { l.length = 0; }, 'do');
add('Lists', 'listhas', 'list %1 contains %2', [['L', LIST], ['A', 'item']], function (l, a) { return l.some(function (x) { return x == a; }); });
add('Lists', 'howmany', 'how many times %1 is in list %2', [['A', 'item'], ['L', LIST]], function (a, l) { return l.filter(function (x) { return x == a; }).length; });
add('Lists', 'random', 'random item from list %1', [['L', LIST]], function (l) { return l.length ? l[Math.floor(Math.random() * l.length)] : ''; });
add('Lists', 'shuffle', 'shuffled copy of list %1', [['L', LIST]], function (l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; });
add('Lists', 'unique', 'list %1 without repeats', [['L', LIST]], function (l) { return Array.from(new Set(l)); });
add('Lists', 'range', 'list of numbers from %1 to %2 in steps of %3', [['A', 1], ['B', 10], ['C', 1]], function (a, b, s) { var out = []; a = Number(a); b = Number(b); s = Math.abs(s) || 1; if (a <= b) for (; a <= b && out.length < 10000; a += s) out.push(a); else for (; a >= b && out.length < 10000; a -= s) out.push(a); return out; });
add('Lists', 'part', '%1 %2 items of list %3', [['S', menu(['first', 'last'])], ['A', 3], ['L', LIST]], function (s, n, l) { n = Math.max(0, n); return s === 'first' ? l.slice(0, n) : n ? l.slice(-n) : []; });
add('Lists', 'both', 'join list %1 and list %2', [['L', LIST], ['M', LIST]], function (a, b) { return a.concat(b); });
add('Lists', 'compare', 'items %1 of list %2 and list %3', [['S', menu(['in both', 'only in the first'])], ['L', LIST], ['M', LIST]], function (s, a, b) { return a.filter(function (x) { return b.includes(x) === (s === 'in both'); }); });
add('Lists', 'copy', 'copy of list %1', [['L', LIST]], function (l) { return l.slice(); });
add('Lists', 'totext', 'list %1 as text, one per line', [['L', LIST]], function (l) { return l.join('\n'); });
add('Lists', 'numbersonly', 'items of list %1 that are %2 %3', [['L', LIST], ['S', menu(['more than', 'less than', 'equal to'])], ['A', 10]], function (l, s, n) { return l.filter(function (x) { return s === 'more than' ? x > n : s === 'less than' ? x < n : x == n; }); });
add('Lists', 'eachmath', 'every number in list %1 %2 %3', [['L', LIST], ['S', menu(['+', '-', '×', '÷'])], ['A', 2]], function (l, s, n) { return l.map(function (x) { x = Number(x); n = Number(n); return s === '+' ? x + n : s === '-' ? x - n : s === '×' ? x * n : x / n; }); });
add('Lists', 'sortby', 'sort records in list %1 by %2 %3', [['L', LIST], ['K', 'name'], ['S', menu(['going up', 'going down'])]], function (l, k, s) { return l.slice().sort(function (a, b) { var x = a[k], y = b[k], r = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y)); return s === 'going up' ? r : -r; }); });
add('Lists', 'where', 'records in list %1 where %2 is %3', [['L', LIST], ['K', 'name'], ['A', 'Asha']], function (l, k, a) { return l.filter(function (r) { return r && r[k] == a; }); });
add('Lists', 'column', 'every %1 from records in list %2', [['K', 'name'], ['L', LIST]], function (k, l) { return l.map(function (r) { return r && r[k] !== undefined ? r[k] : ''; }); });

/* ================= RECORDS (names with values) ================= */
add('Records', 'newrecord', 'empty record', [], function () { return {}; });
add('Records', 'record2', 'record %1 = %2, %3 = %4', [['A', 'name'], ['B', 'Asha'], ['C', 'marks'], ['D', 90]], function (a, b, c, d) { var r = {}; r[a] = b; r[c] = d; return r; });
add('Records', 'getvalue', 'get %1 from record %2 or if missing %3', [['K', 'name'], ['R', RECORD], ['E', '']], function (k, r, e) { return Object.prototype.hasOwnProperty.call(r, k) ? r[k] : e; });
add('Records', 'setvalue', 'in record %1 set %2 to %3', [['R', RECORD], ['K', 'name'], ['V', 'Asha']], function (r, k, v) { if (k !== '__proto__') r[k] = v; }, 'do');
add('Records', 'addvalue', 'in record %1 add %2 to %3', [['R', RECORD], ['V', 1], ['K', 'score']], function (r, v, k) { if (k !== '__proto__') r[k] = (Number(r[k]) || 0) + Number(v); }, 'do');
add('Records', 'removevalue', 'from record %1 remove %2', [['R', RECORD], ['K', 'name']], function (r, k) { delete r[k]; }, 'do');
add('Records', 'hasname', 'record %1 has %2', [['R', RECORD], ['K', 'name']], function (r, k) { return Object.prototype.hasOwnProperty.call(r, k); });
add('Records', 'names', '%1 of record %2', [['S', menu(['names', 'values'])], ['R', RECORD]], function (s, r) { return s === 'names' ? Object.keys(r) : Object.keys(r).map(function (k) { return r[k]; }); });
add('Records', 'recordsize', 'size of record %1', [['R', RECORD]], function (r) { return Object.keys(r).length; });
add('Records', 'merge', 'join record %1 and record %2', [['R', RECORD], ['S', RECORD]], function (a, b) { return Object.assign({}, a, b); });
add('Records', 'write', 'write %1 as JSON text', [['R', RECORD]], function (r) { return JSON.stringify(r); });
add('Records', 'read', 'read JSON text %1', [['A', '{"name":"Asha"}']], function (t) { try { return JSON.parse(t); } catch (e) { return {}; } });

/* ================= DATE AND TIME ================= */
add('Date and time', 'now', '%1 now', [['S', menu(['year', 'month', 'day', 'hour', 'minute', 'second'])]], function (s) { var d = new Date(); return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds() }[s]; });
add('Date and time', 'today', "today's date", [], function () { var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); });
add('Date and time', 'clock', 'time now, %1', [['S', menu(['12 hour', '24 hour'])]], function (s) { return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: s === '12 hour' }); });
add('Date and time', 'between', 'days from %1 to %2', [['A', '2026-01-01'], ['B', '2026-01-31']], function (a, b) { var n = Math.round((Date.parse(b) - Date.parse(a)) / 86400000); return isFinite(n) ? n : 0; });
add('Date and time', 'later', 'date %1 plus %2 %3', [['A', '2026-01-31'], ['B', 1], ['S', menu(['days', 'weeks', 'months', 'years'])]], function (a, n, s) {
var d = new Date(a); if (isNaN(d)) return ''; n = Number(n);
if (s === 'days' || s === 'weeks') d.setUTCDate(d.getUTCDate() + n * (s === 'weeks' ? 7 : 1));
else { var day = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n * (s === 'years' ? 12 : 1)); d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); }
return d.toISOString().slice(0, 10);
});
add('Date and time', 'dayname', '%1 of date %2', [['S', menu(['day name', 'month name', 'day', 'month', 'year'])], ['A', '2026-12-25']], function (s, a) { var d = new Date(a); if (isNaN(d)) return ''; if (s === 'day') return d.getUTCDate(); if (s === 'month') return d.getUTCMonth() + 1; if (s === 'year') return d.getUTCFullYear(); return d.toLocaleDateString('en-IN', s === 'day name' ? { weekday: 'long', timeZone: 'UTC' } : { month: 'long', timeZone: 'UTC' }); });
add('Date and time', 'nice', 'write date %1 like 25 December 2026', [['A', '2026-12-25']], function (a) { var d = new Date(a); return isNaN(d) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); });
add('Date and time', 'before', 'date %1 is %2 date %3', [['A', '2026-01-01'], ['S', menu(['before', 'after'])], ['B', '2026-02-01']], function (a, s, b) { return s === 'before' ? Date.parse(a) < Date.parse(b) : Date.parse(a) > Date.parse(b); });
add('Date and time', 'weekend', 'date %1 is a weekend', [['A', '2026-12-26']], function (a) { var d = new Date(a).getUTCDay(); return d === 0 || d === 6; });
add('Date and time', 'leap', '%1 is a leap year', [['A', 2028]], function (y) { return y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0); });
add('Date and time', 'age', 'years since %1', [['A', '2010-06-15']], function (a) { var b = new Date(a), n = new Date(); if (isNaN(b)) return 0; var y = n.getFullYear() - b.getUTCFullYear(); return n.getMonth() < b.getUTCMonth() || (n.getMonth() === b.getUTCMonth() && n.getDate() < b.getUTCDate()) ? y - 1 : y; });
add('Date and time', 'mmss', 'write %1 seconds as minutes:seconds', [['A', 125]], function (s) { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); });
add('Date and time', 'stamp', 'seconds since 1970', [], function () { return Math.floor(Date.now() / 1000); });

/* ================= COLOURS ================= */
add('Colours', 'rgb', 'colour red %1 green %2 blue %3', [['A', 255], ['B', 128], ['C', 0]], function (r, g, b) { return '#' + [r, g, b].map(function (v) { return Math.min(255, Math.max(0, Math.round(v) || 0)).toString(16).padStart(2, '0'); }).join(''); });
add('Colours', 'randomcolour', 'random colour', [], function () { return '#' + Math.floor(Math.random() * 16777216).toString(16).padStart(6, '0'); });
add('Colours', 'mix', 'mix %1 with %2 , %3 percent of the second', [['A', '#ff0000'], ['B', '#0000ff'], ['C', 50]], function (a, b, p) { var out = '#'; for (var i = 1; i < 7; i += 2) { var x = parseInt(a.slice(i, i + 2), 16) || 0, y = parseInt(b.slice(i, i + 2), 16) || 0; out += Math.min(255, Math.max(0, Math.round(x + (y - x) * p / 100))).toString(16).padStart(2, '0'); } return out; });
add('Colours', 'shade', 'make %1 %2 by %3 percent', [['A', '#808080'], ['S', menu(['lighter', 'darker'])], ['B', 50]], function (a, s, p) { var to = s === 'lighter' ? 255 : 0, out = '#'; for (var i = 1; i < 7; i += 2) { var x = parseInt(a.slice(i, i + 2), 16) || 0; out += Math.min(255, Math.max(0, Math.round(x + (to - x) * p / 100))).toString(16).padStart(2, '0'); } return out; });
add('Colours', 'opposite', 'opposite of %1', [['A', '#ff0000']], function (a) { return '#' + (16777215 - (parseInt(a.slice(1), 16) || 0)).toString(16).padStart(6, '0'); });
add('Colours', 'amount', 'amount of %1 in %2', [['S', menu(['red', 'green', 'blue'])], ['A', '#ff8000']], function (s, a) { var i = { red: 1, green: 3, blue: 5 }[s]; return parseInt(a.slice(i, i + 2), 16) || 0; });

/* ================= LOGIC ================= */
add('Logic', 'inrange', '%1 is between %2 and %3', [['A', 5], ['B', 1], ['C', 10]], function (v, a, b) { return Number(v) >= Number(a) && Number(v) <= Number(b); });
add('Logic', 'isempty', '%1 is empty', [['A', ANY]], function (a) { return a === undefined || a === null || (Array.isArray(a) ? !a.length : typeof a === 'object' ? !Object.keys(a).length : String(a).trim() === ''); });
add('Logic', 'onlyone', 'only one of %1 and %2 is true', [['A', ANY], ['B', ANY]], function (a, b) { return !!a !== !!b; });
add('Logic', 'chance', 'true %1 percent of the time', [['A', 50]], function (p) { return Math.random() * 100 < p; });
add('Logic', 'kind', 'kind of value of %1', [['A', ANY]], function (a) { return Array.isArray(a) ? 'list' : a === null || a === undefined ? 'nothing' : typeof a === 'object' ? 'record' : typeof a === 'boolean' ? 'true or false' : typeof a === 'number' ? 'number' : 'text'; });

/* ================= ANY PART: one block that works on every visible part ================= */
function partField() {
return new Blockly.FieldDropdown(function () {
    var list = project ? project.parts.filter(function (p) { return PARTS[p.type] && !PARTS[p.type].invisible; }) : [];
    return list.length ? list.map(function (p) { return [p.name, p.id]; }) : [['(none)', 'none']];
});
}
function custom(cat, type, init, code, inputs) {
Blockly.Blocks[type] = { init: function () { init.call(this); this.setColour(colours[cat]); } };
gen.forBlock[type] = code;
shelve(cat, type, inputs);
}
function stacks(b) { b.setPreviousStatement(true); b.setNextStatement(true); }
custom('Any part', 'any_show', function () {
this.appendDummyInput().appendField(new Blockly.FieldDropdown([['show', 'show'], ['hide', 'hide'], ['show or hide', 'flip']]), 'HOW').appendField(partField(), 'PART'); stacks(this);
}, function (b) {
var id = JSON.stringify(b.getFieldValue('PART')), how = b.getFieldValue('HOW');
return 'app.set(' + id + ', "visible", ' + (how === 'flip' ? '!app.get(' + id + ', "visible")' : how === 'show') + ');\n';
});
custom('Any part', 'any_use', function () {
this.appendDummyInput().appendField(new Blockly.FieldDropdown([['turn on', 'true'], ['turn off', 'false']]), 'HOW').appendField(partField(), 'PART'); stacks(this);
}, function (b) { return 'app.set(' + JSON.stringify(b.getFieldValue('PART')) + ', "enabled", ' + b.getFieldValue('HOW') + ');\n'; });
custom('Any part', 'any_change', function () {
this.appendValueInput('BY').appendField('change').appendField(partField(), 'PART').appendField(new Blockly.FieldDropdown([
    ['opacity', 'opacity'], ['tilt', 'tilt'], ['corner roundness', 'corner'], ['space above', 'above'], ['space inside', 'inside'], ['border thickness', 'border']]), 'PROP').appendField('by');
this.setInputsInline(true); stacks(this);
}, function (b, g) {
var at = JSON.stringify(b.getFieldValue('PART')) + ', ' + JSON.stringify(b.getFieldValue('PROP'));
return 'app.set(' + at + ', Number(app.get(' + at + ')) + Number(' + (g.valueToCode(b, 'BY', Order.NONE) || '0') + '));\n';
}, { BY: starter(10) });

/* ================= LOOPS AND WAITING ================= */
custom('Loops', 'later_do', function () {
this.appendValueInput('S').appendField('after'); this.appendDummyInput().appendField('seconds');
this.appendStatementInput('DO'); this.setInputsInline(true); stacks(this);
this.setTooltip('Blocks below this one do not wait. Only the blocks inside do.');
}, function (b, g) { return 'app.later(' + (g.valueToCode(b, 'S', Order.NONE) || '1') + ', function () {\n' + g.statementToCode(b, 'DO') + '});\n'; }, { S: starter(2) });
custom('Loops', 'try_do', function () {
this.appendStatementInput('DO').appendField('try'); this.appendStatementInput('ELSE').appendField('if it goes wrong'); stacks(this);
}, function (b, g) { return 'try {\n' + g.statementToCode(b, 'DO') + '} catch (problem) {\n' + g.statementToCode(b, 'ELSE') + '}\n'; });
custom('Loops', 'note_only', function () {
this.appendDummyInput().appendField('note:').appendField(new Blockly.FieldTextInput('what this part does'), 'T'); stacks(this);
}, function () { return ''; });

/* ================= BLOCKS BLOCKLY ALREADY HAS, now on the shelf ================= */
function stock(cat, list) { list.forEach(function (t) { typeof t === 'string' ? shelve(cat, t) : shelve(cat, t[0], t[1]); }); }
var num1 = { NUM: starter(9) };
stock('Logic', ['logic_ternary', 'logic_null']);
stock('Loops', ['controls_flow_statements']);
stock('Math', [['math_single', num1], ['math_trig', { NUM: starter(45) }], 'math_constant', ['math_number_property', { NUMBER_TO_CHECK: starter(7) }],
['math_change', { DELTA: starter(1) }], ['math_constrain', { VALUE: starter(50), LOW: starter(1), HIGH: starter(100) }], 'math_random_float', 'math_on_list', ['math_atan2', { X: starter(1), Y: starter(1) }]]);
stock('Text', [['text_append', { TEXT: starter('more') }], ['text_indexOf', { VALUE: starter('hello'), FIND: starter('l') }], ['text_charAt', { VALUE: starter('hello') }],
['text_getSubstring', { STRING: starter('hello') }], ['text_trim', { TEXT: starter(' hi ') }], ['text_count', { SUB: starter('a'), TEXT: starter('banana') }],
['text_replace', { FROM: starter('a'), TO: starter('o'), TEXT: starter('banana') }], ['text_reverse', { TEXT: starter('hello') }]]);
stock('Lists', ['lists_create_empty', ['lists_repeat', { NUM: starter(5) }], 'lists_isEmpty', 'lists_getSublist', ['lists_split', { DELIM: starter(',') }], 'lists_sort', 'lists_reverse']);

/* Put everything into the builder's side menu. */
var use = SupertechBlocks.use, toolbox = SupertechBlocks.toolbox;
SupertechBlocks.use = function (p) { project = p; use(p); };
SupertechBlocks.toolbox = function () {
var box = toolbox();
Object.keys(extra).forEach(function (name) {
    var cat = box.contents.find(function (c) { return c.name === name; });
    if (cat) cat.contents = cat.contents.concat(extra[name]);
    else box.contents.splice(box.contents.findIndex(function (c) { return c.name === 'Variables'; }), 0, { kind: 'category', name: name, colour: colours[name], contents: extra[name] });
});
return box;
};
})();