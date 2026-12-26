// Play Normal plays a take again after it was heard to its end, and after
// the playhead was dragged to the right edge; a tap on the waveform and
// Play Backwards keep doing what they do today.
//
// Each test reads where the app asks the sound to start: the second
// argument of source.start(when, offset), on the source it created.
import { describe, test, before } from 'node:test';
import assert from 'node:assert/strict';

import { installFakeBrowser } from './helpers/fake-browser.js';

const TAKE_SECONDS = 3;

// A 3 s take, shaped like the AudioBuffer the app reads.
const take = () => ({
    duration: TAKE_SECONDS,
    numberOfChannels: 1,
    length: 24,
    sampleRate: 8,
    getChannelData: () => new Float32Array(24),
});

let browser;
let state;
let addRecordingFromBlob;
let playNormal;
let playReverse;
const canvasListeners = {};

before(async () => {
    browser = installFakeBrowser();
    const Base = globalThis.AudioContext;
    globalThis.AudioContext = class extends Base {
        async decodeAudioData() { return take(); }
        createBuffer() { return take(); }
    };
    ({ state } = await import('../www/modules/state.js'));
    ({ addRecordingFromBlob } = await import('../www/modules/recordings.js'));
    ({ playNormal, playReverse } = await import('../www/modules/playback.js'));
    const { attachWaveformInteractionListeners } = await import('../www/modules/waveformInteraction.js');
    // Keep the waveform's handlers, to give them a person's taps and drags.
    browser.element('waveform').addEventListener = (type, listener) => {
        canvasListeners[type] = listener;
    };
    attachWaveformInteractionListeners();
});

// A new 3 s take, recorded and selected: the playhead at its start.
async function recordTake() {
    await addRecordingFromBlob(browser.blob());
    return state.recordings[state.currentRecordingIndex];
}

const sources = () => state.audioContext.sources;
const lastSource = () => sources().at(-1);

// The sound just started runs to its end, as the browser tells it.
function playToItsEnd() {
    const source = lastSource();
    state.audioContext.currentTime += TAKE_SECONDS;
    source.onended();
}

// A pointer on the waveform (300 px wide, from x = 0): down at one x,
// optionally moved to another, up where it ends.
function pointer(fromX, toX = fromX) {
    const at = x => ({ pointerId: 1, clientX: x, clientY: 50, preventDefault() {} });
    canvasListeners.pointerdown(at(fromX));
    if (toX !== fromX) canvasListeners.pointermove(at(toX));
    canvasListeners.pointerup(at(toX));
}

// The source a tap started, checked to be a new one.
function sourceStartedBy(tap) {
    const before = sources().length;
    tap();
    assert.equal(sources().length, before + 1, 'the tap starts a sound');
    const source = lastSource();
    assert.equal(source.started.length, 1, 'the sound is started once');
    return { source, args: source.started[0] };
}

describe('playback replay', () => {
    // Twice in a row
    // Given a 3 s take played to its end with Play Normal,
    // When I tap Play Normal again,
    // Then the take plays again from its start for 3 s.
    // Clauses:
    // - played to its end with Play Normal: first tap starts the forward
    //   take at 0, then its end fires after 3 s (setup, checked).
    // - the second tap plays: a new source is started (sourceStartedBy).
    // - from its start: its offset is 0.
    // - the take, forwards: its buffer is the take's own buffer.
    // - for 3 s: no length is given to start, and the buffer lasts 3 s.
    // Cheapest wrong change: starting at a tiny offset near the end, or
    // the reversed buffer; the offset and buffer checks refuse both.
    test('a second tap on Play Normal plays the take again from its start', async () => {
        const recording = await recordTake();
        const first = sourceStartedBy(() => playNormal());
        assert.equal(first.args[1], 0);
        playToItsEnd();

        const { source, args } = sourceStartedBy(() => playNormal());

        assert.equal(args[1], 0, 'the second tap starts from the take\'s start');
        assert.equal(source.buffer, recording.buffer, 'the take plays forwards');
        assert.equal(args[2], undefined, 'the take plays to its end, no length given');
        assert.equal(source.buffer.duration, TAKE_SECONDS);
    });

    // Right edge
    // Given the playhead dragged to the right edge of the waveform,
    // When I tap Play Normal,
    // Then the take plays from its start.
    // Clauses:
    // - dragged to the right edge: a drag from x 150 to x 300, the edge of
    //   the 300 px waveform; the playhead then is at the take's end (checked).
    // - the take plays: a new source is started.
    // - from its start: its offset is 0, on the forward buffer.
    // Cheapest wrong change: resetting only after a playback ended; the
    // drag leaves no ended playback, so the offset check refuses it.
    test('Play Normal after a drag to the right edge plays from the start', async () => {
        const recording = await recordTake();
        pointer(150, 300);
        assert.equal(state.currentPositionSeconds, TAKE_SECONDS, 'the playhead is at the right edge');

        const { source, args } = sourceStartedBy(() => playNormal());

        assert.equal(args[1], 0, 'the take plays from its start');
        assert.equal(source.buffer, recording.buffer, 'the take plays forwards');
    });

    // From the middle (kept as today)
    // Given the playhead put at 1 s by a tap on the waveform,
    // When I tap Play Normal,
    // Then it plays from 1 s to the end, as today.
    // Clauses:
    // - put at 1 s by a tap: a tap at x 100 of the 300 px waveform (checked).
    // - plays from 1 s: the offset is 1, forwards.
    // - to the end: no length is given to start.
    // Cheapest wrong change: always starting from 0; the offset check
    // refuses it.
    test('Play Normal after a tap at 1 s plays from 1 s to the end', async () => {
        const recording = await recordTake();
        pointer(100);
        assert.equal(state.currentPositionSeconds, 1, 'the playhead is at 1 s');

        const { source, args } = sourceStartedBy(() => playNormal());

        assert.equal(args[1], 1, 'the take plays from 1 s');
        assert.equal(source.buffer, recording.buffer, 'the take plays forwards');
        assert.equal(args[2], undefined, 'the take plays to its end, no length given');
    });

    // Backwards unchanged (kept as today)
    // Given a take played to its end with Play Backwards,
    // When I tap Play Backwards again,
    // Then it plays backwards again from the end, as today.
    // Clauses:
    // - played to its end with Play Backwards: first tap starts the
    //   reversed take from the end, then its end fires (setup, checked).
    // - plays backwards: the new source plays the reversed buffer.
    // - from the end: offset 0 in the reversed buffer, the take's end.
    // Cheapest wrong change: the playNormal reset applied to Play
    // Backwards too, starting at the reversed buffer's end; the offset
    // check refuses it.
    test('a second tap on Play Backwards plays backwards again from the end', async () => {
        await recordTake();
        const first = sourceStartedBy(() => playReverse());
        assert.equal(first.source.buffer, state.reversedAudioBuffer);
        assert.equal(first.args[1], 0);
        playToItsEnd();

        const { source, args } = sourceStartedBy(() => playReverse());

        assert.equal(source.buffer, state.reversedAudioBuffer, 'the take plays backwards');
        assert.notEqual(source.buffer, state.recordings[state.currentRecordingIndex].buffer);
        assert.equal(args[1], 0, 'it plays from the take\'s end');
    });
});
