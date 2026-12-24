// What is saved after a recording or a deletion keeps every saved
// recording, loaded or not; with all of them loaded, numbering is as before.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import { installFakeBrowser } from './helpers/fake-browser.js';

const silence = () => ({
    duration: 1,
    numberOfChannels: 1,
    length: 8,
    sampleRate: 8000,
    getChannelData: () => new Float32Array(8),
});

function installDecoder({ held = [] } = {}) {
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    let reachedHeld;
    const heldReached = new Promise(resolve => { reachedHeld = resolve; });
    globalThis.AudioContext = class {
        currentTime = 0;
        async decodeAudioData(arrayBuffer) {
            const sound = new Uint8Array(arrayBuffer)[0];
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

async function seedSavedRecordings(count) {
    const saved = [];
    for (let id = 1; id <= count; id++) {
        await window.storage.saveAudio(id, soundBlob(id));
        saved.push({ id, name: `Recording ${id}`, duration: 1, timestamp: new Date() });
    }
    await window.storage.saveMetadata(saved);
}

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

const savedNames = () => window.storage.loadMetadata().map(m => m.name);

async function setUp() {
    installFakeBrowser();
    const { state } = await import('../www/modules/state.js');
    const recordings = await import('../www/modules/recordings.js');
    return { state, ...recordings };
}

describe('saved recordings kept', () => {
    test('all readable: the new one is Recording 3, saved after the two', async () => {
        const { state, addRecordingFromBlob, loadSavedRecordings } = await setUp();
        await seedSavedRecordings(2);

        await openApp(state, loadSavedRecordings).loading;
        await addRecordingFromBlob(soundBlob(100));

        assert.deepEqual(state.recordings.map(r => r.name), ['Recording 1', 'Recording 2', 'Recording 3']);
        assert.deepEqual(savedNames(), ['Recording 1', 'Recording 2', 'Recording 3']);
    });

    test('deleting one while the others load keeps them saved', async () => {
        const { state, deleteRecording, loadSavedRecordings } = await setUp();
        await seedSavedRecordings(3);

        const opening = openApp(state, loadSavedRecordings, { held: [2] });
        await opening.heldReached;
        assert.deepEqual(state.recordings.map(r => r.name), ['Recording 1']);
        await deleteRecording(0);
        opening.release();
        await opening.loading;

        assert.deepEqual(savedNames(), ['Recording 2', 'Recording 3']);
        await openApp(state, loadSavedRecordings).loading;
        assert.deepEqual(state.recordings.map(r => r.name), ['Recording 2', 'Recording 3']);
    });

    test('a recording made while others load is saved after them', async () => {
        const { state, addRecordingFromBlob, loadSavedRecordings } = await setUp();
        await seedSavedRecordings(3);

        const opening = openApp(state, loadSavedRecordings, { held: [1] });
        await opening.heldReached;
        await addRecordingFromBlob(soundBlob(100));
        opening.release();
        await opening.loading;

        assert.deepEqual(savedNames(), ['Recording 1', 'Recording 2', 'Recording 3', 'Recording 4']);
    });
});
