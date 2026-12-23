// The status line while recording, with French chosen: what it reads
// after record, after stop, and when the microphone is refused.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import { installFakeBrowser } from './helpers/fake-browser.js';

// The app loaded as a user finds it: the page opens in English, its
// modules load, then the user picks French with the FR button, which
// runs setLanguage('fr') on the same i18n module (require keeps it).
// The status line is the element dom.js took from the page when it
// loaded, the one the app writes to whatever browser comes after.
async function appSwitchedToFrench(options = {}) {
    installFakeBrowser({ language: 'en' });
    const { dom } = await import('../www/modules/dom.js');
    const recording = await import('../www/modules/recording.js');
    const { state } = await import('../www/modules/state.js');
    installFakeBrowser({ language: 'fr', ...options });
    return { status: dom.statusDiv, state, ...recording };
}

describe('recording status in French', () => {
    // Recording in French
    // Given the language set to FR,
    // When I tap record,
    // Then the status reads "🔴 Enregistrement en cours...".
    // Clauses:
    // - Given FR: the app loads in English, then French is chosen, as
    //   the FR button does; texts read once at load fail it.
    // - Given a microphone that answers: the fake's default, granted.
    // - Then the exact French text: assert.equal on the status line;
    //   the English text or the old fixed text fails it.
    // Cheapest wrong change: hard-coding the French text would pass here
    // and fail the English test beside it.
    test('Recording in French', async () => {
        const { status, startRecording, stopRecording } = await appSwitchedToFrench();

        await startRecording();
        try {
            assert.equal(status.textContent, '🔴 Enregistrement en cours...');
        } finally {
            stopRecording();
        }
    });

    // Stopped in French
    // Given a recording going on in FR,
    // When I tap stop,
    // Then the status reads "✅ Enregistrement terminé !".
    // Clauses:
    // - Given FR: chosen after the app loaded in English.
    // - Given a recording going on: startRecording with the microphone
    //   granted, the app's state checked to be recording.
    // - Then the exact French text after stop: assert.equal.
    // Cheapest wrong change: leaving the old "Recording stopped!" fails it.
    test('Stopped in French', async () => {
        const { status, state, startRecording, stopRecording } = await appSwitchedToFrench();
        await startRecording();
        assert.equal(state.isRecording, true);

        stopRecording();

        assert.equal(status.textContent, '✅ Enregistrement terminé !');
    });

    // Microphone refused in French
    // Given FR and the microphone refused,
    // When I tap record,
    // Then the status reads "❌ Erreur : Impossible d'accéder au microphone".
    // Clauses:
    // - Given FR: chosen after the app loaded in English.
    // - Given the microphone refused: microphone 'refused', getUserMedia throws.
    // - Then the exact French error text: assert.equal.
    // Cheapest wrong change: translating only the success texts leaves
    // the English error and fails it.
    test('Microphone refused in French', async () => {
        const { status, startRecording } = await appSwitchedToFrench({ microphone: 'refused' });

        await startRecording();

        assert.equal(status.textContent, "❌ Erreur : Impossible d'accéder au microphone");
    });
});
