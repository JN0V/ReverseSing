// The number given to the next recording, with the real storage.js over a
// fake localStorage. Reopening the app is played out as a new page would
// see it: the app's state back to what state.js starts with, then
// loadSavedRecordings reads what the last session saved.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import { installFakeBrowser } from './helpers/fake-browser.js';

// Saves Recording 1 to Recording <count> the way the app keeps them:
// each audio under its id, and the list of them as metadata.
async function seedSavedRecordings(browser, count) {
    const saved = [];
    for (let id = 1; id <= count; id++) {
        await window.storage.saveAudio(id, browser.blob());
        saved.push({ id, name: `Recording ${id}`, duration: 1, timestamp: new Date() });
    }
    await window.storage.saveMetadata(saved);
}

// The app opened anew: state as state.js starts it, then the saved
// recordings loaded as the app does on start.
async function reopenApp(state, loadSavedRecordings) {
    state.recordings = [];
    state.currentRecordingIndex = null;
    state.recordingCounter = 0;
    state.audioBuffer = null;
    state.reversedAudioBuffer = null;
    await loadSavedRecordings();
}

describe('recording numbering', () => {
    // After one restart
    // Given Recording 1 and Recording 2 saved,
    // When I reopen the app and record,
    // Then the new recording is Recording 3.
    // Clauses:
    // - Given two saved, numbered 1 and 2: seedSavedRecordings(browser, 2),
    //   and the loaded list is checked to be exactly those two.
    // - Given a reopened app: reopenApp resets state and loads storage.
    // - Then the new one (the last added) is named Recording 3: the
    //   names list must be exactly 1, 2, 3, so Recording 4 fails it.
    // - Then it is kept under that name: the saved metadata ends with
    //   Recording 3.
    // Cheapest wrong change: naming from recordings.length + 1 would pass
    // here, but not when a gap was left by a deletion; the scenario names
    // no deletion, so it is not refused.
    test('after one restart the next recording is Recording 3', async () => {
        const browser = installFakeBrowser();
        const { state } = await import('../www/modules/state.js');
        const { addRecordingFromBlob, loadSavedRecordings } = await import('../www/modules/recordings.js');
        await seedSavedRecordings(browser, 2);

        await reopenApp(state, loadSavedRecordings);
        assert.deepEqual(state.recordings.map(r => r.name), ['Recording 1', 'Recording 2']);

        await addRecordingFromBlob(browser.blob());

        assert.deepEqual(state.recordings.map(r => r.name), ['Recording 1', 'Recording 2', 'Recording 3']);
        const saved = JSON.parse(browser.localStorage.getItem('reversesing_recordings'));
        assert.equal(saved[saved.length - 1].name, 'Recording 3');
    });

    // After two restarts
    // Given Recording 1 to Recording 3 saved,
    // When I reopen the app and record,
    // Then the new recording is Recording 4.
    // Clauses:
    // - Given three saved, numbered 1 to 3: seedSavedRecordings(browser, 3),
    //   the loaded list checked to be exactly those three.
    // - Given a reopened app: reopenApp.
    // - Then the new one is Recording 4, not 5: names list exactly 1..4.
    // - Then it is kept under that name: saved metadata ends with it.
    // Cheapest wrong change: a fixed "Recording 3" passes the first test
    // and fails here.
    test('after two restarts the next recording is Recording 4', async () => {
        const browser = installFakeBrowser();
        const { state } = await import('../www/modules/state.js');
        const { addRecordingFromBlob, loadSavedRecordings } = await import('../www/modules/recordings.js');
        await seedSavedRecordings(browser, 3);

        await reopenApp(state, loadSavedRecordings);
        assert.deepEqual(state.recordings.map(r => r.name), ['Recording 1', 'Recording 2', 'Recording 3']);

        await addRecordingFromBlob(browser.blob());

        assert.deepEqual(
            state.recordings.map(r => r.name),
            ['Recording 1', 'Recording 2', 'Recording 3', 'Recording 4']
        );
        const saved = JSON.parse(browser.localStorage.getItem('reversesing_recordings'));
        assert.equal(saved[saved.length - 1].name, 'Recording 4');
    });

    // Without a restart (kept as today)
    // Given a fresh install,
    // When I record three times,
    // Then the names are Recording 1, Recording 2, Recording 3.
    // Clauses:
    // - Given a fresh install: a new fake browser with nothing stored,
    //   the app opened on it (reopenApp loads nothing).
    // - Then the three names, in order: deepEqual on the list.
    // Cheapest wrong change: starting the counter at 1 on an empty
    // storage would give Recording 2, 3, 4 and fail it.
    test('without a restart three recordings are Recording 1, 2 and 3', async () => {
        const browser = installFakeBrowser();
        const { state } = await import('../www/modules/state.js');
        const { addRecordingFromBlob, loadSavedRecordings } = await import('../www/modules/recordings.js');
        await reopenApp(state, loadSavedRecordings);
        assert.equal(state.recordings.length, 0);

        await addRecordingFromBlob(browser.blob());
        await addRecordingFromBlob(browser.blob());
        await addRecordingFromBlob(browser.blob());

        assert.deepEqual(state.recordings.map(r => r.name), ['Recording 1', 'Recording 2', 'Recording 3']);
    });
});
