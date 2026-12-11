const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../src/pihti/static/js/history.js'), 'utf8');
const events = [
    {ts: '2026-09-09 12:00:00', id: 'valve', state: false, user: 'Example'},
    {ts: '2026-09-10 12:00:00', id: 'valve', state: true, user: 'Example'},
];

async function open({search = '', saved, rows = events, fail = false, storageThrows = false, cachedDiagram = false, powerHistory = false, stateNow = {valve: 'active'}} = {}) {
    const nodes = new Map(), listeners = {};
    const element = () => ({
        children: [], textContent: '', hidden: false, value: '', dataset: {},
        classList: {toggle() {}}, setAttribute() {}, removeAttribute() {},
        addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; },
        closest() { return null; }, append(...items) { this.children.push(...items); },
        replaceChildren(...items) { this.children = items; },
    });
    const get = id => { if (!nodes.has(id)) nodes.set(id, element()); return nodes.get(id); };
    let address, calendar, applied;
    const requested = [];
    const context = {
        URLSearchParams, console: {error() {}},
        document: {
            readyState: 'loading', createElement: element, getElementById: get,
            querySelector: get, addEventListener(name, fn) { listeners[name] = fn; },
        },
        localStorage: {
            getItem() { if (storageThrows) throw Error('unavailable'); return saved; },
            setItem(_, value) { if (storageThrows) throw Error('unavailable'); saved = value; },
        },
        window: {
            powerHistory,
            location: {search}, history: {replaceState(_, __, url) { address = url; }},
            pihtiCalendar: {render(value) { calendar = value; }},
            applyState(state, moment) { applied = {state, moment}; },
        },
        fetch: async url => {requested.push(url); return {ok: !fail, json: async () => url.endsWith('/history/events') ? rows : stateNow};},
    };
    vm.runInNewContext(source, context);
    if (cachedDiagram) context.window.pihtiDiagramReady = true;
    await listeners.DOMContentLoaded();
    if (!cachedDiagram) listeners['pihti:diagram-ready']();
    return {get, requested, address: () => address, applied: () => applied, selectDay: day => calendar.onSelect(day)};
}

test('History paints when cached diagram resources finish before its load listener', async () => {
    const page = await open({cachedDiagram: true});
    assert.equal(page.applied().moment, events[1].ts);
});

test('first visit selects latest; memory restores an exact older event; explicit link wins', async () => {
    assert.equal((await open()).applied().moment, events[1].ts);
    assert.equal((await open({saved: events[0].ts})).applied().moment, events[0].ts);
    assert.equal((await open({saved: events[0].ts, search: '?at=2026-09-10T12:00:00'})).applied().moment, events[1].ts);
});

test('missing or unavailable memory falls back to latest', async () => {
    assert.equal((await open({saved: 'removed timestamp'})).applied().moment, events[1].ts);
    assert.equal((await open({storageThrows: true})).applied().moment, events[1].ts);
});

test('layout changes in the same second keep distinct History and SVG links', async () => {
    const rows = [events[0], {...events[0], id: 'mizuno-station', state: true}];
    const stamp = encodeURIComponent(rows[0].ts);
    for (const [index, state] of ['inactive', 'active'].entries()) {
        const page = await open({rows, search: `?at=${stamp}&event=${index}`, stateNow: {}});
        assert.equal(page.applied().state['mizuno-station'], state);
        assert.equal(new URLSearchParams(page.address().split('?')[1]).get('event'), String(index));
        assert.equal(page.get('moment-image-link').href, `/state.svg?at=${stamp}&event=${index}`);
    }
});

test('day selection reconstructs its final state and carries it over an empty day', async () => {
    const page = await open();
    page.selectDay('2026-09-09');
    assert.equal(page.applied().state.valve, 'inactive');
    page.selectDay('2026-09-11');
    assert.equal(page.applied().moment, events[1].ts);
    const restored = await open({search: page.address().split('?')[1]});
    assert.equal(restored.get('timeline-label').textContent, 'Timeline · 2026-09-11');
    assert.equal(restored.applied().moment, events[1].ts);
});

test('before history, empty history and failed loads do not masquerade as a recorded diagram', async () => {
    for (const options of [{search: '?day=2026-09-08'}, {search: '?at=2026-09-09T11:00:00'}, {rows: []}, {fail: true}]) {
        const page = await open(options);
        assert.equal(page.get('diagram-container').hidden, true);
        assert.equal(page.applied(), undefined);
    }
    assert.match((await open({fail: true})).get('history-status').textContent, /could not be loaded/);
    assert.match((await open({rows: []})).get('history-status').textContent, /No recorded changes/);
});


test('Power history uses separate endpoints and keeps later controls unrecorded at earlier moments', async () => {
    const rows = [
        {ts:'2026-10-01 10:00:00',id:'anode-power-switch',state:true,user:'Preview'},
        {ts:'2026-10-01 11:00:00',id:'cathode-water',state:true,user:'Preview'},
    ];
    const page = await open({powerHistory:true,rows,search:'?at=2026-10-01T10:00:00',stateNow:{'anode-power-switch':'active','cathode-water':'active'}});
    assert.deepEqual(page.requested,['/power/history/events','/power/elements-state']);
    assert.match(page.address(),/^\/history\?diagram=power&/);
    assert.equal(page.applied().state['anode-power-switch'],'active');
    assert.equal(page.applied().state['cathode-water'],undefined);
    assert.equal(page.get('moment-image').hidden,true);
});
