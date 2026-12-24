/*
 * blocks.js - turns the PARTS list into Blockly blocks, and blocks into code.
 *
 * For every part type it makes:  on_Type_event, set_Type, get_Type, call_Type_method
 * Blocks store a part's id, not its name, so renaming a part never breaks a program.
 */
window.SupertechBlocks = (function () {
  var gen = javascript.javascriptGenerator;
  var ATOMIC = javascript.Order.ATOMIC, CALL = javascript.Order.FUNCTION_CALL, NONE = javascript.Order.NONE;
  var project = null; // the project whose parts fill the dropdowns

  gen.addReservedWords('app');
  gen.INFINITE_LOOP_TRAP = 'app.step();\n';
  var q = JSON.stringify;

  function partMenu(type) {
    return new Blockly.FieldDropdown(function () {
      var list = project ? project.parts.filter(function (p) { return p.type === type; }) : [];
      return list.length ? list.map(function (p) { return [p.name, p.id]; }) : [['(none)', 'none']];
    });
  }
  function screenMenu() {
    return new Blockly.FieldDropdown(function () {
      return project ? project.screens.map(function (s) { return [s.name, s.id]; }) : [['(none)', 'none']];
    });
  }
  function define(name, init, code) {
    Blockly.Blocks[name] = { init: init };
    gen.forBlock[name] = code;
  }

  define('on_screen_start', function () {
    this.appendDummyInput().appendField('when the app starts');
    this.appendStatementInput('DO');
    this.setColour('#1B1B3A');
  }, function (b, g) {
    return 'app.on("screen", "start", function () {\n' + g.statementToCode(b, 'DO') + '});\n';
  });

  define('on_screen_open', function () {
    this.appendDummyInput().appendField('when screen').appendField(screenMenu(), 'SCREEN').appendField('opens');
    this.appendStatementInput('DO');
    this.setColour('#1B1B3A');
  }, function (b, g) {
    return 'app.on(' + q('screen:' + b.getFieldValue('SCREEN')) + ', "open", function () {\n' + g.statementToCode(b, 'DO') + '});\n';
  });
  define('go_screen', function () {
    this.appendDummyInput().appendField('go to screen').appendField(screenMenu(), 'SCREEN');
    this.setPreviousStatement(true); this.setNextStatement(true); this.setColour('#1B1B3A');
  }, function (b) { return 'app.show(' + q(b.getFieldValue('SCREEN')) + ');\n'; });

  Object.keys(PARTS).forEach(function (type) {
    var def = PARTS[type];

    (def.events || []).forEach(function (ev) {
      define('on_' + type + '_' + ev[0], function () {
        this.appendDummyInput().appendField('when').appendField(partMenu(type), 'PART').appendField(ev[1]);
        this.appendStatementInput('DO');
        this.setColour(def.color);
      }, function (b, g) {
        return 'app.on(' + q(b.getFieldValue('PART')) + ', ' + q(ev[0]) + ', function () {\n' + g.statementToCode(b, 'DO') + '});\n';
      });
    });

    var readable = def.props.filter(function (p) { return p.blocks !== false; });
    var writable = readable.filter(function (p) { return p.kind !== 'hidden'; });
    var menu = function (list) {
      return new Blockly.FieldDropdown(list.map(function (p) { return [p.label.toLowerCase(), p.key]; }));
    };
    if (writable.length) define('set_' + type, function () {
      this.appendValueInput('VALUE').appendField('set').appendField(partMenu(type), 'PART')
        .appendField(menu(writable), 'PROP').appendField('to');
      this.setPreviousStatement(true); this.setNextStatement(true); this.setColour(def.color);
    }, function (b, g) {
      return 'app.set(' + q(b.getFieldValue('PART')) + ', ' + q(b.getFieldValue('PROP')) + ', ' + (g.valueToCode(b, 'VALUE', NONE) || '""') + ');\n';
    });
    if (readable.length) define('get_' + type, function () {
      this.appendDummyInput().appendField(partMenu(type), 'PART').appendField(menu(readable), 'PROP');
      this.setOutput(true); this.setColour(def.color);
    }, function (b) {
      return ['app.get(' + q(b.getFieldValue('PART')) + ', ' + q(b.getFieldValue('PROP')) + ')', CALL];
    });

    (def.methods || []).forEach(function (m) {
      define('call_' + type + '_' + m.key, function () {
        var self = this;
        this.appendDummyInput().appendField(partMenu(type), 'PART').appendField(m.label);
        m.args.forEach(function (a) { self.appendValueInput(a[0]).appendField(a[1]); });
        this.setInputsInline(true); this.setColour(def.color);
        if (m.returns) this.setOutput(true);
        else { this.setPreviousStatement(true); this.setNextStatement(true); }
      }, function (b, g) {
        var args = m.args.map(function (a) { return g.valueToCode(b, a[0], NONE) || q(a[2]); });
        var code = 'app.call(' + [q(b.getFieldValue('PART')), q(m.key)].concat(args).join(', ') + ')';
        return m.returns ? [code, CALL] : code + ';\n';
      });
    });
  });

  define('pick_colour', function () {
    this.appendDummyInput().appendField('colour').appendField(new Blockly.FieldDropdown([
      ['pink', '#c2185b'], ['purple', '#4527a0'], ['blue', '#1565c0'], ['teal', '#00838f'], ['green', '#2e7d32'],
      ['yellow', '#ffc531'], ['orange', '#e65100'], ['black', '#1b1b3a'], ['white', '#ffffff']]), 'C');
    this.setOutput(true); this.setColour('#C2185B');
  }, function (b) { return [q(b.getFieldValue('C')), ATOMIC]; });

  define('pick_note', function () {
    this.appendDummyInput().appendField('note').appendField(new Blockly.FieldDropdown([
      ['C (Sa)', '261.63'], ['D (Re)', '293.66'], ['E (Ga)', '329.63'], ['F (Ma)', '349.23'],
      ['G (Pa)', '392'], ['A (Dha)', '440'], ['B (Ni)', '493.88'], ['high C (Sa)', '523.25']]), 'N');
    this.setOutput(true); this.setColour(PARTS.Beeper.color);
  }, function (b) { return [b.getFieldValue('N'), ATOMIC]; });

  /* ---- toolbox ---- */
  function shadow(v) {
    return typeof v === 'number'
      ? { shadow: { type: 'math_number', fields: { NUM: v } } }
      : { shadow: { type: 'text', fields: { TEXT: v } } };
  }
  function toolbox() {
    var used = Object.keys(PARTS).filter(function (t) { return project.parts.some(function (p) { return p.type === t; }); });
    var mine = used.map(function (type) {
      var def = PARTS[type], items = [];
      (def.events || []).forEach(function (e) { items.push({ kind: 'block', type: 'on_' + type + '_' + e[0] }); });
      if (Blockly.Blocks['set_' + type]) items.push({ kind: 'block', type: 'set_' + type });
      if (Blockly.Blocks['get_' + type]) items.push({ kind: 'block', type: 'get_' + type });
      (def.methods || []).forEach(function (m) {
        var inputs = {};
        m.args.forEach(function (a) { inputs[a[0]] = shadow(a[2]); });
        items.push({ kind: 'block', type: 'call_' + type + '_' + m.key, inputs: inputs });
      });
      (def.extraBlocks || []).forEach(function (t) { items.push({ kind: 'block', type: t }); });
      return { kind: 'category', name: type, colour: def.color, contents: items };
    });
    function cat(name, colour, types) {
      return { kind: 'category', name: name, colour: colour, contents: types.map(function (t) {
        return typeof t === 'string' ? { kind: 'block', type: t } : Object.assign({ kind: 'block' }, t);
      }) };
    }
    return { kind: 'categoryToolbox', contents: [cat('Screens', '#1B1B3A', ['on_screen_start', 'on_screen_open', 'go_screen'])].concat(mine, [
      { kind: 'sep' },
      cat('Logic', '#1565C0', ['controls_if', { type: 'controls_if', extraState: { hasElse: true } }, 'logic_compare', 'logic_operation', 'logic_negate', 'logic_boolean']),
      cat('Loops', '#2E7D32', [{ type: 'controls_repeat_ext', inputs: { TIMES: shadow(5) } }, 'controls_whileUntil',
        { type: 'controls_for', inputs: { FROM: shadow(1), TO: shadow(10), BY: shadow(1) } }, 'controls_forEach']),
      cat('Math', '#4527A0', ['math_number', { type: 'math_arithmetic', inputs: { A: shadow(1), B: shadow(1) } },
        'math_round', 'math_modulo', { type: 'math_random_int', inputs: { FROM: shadow(1), TO: shadow(6) } }]),
      cat('Text', '#00695C', ['text', 'text_join', 'text_length', 'text_isEmpty', 'text_changeCase']),
      cat('Colours', '#C2185B', ['pick_colour']),
      cat('Lists', '#6D4C41', ['lists_create_with', 'lists_length', 'lists_getIndex', 'lists_setIndex', 'lists_indexOf']),
      { kind: 'category', name: 'Variables', colour: '#AD5A00', custom: 'VARIABLE' },
      { kind: 'category', name: 'Functions', colour: '#8E24AA', custom: 'PROCEDURE' }
    ]) };
  }

  var theme = Blockly.Theme.defineTheme('Supertech', {
    name: 'Supertech', base: Blockly.Themes.Classic,
    fontStyle: { family: 'Mukta, system-ui, sans-serif', weight: '600', size: 12 },
    componentStyles: { workspaceBackgroundColour: '#ffffff', toolboxBackgroundColour: '#eef0fa', toolboxForegroundColour: '#1b1b3a', flyoutBackgroundColour: '#dfe3f5', flyoutOpacity: 1 }
  });

  return {
    theme: theme,
    use: function (p) { project = p; },
    toolbox: toolbox,
    /* Only event blocks and functions become code; loose blocks are ignored. */
    code: function (ws) {
      gen.init(ws);
      var out = ws.getTopBlocks(true).filter(function (b) { return /^(on_|procedures_def)/.test(b.type); })
        .map(function (b) { return gen.blockToCode(b); }).join('\n');
      return gen.finish(out);
    }
  };
})();
