// Recordings kept between two openings of the app, with the real storage.js
// over a fake localStorage.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import { installFakeBrowser } from './helpers/fake-browser.js';

describe('recordings', () => {
    test('a recording is named, listed, saved, and removed again', async () => {
        const browser = installFakeBrowser();
        const { state } = await import('../www/modules/state.js');
        const { addRecordingFromBlob, deleteRecording } = await import('../www/modules/recordings.js');

        await addRecordingFromBlob(browser.blob());

        assert.equal(state.recordings[0].name, 'Recording 1');
        assert.equal(browser.element('recording-count').textContent, 1);
        assert.match(browser.localStorage.getItem('recording_audio_1'), /^data:audio\/webm;base64,/);
        assert.equal(JSON.parse(browser.localStorage.getItem('reversesing_recordings'))[0].name, 'Recording 1');

        await deleteRecording(0);

        assert.equal(state.recordings.length, 0);
        assert.equal(browser.localStorage.getItem('recording_audio_1'), null);
        assert.equal(browser.localStorage.getItem('reversesing_recordings'), '[]');
    });
});
