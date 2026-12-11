const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

// The banner's turbo sentence and the vessel readout's state word, run as the
// page runs them (owner, 2026-10-07: metered process gas is the designed mode).
const source = readFileSync(join(__dirname, '../src/pihti/static/js/diagram.js'), 'utf8');
const between = (start, end) => source.slice(source.indexOf(start), source.indexOf(end));
const code = [
    between('    function warningText(', '    async function toggleElementStatus('),
    between('    function inSentence(', '    /* What the prediction finds each vessel'),
    between('    function stateWord(', '    function stateColour('),
].join('\n');

function page() {
    const context = vm.createContext({
        displayName: id => ({TMPU: 'Plasma turbo pump (TMPU)', TMPD: 'QMS turbo pump (TMPD)'})[id] || id,
        plumbing: {states: [{id: 'gas', label: 'Gas'}, {id: 'upstream-high-vacuum', label: 'High vacuum, plasma side'}]},
    });
    vm.runInContext(code, context);
    return context;
}

const turbo = extra => ({kind: 'turbo', id: 'TMPU', volume: 'plasma-turbo-line', state: 'gas', level: 1, ...extra});

test('vent air warns turbos and process gas warns the active ion gauge', () => {
    const {warningText} = page();
    assert.equal(warningText([turbo()]), '');
    const air = turbo({state: 'air', level: 2});
    assert.match(warningText([air, {...air, id: 'TMPD'}]), /air reaches the plasma turbo pump .* and QMS turbo pump .*which are marked running/);
    assert.match(warningText([{kind: 'gauge', id: 'IG', state: 'gas'}]), /gas reaches the IG, which is switched on/);
});

test('metered process gas reads as an operating state in the vessel readout', () => {
    const {connectionStateWord} = page();
    assert.equal(connectionStateWord({state: 'gas', metered_only: true}), 'gas · metered');
    assert.equal(connectionStateWord({state: 'gas', metered_only: false}), 'gas');
    assert.equal(connectionStateWord({state: 'upstream-high-vacuum', slow_route_only: true}), 'high vacuum · slow route');
});
