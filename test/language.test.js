// The language buttons: what the list of recordings reads after a choice.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import { installFakeBrowser } from './helpers/fake-browser.js';

describe('language', () => {
    test('in French, the list of recordings is labelled in French', async () => {
        const browser = installFakeBrowser({ language: 'fr' });
        const { state } = await import('../www/modules/state.js');
        const { updateRecordingsList } = await import('../www/modules/recordings.js');
        state.recordings.push({ id: 1, name: 'Recording 1', duration: 65 });

        updateRecordingsList();

        const [item] = browser.element('recordings-list').children;
        assert.match(item.innerHTML, /Durée : 1:05/);
        assert.match(item.innerHTML, /Sélectionner/);
        assert.match(item.innerHTML, /Supprimer/);
        assert.equal(browser.localStorage.getItem('language'), 'fr');
    });
});
