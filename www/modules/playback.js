import { state } from './state.js';
import { dom } from './dom.js';
import { clamp } from './utils.js';
import { initAudioContext } from './audioContext.js';
import { getSelectedRecording, getDurationSeconds } from './selectors.js';
import { redrawWaveform } from './waveformRender.js';

function updateCurrentPositionFromPlayback() {
    if (!state.isPlaying || !state.playbackMode) return;

    const recording = getSelectedRecording();
    if (!recording) return;

    const elapsed = state.audioContext.currentTime - state.playbackStartTime;
    if (state.playbackMode === 'normal') {
        state.currentPositionSeconds = clamp(state.playbackStartPositionSeconds + elapsed, 0, recording.duration);
    } else if (state.playbackMode === 'reverse') {
        state.currentPositionSeconds = clamp(state.playbackStartPositionSeconds - elapsed, 0, recording.duration);
    }
}

function stopPlayheadAnimation() {
    if (state.animationFrameId) {
        cancelAnimationFrame(state.animationFrameId);
        state.animationFrameId = null;
    }
}

function startPlayheadAnimation() {
    stopPlayheadAnimation();

    const tick = () => {
        if (!state.isPlaying) {
            stopPlayheadAnimation();
            return;
        }

        updateCurrentPositionFromPlayback();
        redrawWaveform();
        state.animationFrameId = requestAnimationFrame(tick);
    };

    state.animationFrameId = requestAnimationFrame(tick);
}

function startPlayback(mode, startPositionSeconds) {
    const recording = getSelectedRecording();
    if (!recording) return;

    stopAudio();
    initAudioContext();

    state.playbackMode = mode;
    state.playbackStartTime = state.audioContext.currentTime;
    state.playbackStartPositionSeconds = clamp(startPositionSeconds, 0, recording.duration);
    state.currentPositionSeconds = state.playbackStartPositionSeconds;

    state.source = state.audioContext.createBufferSource();
    const thisSource = state.source;

    if (mode === 'reverse' && state.reversedAudioBuffer) {
        state.source.buffer = state.reversedAudioBuffer;
    } else {
        state.source.buffer = state.audioBuffer;
        state.playbackMode = 'normal';
    }

    state.gainNode = state.audioContext.createGain();
    state.gainNode.gain.value = dom.volumeSlider.value / 100;

    state.source.connect(state.gainNode);
    state.gainNode.connect(state.audioContext.destination);

    state.source.onended = () => {
        const isManualStop = state.manualStopSource === thisSource;
        if (isManualStop) {
            state.manualStopSource = null;
        }

        if (thisSource !== state.source) {
            return;
        }

        state.isPlaying = false;
        stopPlayheadAnimation();

        if (isManualStop) {
            redrawWaveform();
            dom.playNormalBtn.disabled = false;
            dom.playReverseBtn.disabled = false;
            return;
        }

        if (state.playbackMode === 'normal') {
            state.currentPositionSeconds = getDurationSeconds();
        } else if (state.playbackMode === 'reverse') {
            state.currentPositionSeconds = 0;
        }

        redrawWaveform();
        dom.playNormalBtn.disabled = false;
        dom.playReverseBtn.disabled = false;
    };

    let offset = state.playbackStartPositionSeconds;
    if (state.playbackMode === 'reverse') {
        offset = clamp(recording.duration - state.playbackStartPositionSeconds, 0, recording.duration);
    }

    state.source.start(0, offset);
    state.isPlaying = true;
    dom.playNormalBtn.disabled = true;
    dom.playReverseBtn.disabled = true;

    startPlayheadAnimation();
}

// Play audio normally
function playNormal() {
    if (!state.audioBuffer) return;

    // A playhead at (or past) the end has nothing left to play forwards:
    // start again from the take's start, as Play Backwards does from the end.
    const durationSeconds = getDurationSeconds();
    const startSeconds = state.currentPositionSeconds >= durationSeconds ? 0 : state.currentPositionSeconds;
    startPlayback('normal', startSeconds);
}

// Play audio in reverse
function playReverse() {
    if (!state.audioBuffer) return;

    startPlayback('reverse', state.currentPositionSeconds || getDurationSeconds());
}

// Stop playback
function stopAudio() {
    if (state.source && state.isPlaying) {
        updateCurrentPositionFromPlayback();
        state.manualStopSource = state.source;
        state.source.stop();
        state.source.disconnect();
        if (state.gainNode) {
            state.gainNode.disconnect();
            state.gainNode = null;
        }
        state.isPlaying = false;
        stopPlayheadAnimation();
        dom.playNormalBtn.disabled = false;
        dom.playReverseBtn.disabled = false;

        redrawWaveform();
    }
}

function seekTo(positionSeconds) {
    const recording = getSelectedRecording();
    if (!recording) {
        dom.statusDiv.textContent = window.t('no_recording');
        return;
    }

    const nextPositionSeconds = clamp(positionSeconds, 0, recording.duration);
    const wasPlaying = state.isPlaying;
    const mode = state.playbackMode;

    if (wasPlaying && mode) {
        stopAudio();
        startPlayback(mode, nextPositionSeconds);
        return;
    }

    state.currentPositionSeconds = nextPositionSeconds;
    redrawWaveform();
}

export { startPlayback, playNormal, playReverse, stopAudio, seekTo, updateCurrentPositionFromPlayback };
