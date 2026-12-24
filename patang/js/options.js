/*
 * options.js - extra settings and events for the parts.
 * Load it after components.js and before blocks.js.
 * Each setting here also appears in the "set" and "get" blocks by itself.
 */
(function () {
  var fonts = [['Normal', 'system-ui, sans-serif'], ['Book', 'Georgia, serif'], ['Typewriter', 'monospace'], ['Handwriting', 'cursive']];
  var N = function (key, label, value) { return { key: key, label: label, kind: 'number', value: value }; };
  var B = function (key, label, value) { return { key: key, label: label, kind: 'bool', value: value }; };
  var C = function (key, label, value) { return { key: key, label: label, kind: 'color', value: value }; };

  // For every part you can see
  var everyone = [
    B('enabled', 'Can be used', true), N('opacity', 'Opacity (0 to 100)', 100), N('corner', 'Corner roundness', 10),
    N('border', 'Border thickness', 0), C('borderColor', 'Border colour', '#1b1b3a'),
    N('above', 'Space above', 0), N('inside', 'Space inside', 0), N('tilt', 'Tilt in degrees', 0), B('shadow', 'Shadow', false)
  ];
  // For parts that are mostly words
  var words = [
    B('bold', 'Bold', false), B('italic', 'Italic', false), B('underline', 'Underline', false),
    { key: 'font', label: 'Font', kind: 'choice', value: fonts[0][1], options: fonts, blocks: false }
  ];
  var special = {
    Button: [N('textSize', 'Text size', 17)].concat(words),
    Label: words.concat(B('filled', 'Fill background', false), C('back', 'Background colour', '#ffc531'), N('lineGap', 'Line height', 1.4)),
    TextBox: [N('textSize', 'Text size', 16), N('most', 'Most letters', 200),
      { key: 'typing', label: 'Type of text', kind: 'choice', value: 'text', blocks: false,
        options: [['Anything', 'text'], ['Number', 'number'], ['Email', 'email'], ['Phone', 'tel'], ['Hidden letters', 'password']] }].concat(words),
    Slider: [N('step', 'Move in steps of', 1)]
  };
  var touch = [['press', 'is pressed down'], ['release', 'is let go'], ['hold', 'is held for a second'], ['double', 'is double tapped']];
  var events = {
    Button: touch, Label: [['tap', 'is tapped']].concat(touch), Picture: [['tap', 'is tapped']].concat(touch),
    TextBox: [['enter', 'has Enter pressed'], ['focus', 'is selected'], ['leave', 'is left']]
  };

  Object.keys(PARTS).forEach(function (type) {
    var def = PARTS[type];
    if (!def.invisible) def.props = def.props.concat(special[type] || [], everyone);
    if (events[type]) def.events = (def.events || []).concat(events[type]);
  });

  // Projects saved before this file existed get the default values.
  var upgrade = window.upgradeProject;
  window.upgradeProject = function (p) {
    var out = upgrade(p);
    out.parts = out.parts.map(function (part) {
      if (!Object.prototype.hasOwnProperty.call(PARTS, part.type)) return part;
      var full = newPart(part.type, part.id, part.name, part.props);
      full.screen = part.screen;
      return full;
    });
    return out;
  };
})();