// The name of the file a person gets when they export a recording.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';

import { buildExportFilename } from '../www/modules/export.js';
import { sanitizeFilename, formatTime } from '../www/modules/utils.js';

describe('export file name', () => {
    test('a recording is exported under its name and the time it was made', () => {
        const recording = { name: 'Recording 3', timestamp: new Date(2025, 11, 16, 9, 5, 7) };

        assert.equal(buildExportFilename(recording), 'ReverseSing_Recording_3_2025-12-16_09-05-07.webm');
    });

    test('characters a file system refuses are replaced', () => {
        assert.equal(sanitizeFilename('my: song / take "2"?'), 'my_song_take_2');
    });

    test('a name with nothing usable becomes Recording', () => {
        assert.equal(sanitizeFilename('  ///  '), 'Recording');
    });
});

describe('duration shown in the list', () => {
    test('seconds are shown as minutes and two-digit seconds', () => {
        assert.equal(formatTime(0), '0:00');
        assert.equal(formatTime(65.9), '1:05');
    });
});
