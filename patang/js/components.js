/*
 * components.js - the list of parts people can add to an app.
 *
 * To add a new part: describe it here, then write its drawing function in
 * runtime.js under `parts`. Its inspector and its blocks appear by themselves.
 *
 * prop kinds: text | long | number | color | bool | choice | image | audio | hidden
 * `hidden` props can be read by blocks but are not shown in the inspector.
 */
(function () {
  var width = { key: 'width', label: 'Width', kind: 'choice', value: 'full', options: [['Full row', 'full'], ['Half row', 'half']], blocks: false };
  var visible = { key: 'visible', label: 'Visible', kind: 'bool', value: true };

  window.PARTS = {
    Button: {
      group: 'Basics', about: 'Does something when tapped', color: '#C2185B', icon: '⬭',
      props: [
        { key: 'text', label: 'Text', kind: 'text', value: 'Tap me' },
        { key: 'fill', label: 'Fill colour', kind: 'color', value: '#4527a0' },
        { key: 'color', label: 'Text colour', kind: 'color', value: '#ffffff' }, width, visible],
      events: [['tap', 'is tapped']]
    },
    Label: {
      group: 'Basics', about: 'Shows words or numbers', color: '#4527A0', icon: 'Aa',
      props: [
        { key: 'text', label: 'Text', kind: 'long', value: 'Hello!' },
        { key: 'size', label: 'Text size', kind: 'number', value: 18 },
        { key: 'color', label: 'Text colour', kind: 'color', value: '#1b1b3a' },
        { key: 'align', label: 'Align', kind: 'choice', value: 'left', options: [['Left', 'left'], ['Centre', 'center'], ['Right', 'right']], blocks: false },
        width, visible]
    },
    TextBox: {
      group: 'Basics', about: 'Lets people type', color: '#00695C', icon: 'I',
      props: [
        { key: 'text', label: 'Text', kind: 'text', value: '' },
        { key: 'hint', label: 'Hint', kind: 'text', value: 'Type here' }, width, visible],
      events: [['change', 'is typed in']]
    },
    Switch: {
      group: 'Choices', about: 'Turns something on or off', color: '#AD5A00', icon: '◐',
      props: [
        { key: 'text', label: 'Text', kind: 'text', value: 'Turn on' },
        { key: 'on', label: 'On', kind: 'bool', value: false }, width, visible],
      events: [['flip', 'is flipped']]
    },
    Slider: {
      group: 'Choices', about: 'Picks a number by sliding', color: '#1565C0', icon: '⊸',
      props: [
        { key: 'value', label: 'Value', kind: 'number', value: 50 },
        { key: 'min', label: 'Smallest', kind: 'number', value: 0 },
        { key: 'max', label: 'Largest', kind: 'number', value: 100 }, width, visible],
      events: [['move', 'is moved']]
    },
    Picture: {
      group: 'Basics', about: 'Shows an image', color: '#6D4C41', icon: '▣',
      props: [
        { key: 'source', label: 'Picture', kind: 'image', value: '' },
        { key: 'alt', label: 'Description', kind: 'text', value: '' },
        { key: 'height', label: 'Height', kind: 'number', value: 160 }, width, visible]
    },
    Sketchpad: {
      group: 'Media', about: 'A surface to draw on', color: '#00838F', icon: '✎',
      props: [
        { key: 'ink', label: 'Ink colour', kind: 'color', value: '#c2185b' },
        { key: 'thickness', label: 'Line thickness', kind: 'number', value: 6 },
        { key: 'fill', label: 'Paper colour', kind: 'color', value: '#ffffff' },
        { key: 'height', label: 'Height', kind: 'number', value: 260, blocks: false },
        { key: 'x', label: 'Touch x', kind: 'hidden', value: 0 },
        { key: 'y', label: 'Touch y', kind: 'hidden', value: 0 },
        { key: 'lastX', label: 'Previous x', kind: 'hidden', value: 0 },
        { key: 'lastY', label: 'Previous y', kind: 'hidden', value: 0 }, visible],
      events: [['touch', 'is touched'], ['drag', 'is dragged on']],
      methods: [
        { key: 'line', label: 'draw line', args: [['x1', 'from x', 0], ['y1', 'y', 0], ['x2', 'to x', 100], ['y2', 'y', 100]] },
        { key: 'dot', label: 'draw dot', args: [['x', 'at x', 50], ['y', 'y', 50], ['r', 'size', 5]] },
        { key: 'clear', label: 'wipe clean', args: [] }]
    },
    Stars: {
      group: 'Choices', about: 'Lets people give a rating', color: '#F9A825', icon: '★',
      props: [
        { key: 'value', label: 'Stars filled', kind: 'number', value: 3 },
        { key: 'color', label: 'Star colour', kind: 'color', value: '#f9a825' }, width, visible],
      events: [['rate', 'is rated']]
    },
    Checkbox: {
      group: 'Choices', about: 'A box to tick', color: '#00796B', icon: '☑',
      props: [
        { key: 'text', label: 'Text', kind: 'text', value: 'I agree' },
        { key: 'on', label: 'Ticked', kind: 'bool', value: false }, width, visible],
      events: [['change', 'is ticked or unticked']]
    },
    Dropdown: {
      group: 'Choices', about: 'Pick one from a menu', color: '#5D4037', icon: '▾',
      props: [
        { key: 'items', label: 'Choices, one per line', kind: 'long', value: 'Red\nGreen\nBlue' },
        { key: 'label', label: 'Label', kind: 'text', value: 'Choose one' },
        { key: 'chosen', label: 'Chosen', kind: 'hidden', value: '' },
        { key: 'position', label: 'Chosen position', kind: 'hidden', value: 0 }, width, visible],
      events: [['choose', 'choice is made']]
    },
    List: {
      group: 'Choices', about: 'Rows people can tap', color: '#283593', icon: '☰',
      props: [
        { key: 'items', label: 'Rows, one per line', kind: 'long', value: 'First\nSecond\nThird' },
        { key: 'chosen', label: 'Tapped row', kind: 'hidden', value: '' },
        { key: 'position', label: 'Tapped position', kind: 'hidden', value: 0 }, width, visible],
      events: [['choose', 'row is tapped']]
    },
    DateBox: {
      group: 'Choices', about: 'Picks a day', color: '#AD1457', icon: '31',
      props: [
        { key: 'label', label: 'Label', kind: 'text', value: 'Date' },
        { key: 'value', label: 'Date', kind: 'date', value: '' }, width, visible],
      events: [['change', 'is changed']]
    },
    TimeBox: {
      group: 'Choices', about: 'Picks a time', color: '#00838F', icon: '⏱',
      props: [
        { key: 'label', label: 'Label', kind: 'text', value: 'Time' },
        { key: 'value', label: 'Time', kind: 'time', value: '' }, width, visible],
      events: [['change', 'is changed']]
    },
    Progress: {
      group: 'Basics', about: 'A bar that fills up', color: '#2E7D32', icon: '▰',
      props: [
        { key: 'value', label: 'Filled (0 to 100)', kind: 'number', value: 40 },
        { key: 'color', label: 'Bar colour', kind: 'color', value: '#c2185b' }, width, visible]
    },
    Photo: {
      group: 'Media', about: 'Takes or picks a photo', color: '#6A1B9A', icon: '◉',
      props: [
        { key: 'text', label: 'Button text', kind: 'text', value: 'Add a photo' },
        { key: 'picture', label: 'Photo', kind: 'hidden', value: '' }, width, visible],
      events: [['take', 'has a new photo']]
    },
    Video: {
      group: 'Media', about: 'Plays a video link', color: '#B71C1C', icon: '▶',
      props: [
        { key: 'source', label: 'Link to an .mp4 file', kind: 'text', value: '' }, visible],
      events: [['finish', 'finishes']],
      methods: [{ key: 'play', label: 'play', args: [] }, { key: 'pause', label: 'pause', args: [] }]
    },
    Music: {
      group: 'Media', about: 'Plays a sound file', color: '#1565C0', icon: '♫', invisible: true,
      props: [
        { key: 'source', label: 'Sound', kind: 'audio', value: '' },
        { key: 'volume', label: 'Volume (0 to 100)', kind: 'number', value: 80 },
        { key: 'loop', label: 'Repeat', kind: 'bool', value: false }],
      events: [['finish', 'finishes']],
      methods: [{ key: 'play', label: 'play', args: [] }, { key: 'pause', label: 'pause', args: [] }, { key: 'stop', label: 'stop', args: [] }]
    },
    Beeper: {
      group: 'Media', about: 'Plays musical notes', color: '#EF6C00', icon: '♩', invisible: true, extraBlocks: ['pick_note'],
      props: [],
      methods: [{ key: 'play', label: 'play', args: [['pitch', 'pitch', 440], ['seconds', 'for seconds', 0.4]] }]
    },
    Web: {
      group: 'Helpers', about: 'Gets data from the internet', color: '#0277BD', icon: '⇄', invisible: true,
      props: [
        { key: 'answer', label: 'Answer', kind: 'hidden', value: '' },
        { key: 'status', label: 'Status number', kind: 'hidden', value: 0 }],
      events: [['answer', 'gets an answer'], ['fail', 'cannot connect']],
      methods: [
        { key: 'ask', label: 'ask', args: [['url', 'link', 'https://']] },
        { key: 'pick', label: 'answer', returns: true, args: [['path', 'part named', 'name']] }]
    },
    Location: {
      group: 'Helpers', about: 'Finds where you are', color: '#33691E', icon: '⌖', invisible: true,
      props: [
        { key: 'latitude', label: 'Latitude', kind: 'hidden', value: 0 },
        { key: 'longitude', label: 'Longitude', kind: 'hidden', value: 0 }],
      events: [['found', 'finds the place'], ['fail', 'cannot find the place']],
      methods: [{ key: 'find', label: 'find me', args: [] }]
    },
    Timer: {
      group: 'Helpers', about: 'Repeats on a beat', color: '#558B2F', icon: '◷', invisible: true,
      props: [
        { key: 'every', label: 'Seconds between ticks', kind: 'number', value: 1 },
        { key: 'running', label: 'Running', kind: 'bool', value: true }],
      events: [['tick', 'ticks']]
    },
    Speaker: {
      group: 'Media', about: 'Reads text aloud', color: '#8E24AA', icon: '♪', invisible: true,
      props: [{ key: 'language', label: 'Language', kind: 'choice', value: 'en-IN', blocks: false,
        options: [['English (India)', 'en-IN'], ['Hindi', 'hi-IN'], ['Tamil', 'ta-IN'], ['Bengali', 'bn-IN'], ['English (US)', 'en-US'], ['Spanish', 'es-ES'], ['French', 'fr-FR']] }],
      methods: [{ key: 'say', label: 'say', args: [['text', '', 'Hello']] }]
    },
    Notice: {
      group: 'Helpers', about: 'Pops up a short message', color: '#D84315', icon: '!', invisible: true,
      props: [{ key: 'seconds', label: 'Seconds on screen', kind: 'number', value: 3 }],
      methods: [{ key: 'show', label: 'show', args: [['text', '', 'Done!']] }]
    },
    Store: {
      group: 'Helpers', about: 'Remembers things', color: '#37474F', icon: '▤', invisible: true,
      props: [],
      methods: [
        { key: 'save', label: 'save', args: [['value', 'value', 0], ['key', 'under name', 'score']] },
        { key: 'read', label: 'read', returns: true, args: [['key', 'name', 'score'], ['fallback', 'or if empty', 0]] }]
    }
  };

  /* Make a new part object with default values. */
  window.newPart = function (type, id, name, props) {
    var out = { id: id, type: type, name: name, props: {} };
    PARTS[type].props.forEach(function (p) { out.props[p.key] = p.value; });
    Object.assign(out.props, props);
    return out;
  };

  window.PART_GROUPS = ['Basics', 'Choices', 'Media', 'Helpers'];

  /* Older projects had one screen. Return a copy that has a list of screens. */
  window.upgradeProject = function (p) {
    var out = Object.assign({}, p);
    if (!out.screens) out.screens = [{ id: 'home', name: 'Home', fill: p.screen ? p.screen.fill : '#ffffff' }];
    delete out.screen;
    out.parts = p.parts.map(function (part) {
      return Object.assign({}, part, { screen: part.screen || out.screens[0].id });
    });
    return out;
  };
})();
