// The status line while recording, with English chosen: what it reads
// after record, after stop, and when the microphone is refused.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import { installFakeBrowser } from './helpers/fake-browser.js';

// The app's status line, as dom.js took it from the page. dom.js keeps
// the elements of the first fake browser of this file.
async function statusLine() {
    const { dom } = await import('../www/modules/dom.js');
    return dom.statusDiv;
}

describe('recording status in English', () => {
    // English
    // Given EN,
    // When I tap record,
    // Then the status reads "🔴 Recording...";
    // after stopping, "✅ Recording finished!";
    // with the microphone refused, "❌ Error: Cannot access microphone".
    // Clauses:
    // - Given EN: installFakeBrowser({ language: 'en' }).
    // - Then after record, the exact text: assert.equal.
    // - Then after stop, the exact text: assert.equal.
    // - Given the microphone refused: a fake browser with microphone
    //   'refused', still EN.
    // - Then on record, the exact error text: assert.equal.
    // Cheapest wrong change: hard-coding the French texts fails every
    // line here; keeping the old fixed English texts fails them too.
    test('English', async () => {
        installFakeBrowser({ language: 'en' });
        const status = await statusLine();
        const { startRecording, stopRecording } = await import('../www/modules/recording.js');

        await startRecording();
        try {
            assert.equal(status.textContent, '🔴 Recording...');
        } finally {
            stopRecording();
        }
        assert.equal(status.textContent, '✅ Recording finished!');

        installFakeBrowser({ language: 'en', microphone: 'refused' });
        await startRecording();

        assert.equal(status.textContent, '❌ Error: Cannot access microphone');
    });
});
