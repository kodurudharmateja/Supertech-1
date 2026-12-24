/*
 * templates.js - ready-made projects. Used on the home page, in lessons and in the builder.
 * The small helpers below write Blockly's saved-block format in a readable way.
 */
window.TEMPLATES = (function () {
  function chain(list) { // stack statement blocks on top of each other
    for (var i = list.length - 2; i >= 0; i--) list[i].next = { block: list[i + 1] };
    return list[0];
  }
  function block(type, fields, values, extra) {
    var b = Object.assign({ type: type, fields: fields || {} }, extra);
    b.inputs = {};
    Object.keys(values || {}).forEach(function (k) { b.inputs[k] = { block: values[k] }; });
    return b;
  }
  function when(type, part, x, y, list) {
    var b = block(type, part ? { PART: part } : {}, { DO: chain(list) });
    b.x = x; b.y = y; return b;
  }
  function onScreen(id, part) { part.screen = id; return part; }
  var n = function (v) { return block('math_number', { NUM: v }); };
  var t = function (v) { return block('text', { TEXT: v }); };
  var get = function (type, part, prop) { return block('get_' + type, { PART: part, PROP: prop }); };
  var set = function (type, part, prop, v) { return block('set_' + type, { PART: part, PROP: prop }, { VALUE: v }); };
  var math = function (op, a, b) { return block('math_arithmetic', { OP: op }, { A: a, B: b }); };
  var v = function (id) { return block('variables_get', { VAR: { id: id } }); };
  var setv = function (id, val) { return block('variables_set', { VAR: { id: id } }, { VALUE: val }); };
  var join = function (list) {
    var values = {}; list.forEach(function (x, i) { values['ADD' + i] = x; });
    return block('text_join', {}, values, { extraState: { itemCount: list.length } });
  };
  var program = function (blocks, vars) {
    return { blocks: { languageVersion: 0, blocks: blocks }, variables: (vars || []).map(function (x) { return { name: x, id: x }; }) };
  };

  return {
    counter: {
      name: 'Chai counter', blurb: 'Count cups and keep the total.', screen: { fill: '#fff3d1' },
      parts: [
        newPart('Label', 'title', 'Title', { text: 'Cups of chai today', align: 'center', size: 18 }),
        newPart('Label', 'count', 'Count', { text: '0', align: 'center', size: 72, color: '#c2185b' }),
        newPart('Button', 'add', 'AddCup', { text: 'One more cup' }),
        newPart('Button', 'reset', 'NewDay', { text: 'New day', fill: '#ffffff', color: '#1b1b3a' }),
        newPart('Store', 'store', 'Memory')],
      blocks: program([
        when('on_screen_start', null, 20, 20, [set('Label', 'count', 'text', block('call_Store_read', { PART: 'store' }, { key: t('cups'), fallback: n(0) }))]),
        when('on_Button_tap', 'add', 20, 130, [
          set('Label', 'count', 'text', math('ADD', get('Label', 'count', 'text'), n(1))),
          block('call_Store_save', { PART: 'store' }, { value: get('Label', 'count', 'text'), key: t('cups') })]),
        when('on_Button_tap', 'reset', 20, 290, [
          set('Label', 'count', 'text', n(0)),
          block('call_Store_save', { PART: 'store' }, { value: n(0), key: t('cups') })])])
    },
    doodle: {
      name: 'Doodle pad', blurb: 'Draw with a finger in two inks.', screen: { fill: '#e3e7fb' },
      parts: [
        newPart('Sketchpad', 'pad', 'Paper', { height: 300 }),
        newPart('Button', 'pink', 'PinkInk', { text: 'Pink', fill: '#c2185b', width: 'half' }),
        newPart('Button', 'blue', 'BlueInk', { text: 'Blue', fill: '#1565c0', width: 'half' }),
        newPart('Button', 'wipe', 'Wipe', { text: 'Wipe clean', fill: '#ffffff', color: '#1b1b3a' })],
      blocks: program([
        when('on_Sketchpad_drag', 'pad', 20, 20, [block('call_Sketchpad_line', { PART: 'pad' }, {
          x1: get('Sketchpad', 'pad', 'lastX'), y1: get('Sketchpad', 'pad', 'lastY'), x2: get('Sketchpad', 'pad', 'x'), y2: get('Sketchpad', 'pad', 'y') })]),
        when('on_Button_tap', 'pink', 20, 130, [set('Sketchpad', 'pad', 'ink', block('pick_colour', { C: '#c2185b' }))]),
        when('on_Button_tap', 'blue', 20, 230, [set('Sketchpad', 'pad', 'ink', block('pick_colour', { C: '#1565c0' }))]),
        when('on_Button_tap', 'wipe', 20, 330, [block('call_Sketchpad_clear', { PART: 'pad' })])])
    },
    split: {
      name: 'Bill splitter', blurb: 'Share a restaurant bill fairly.', screen: { fill: '#dff3ee' },
      parts: [
        newPart('Label', 'ask', 'Question', { text: 'How much was the bill?' }),
        newPart('TextBox', 'bill', 'Bill', { hint: 'Amount in rupees', text: '1200' }),
        newPart('Label', 'people', 'People', { text: '4 people' }),
        newPart('Slider', 'slide', 'PeopleSlider', { min: 1, max: 12, value: 4 }),
        newPart('Label', 'each', 'Each', { text: '₹300 each', size: 40, align: 'center', color: '#00695c' })],
      blocks: program([
        Object.assign(block('procedures_defnoreturn', { NAME: 'work it out' }, { STACK: chain([
          set('Label', 'people', 'text', join([get('Slider', 'slide', 'value'), t(' people')])),
          set('Label', 'each', 'text', join([t('₹'), block('math_round', { OP: 'ROUND' }, { NUM: math('DIVIDE', get('TextBox', 'bill', 'text'), get('Slider', 'slide', 'value')) }), t(' each')]))]) }), { x: 20, y: 20 }),
        when('on_Slider_move', 'slide', 20, 220, [block('procedures_callnoreturn', {}, {}, { extraState: { name: 'work it out' } })]),
        when('on_TextBox_change', 'bill', 20, 320, [block('procedures_callnoreturn', {}, {}, { extraState: { name: 'work it out' } })])])
    },
    timer: {
      name: 'Study timer', blurb: 'Count down, then speak up.', screen: { fill: '#fde4ee' },
      parts: [
        newPart('Label', 'left', 'TimeLeft', { text: '10', size: 80, align: 'center', color: '#4527a0' }),
        newPart('Button', 'go', 'Start', { text: 'Start 10 seconds' }),
        newPart('Timer', 'clock', 'Clock', { running: false }),
        newPart('Speaker', 'voice', 'Voice'),
        newPart('Notice', 'note', 'Message')],
      blocks: program([
        when('on_Button_tap', 'go', 20, 20, [
          setv('seconds', n(10)), set('Label', 'left', 'text', v('seconds')),
          set('Timer', 'clock', 'running', block('logic_boolean', { BOOL: 'TRUE' }))]),
        when('on_Timer_tick', 'clock', 20, 190, [
          setv('seconds', math('MINUS', v('seconds'), n(1))), set('Label', 'left', 'text', v('seconds')),
          block('controls_if', {}, {
            IF0: block('logic_compare', { OP: 'LTE' }, { A: v('seconds'), B: n(0) }),
            DO0: chain([
              set('Timer', 'clock', 'running', block('logic_boolean', { BOOL: 'FALSE' })),
              block('call_Speaker_say', { PART: 'voice' }, { text: t('Time for a break') }),
              block('call_Notice_show', { PART: 'note' }, { text: t('Time for a break!') })]) })])], ['seconds'])
    },
    quiz: {
      name: 'Mini quiz', blurb: 'Three screens and one question.',
      screens: [{ id: 'home', name: 'Home', fill: '#fff3d1' }, { id: 'ask', name: 'Question', fill: '#dff3ee' }, { id: 'end', name: 'Result', fill: '#fde4ee' }],
      parts: [
        onScreen('home', newPart('Label', 'title', 'Title', { text: 'Space quiz', size: 44, align: 'center', color: '#4527a0' })),
        onScreen('home', newPart('Button', 'start', 'StartQuiz', { text: 'Start' })),
        onScreen('ask', newPart('Label', 'q', 'Question', { text: 'Which planet is closest to the Sun?', size: 24 })),
        onScreen('ask', newPart('List', 'answers', 'Answers', { items: 'Venus\nMercury\nMars' })),
        onScreen('end', newPart('Label', 'result', 'Result', { text: '', size: 30, align: 'center' })),
        onScreen('end', newPart('Button', 'again', 'PlayAgain', { text: 'Play again' }))],
      blocks: program([
        when('on_Button_tap', 'start', 20, 20, [block('go_screen', { SCREEN: 'ask' })]),
        when('on_List_choose', 'answers', 20, 120, [
          block('controls_if', {}, {
            IF0: block('logic_compare', { OP: 'EQ' }, { A: get('List', 'answers', 'chosen'), B: t('Mercury') }),
            DO0: set('Label', 'result', 'text', t('Correct!')),
            ELSE: set('Label', 'result', 'text', t('Not quite. It is Mercury.')) }, { extraState: { hasElse: true } }),
          block('go_screen', { SCREEN: 'end' })]),
        when('on_Button_tap', 'again', 20, 340, [block('go_screen', { SCREEN: 'home' })])])
    }
  };
})();
