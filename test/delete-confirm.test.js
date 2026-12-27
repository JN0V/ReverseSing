// Delete asks before it erases a take: the browser's question box names
// the take, in the chosen language, and nothing is touched before the
// answer. Cancel keeps the take, saved and playing; OK deletes it.
//
// The question box is replaced by a stand-in that keeps each text it was
// asked and gives the answer the test wants.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import { installFakeBrowser } from './helpers/fake-browser.js';

const soundBlob = n => new Blob([new Uint8Array([n, n, n, n])], { type: 'audio/webm' });

// Two takes, "Recording 1" and "Recording 2", saved as the app saves them,
// listed in the order of the ids given.
async function seedTwoTakes(order) {
    const saved = [];
    for (const id of order) {
        await window.storage.saveAudio(id, soundBlob(id));
        saved.push({ id, name: `Recording ${id}`, duration: 1, timestamp: new Date() });
    }
    await window.storage.saveMetadata(saved);
}

// The app opened: nothing in memory, the saved takes loaded.
async function openApp(state, loadSavedRecordings) {
    state.recordings = [];
    state.currentRecordingIndex = null;
    state.recordingCounter = 0;
    state.audioBuffer = null;
    state.reversedAudioBuffer = null;
    state.audioContext = null;
    state.source = null;
    state.isPlaying = false;
    await loadSavedRecordings();
}

// The question box answers `answer`; the texts it was asked are returned.
function answerQuestion(answer) {
    const asked = [];
    globalThis.confirm = text => {
        asked.push(text);
        return answer;
    };
    return asked;
}

// Each call to remove a take's audio from storage, by id.
function watchAudioRemovals() {
    const removed = [];
    const deleteAudio = window.storage.deleteAudio;
    window.storage.deleteAudio = async id => {
        removed.push(id);
        return deleteAudio(id);
    };
    return removed;
}

async function setUp(language = 'en', order = [1, 2]) {
    installFakeBrowser({ language });
    const { state } = await import('../www/modules/state.js');
    const { dom } = await import('../www/modules/dom.js');
    const recordings = await import('../www/modules/recordings.js');
    const playback = await import('../www/modules/playback.js');
    await seedTwoTakes(order);
    await openApp(state, recordings.loadSavedRecordings);
    assert.deepEqual(state.recordings.map(r => r.name), order.map(id => `Recording ${id}`));
    return { state, dom, ...recordings, ...playback };
}

const listedNames = state => state.recordings.map(r => r.name);
const savedNames = () => window.storage.loadMetadata().map(m => m.name);
const savedAudio = id => localStorage.getItem(`recording_audio_${id}`);

describe('delete confirm', () => {
    // Cancel keeps it
    // Given two takes,
    // When I tap Delete on "Recording 1" and answer Cancel,
    // Then both are still listed, and both are there after the app is
    // opened again.
    // Clauses:
    // - two takes: both saved and loaded on opening (setUp checks it).
    // - the question is asked and answered Cancel: one text asked.
    // - both still listed: the names in the list and the count shown.
    // - nothing touched before the answer: the saved list and both audios
    //   unchanged, and no removal of the audio asked of storage.
    // - both there after opening again: the app reopened lists both.
    // Cheapest wrong change: asking after the audio is removed; the
    // removal watch and the saved audio check refuse it.
    test('Cancel keeps both takes, listed and saved', async () => {
        const { state, dom, deleteRecording, loadSavedRecordings } = await setUp();
        const audioBefore = [savedAudio(1), savedAudio(2)];
        const metadataBefore = localStorage.getItem('reversesing_recordings');
        const removed = watchAudioRemovals();
        const asked = answerQuestion(false);

        await deleteRecording(0);

        assert.equal(asked.length, 1, 'the question is asked once');
        assert.deepEqual(listedNames(state), ['Recording 1', 'Recording 2']);
        assert.equal(String(dom.recordingCount.textContent), '2');
        assert.deepEqual(removed, [], 'no audio is removed from storage');
        assert.equal(localStorage.getItem('reversesing_recordings'), metadataBefore);
        assert.deepEqual([savedAudio(1), savedAudio(2)], audioBefore);
        assert.notEqual(savedAudio(1), null);

        await openApp(state, loadSavedRecordings);
        assert.deepEqual(listedNames(state), ['Recording 1', 'Recording 2']);
    });

    // OK deletes
    // Given two takes,
    // When I tap Delete on "Recording 1" and answer OK,
    // Then only "Recording 2" is listed, and only it is there after the
    // app is opened again.
    // Clauses:
    // - answered OK: one text asked, true answered.
    // - only "Recording 2" listed: the names in the list and the count.
    // - gone from storage: its audio and its saved entry gone, the other's
    //   audio kept.
    // - only it after opening again: the app reopened lists it alone.
    // Cheapest wrong change: returning on any answer; the list check
    // refuses it.
    test('OK deletes Recording 1, from the list and from storage', async () => {
        const { state, dom, deleteRecording, loadSavedRecordings } = await setUp();
        const asked = answerQuestion(true);

        await deleteRecording(0);

        assert.equal(asked.length, 1, 'the question is asked once');
        assert.deepEqual(listedNames(state), ['Recording 2']);
        assert.equal(String(dom.recordingCount.textContent), '1');
        assert.deepEqual(savedNames(), ['Recording 2']);
        assert.equal(savedAudio(1), null, 'its audio is gone from storage');
        assert.notEqual(savedAudio(2), null, 'the other audio is kept');

        await openApp(state, loadSavedRecordings);
        assert.deepEqual(listedNames(state), ['Recording 2']);
    });

    // The question names the take
    // Given a take named "Recording 1",
    // When I tap its Delete,
    // Then the question reads "Delete this recording?" and, on the next
    // line, "Recording 1".
    // Clauses:
    // - a take named "Recording 1": listed second, after "Recording 2",
    //   so neither its place nor the first take's name gives its name.
    // - its Delete: the index where "Recording 1" sits, 1 (setUp checks
    //   the order).
    // - the question, its words and that take's name on the next line:
    //   the text asked is exactly both, joined by a line break, asked once.
    // Cheapest wrong change: the first take's name, or "Recording" and
    // the index plus one; both give "Recording 2" here and fail.
    test('the question reads Delete this recording? then Recording 1', async () => {
        const { state, deleteRecording } = await setUp('en', [2, 1]);
        assert.equal(state.recordings[1].name, 'Recording 1');
        const asked = answerQuestion(false);

        await deleteRecording(1);

        assert.deepEqual(asked, ['Delete this recording?\nRecording 1']);
    });

    // French
    // Given the language set to French,
    // When I tap Delete,
    // Then the question reads "Supprimer cet enregistrement ?".
    // Clauses:
    // - set to French: the fake browser with French chosen.
    // - the question reads the French words: its first line is exactly
    //   them, asked once.
    // Cheapest wrong change: the English text written in the code; the
    // first-line check refuses it.
    test('in French the question reads Supprimer cet enregistrement ?', async () => {
        const { deleteRecording } = await setUp('fr');
        const asked = answerQuestion(false);

        await deleteRecording(0);

        assert.equal(asked.length, 1, 'the question is asked once');
        assert.equal(asked[0].split('\n')[0], 'Supprimer cet enregistrement ?');
    });

    // Playing take
    // Given "Recording 1" playing,
    // When I tap its Delete and answer Cancel,
    // Then it goes on playing.
    // Clauses:
    // - "Recording 1" playing: selected and played forwards (checked).
    // - answered Cancel: one text asked.
    // - goes on playing: still playing, the same sound not stopped, the
    //   take still the one selected.
    // Cheapest wrong change: stopping the sound before asking; the
    // playing and stopped checks refuse it.
    test('Cancel on the playing take keeps it playing', async () => {
        const { state, deleteRecording, selectRecording, playNormal } = await setUp();
        selectRecording(0);
        playNormal();
        const source = state.source;
        assert.equal(state.isPlaying, true, 'Recording 1 is playing');
        const asked = answerQuestion(false);

        await deleteRecording(0);

        assert.equal(asked.length, 1, 'the question is asked once');
        assert.equal(state.isPlaying, true, 'it goes on playing');
        assert.equal(state.source, source, 'the same sound plays');
        assert.equal(source.stopped, false, 'the sound was not stopped');
        assert.equal(state.currentRecordingIndex, 0);
        assert.equal(state.recordings[0].name, 'Recording 1');
    });
});
