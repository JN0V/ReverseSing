// Saved recordings that this opening of the app could not load (still
// loading, or refused by the decoder) must not be lost or replaced when a
// new recording is made or another one deleted. Real storage.js over a
// fake localStorage; a fake AudioContext can refuse to decode, or hold
// back the decoding of, chosen saved recordings. Each saved recording N
// holds its own bytes [N, N, N, N]: its first byte is its "own sound".
// A recording made in a test holds the bytes [100, 100, 100, 100].
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import { installFakeBrowser } from './helpers/fake-browser.js';

const NEW_SOUND = 100;

const silence = () => ({
    duration: 1,
    numberOfChannels: 1,
    length: 8,
    sampleRate: 8000,
    getChannelData: () => new Float32Array(8),
});

// The decoder the app gets on its next opening: it refuses the sounds in
// `unreadable`, and holds back those in `held` until release() is called.
function installDecoder({ unreadable = [], held = [] } = {}) {
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    let reachedHeld;
    const heldReached = new Promise(resolve => { reachedHeld = resolve; });
    globalThis.AudioContext = class {
        currentTime = 0;
        async decodeAudioData(arrayBuffer) {
            const sound = new Uint8Array(arrayBuffer)[0];
            if (unreadable.includes(sound)) throw new Error(`cannot decode ${sound}`);
            if (held.includes(sound)) {
                reachedHeld();
                await gate;
            }
            return silence();
        }
        createBuffer() { return silence(); }
    };
    return { release, heldReached };
}

const soundBlob = n => new Blob([new Uint8Array([n, n, n, n])], { type: 'audio/webm' });

// Saves Recording 1 to Recording <count>, each with its own sound, the
// way the app keeps them.
async function seedSavedRecordings(count) {
    const saved = [];
    for (let id = 1; id <= count; id++) {
        await window.storage.saveAudio(id, soundBlob(id));
        saved.push({ id, name: `Recording ${id}`, duration: 1, timestamp: new Date() });
    }
    await window.storage.saveMetadata(saved);
}

// The app opened anew, as a new page sees it: state as state.js starts
// it, the given decoder, then the saved recordings loaded. Returns the
// loading, not awaited, so a test can act while it runs.
function openApp(state, loadSavedRecordings, decoder = {}) {
    state.recordings = [];
    state.currentRecordingIndex = null;
    state.recordingCounter = 0;
    state.audioBuffer = null;
    state.reversedAudioBuffer = null;
    state.audioContext = null;
    const control = installDecoder(decoder);
    return { loading: loadSavedRecordings(), ...control };
}

// Each listed recording as [name, first byte of its sound].
async function namesAndSounds(state) {
    const list = [];
    for (const r of state.recordings) {
        list.push([r.name, new Uint8Array(await r.blob.arrayBuffer())[0]]);
    }
    return list.sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true }));
}

async function setUp() {
    installFakeBrowser();
    const { state } = await import('../www/modules/state.js');
    const recordings = await import('../www/modules/recordings.js');
    return { state, ...recordings };
}

describe('recordings not loaded at this opening', () => {
    // Recorded at once
    // Given six saved recordings still loading,
    // When I record,
    // Then after reopening the six are there with their own sound, and the
    // new one is Recording 7.
    // Clauses:
    // - Given six saved: seedSavedRecordings(6), sounds 1 to 6.
    // - Given still loading: the decoder holds back all six; the record
    //   starts only once loading reached the first of them, and they are
    //   released after (so a fix that makes recording wait still ends).
    // - Then after reopening: a second opening that reads everything.
    // - Then the six there with their own sound, and the new one is
    //   Recording 7 with the new sound: the whole list compared, so an
    //   overwritten sound, a lost one or another number fails.
    // Cheapest wrong change: numbering from the loaded list alone still
    // gives Recording 1 and overwrites the first saved sound.
    test('a recording made while saved ones load keeps them all and is Recording 7', async () => {
        const { state, addRecordingFromBlob, loadSavedRecordings } = await setUp();
        await seedSavedRecordings(6);

        const opening = openApp(state, loadSavedRecordings, { held: [1, 2, 3, 4, 5, 6] });
        await opening.heldReached;
        const recorded = addRecordingFromBlob(soundBlob(NEW_SOUND));
        await new Promise(resolve => setTimeout(resolve, 20));
        opening.release();
        await Promise.all([opening.loading, recorded]);

        await openApp(state, loadSavedRecordings).loading;
        assert.deepEqual(await namesAndSounds(state), [
            ['Recording 1', 1],
            ['Recording 2', 2],
            ['Recording 3', 3],
            ['Recording 4', 4],
            ['Recording 5', 5],
            ['Recording 6', 6],
            ['Recording 7', NEW_SOUND],
        ]);
    });

    // Newest unreadable
    // Given three saved recordings and the third unreadable at this opening,
    // When I record,
    // Then the new one is Recording 4, and the third is back with its own
    // sound at the next opening that can read it.
    // Clauses:
    // - Given three saved: seedSavedRecordings(3).
    // - Given the third unreadable now: the decoder refuses sound 3.
    // - Then the new one is Recording 4: the last listed after recording
    //   is named so, and at the next opening the new sound is Recording 4.
    // - Then the third back with its own sound: Recording 3 with sound 3
    //   at the next opening, which reads everything.
    // Cheapest wrong change: taking the highest loaded id gives
    // Recording 3 and overwrites the third sound.
    test('the newest saved one unreadable: the new one is Recording 4 and the third comes back', async () => {
        const { state, addRecordingFromBlob, loadSavedRecordings } = await setUp();
        await seedSavedRecordings(3);

        await openApp(state, loadSavedRecordings, { unreadable: [3] }).loading;
        await addRecordingFromBlob(soundBlob(NEW_SOUND));
        assert.equal(state.recordings[state.recordings.length - 1].name, 'Recording 4');

        await openApp(state, loadSavedRecordings).loading;
        assert.deepEqual(await namesAndSounds(state), [
            ['Recording 1', 1],
            ['Recording 2', 2],
            ['Recording 3', 3],
            ['Recording 4', NEW_SOUND],
        ]);
    });

    // Older one unreadable
    // Given three saved recordings and the second unreadable at this opening,
    // When I record,
    // Then the second is back at the next opening that can read it.
    // Clauses:
    // - Given three saved: seedSavedRecordings(3).
    // - Given the second unreadable now: the decoder refuses sound 2.
    // - Then the second back: exactly one Recording 2 at the next opening,
    //   with its own sound 2 (not replaced by another).
    // Cheapest wrong change: saving only the loaded list drops it; this
    // test fails on that.
    test('an older saved one unreadable comes back after a recording', async () => {
        const { state, addRecordingFromBlob, loadSavedRecordings } = await setUp();
        await seedSavedRecordings(3);

        await openApp(state, loadSavedRecordings, { unreadable: [2] }).loading;
        await addRecordingFromBlob(soundBlob(NEW_SOUND));

        await openApp(state, loadSavedRecordings).loading;
        const seconds = (await namesAndSounds(state)).filter(([name]) => name === 'Recording 2');
        assert.deepEqual(seconds, [['Recording 2', 2]]);
    });

    // Another one deleted
    // Given four saved recordings and the fourth unreadable at this opening,
    // When I delete the first,
    // Then the fourth is back at the next opening that can read it, and the
    // first is not.
    // Clauses:
    // - Given four saved: seedSavedRecordings(4).
    // - Given the fourth unreadable now: the decoder refuses sound 4.
    // - When I delete the first: deleteRecording(0), the first listed,
    //   checked to be Recording 1.
    // - Then the fourth back: Recording 4 with sound 4 at the next opening.
    // - Then the first not: no Recording 1 at the next opening.
    // Cheapest wrong change: keeping every saved entry, the deleted one
    // too, brings the first back; the whole list is compared.
    test('deleting one keeps a saved one that was unreadable', async () => {
        const { state, deleteRecording, loadSavedRecordings } = await setUp();
        await seedSavedRecordings(4);

        await openApp(state, loadSavedRecordings, { unreadable: [4] }).loading;
        assert.equal(state.recordings[0].name, 'Recording 1');
        await deleteRecording(0);

        await openApp(state, loadSavedRecordings).loading;
        assert.deepEqual(await namesAndSounds(state), [
            ['Recording 2', 2],
            ['Recording 3', 3],
            ['Recording 4', 4],
        ]);
    });
});
