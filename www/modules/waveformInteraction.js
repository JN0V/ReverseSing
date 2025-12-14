import { state } from './state.js';
import { dom } from './dom.js';
import { xToTimeSeconds, redrawWaveform } from './waveformRender.js';
import { stopAudio, startPlayback, seekTo } from './playback.js';

function onWaveformPointerDown(event) {
    if (!state.audioBuffer) {
        dom.statusDiv.textContent = window.t('no_recording');
        return;
    }

    state.pointerState.isDown = true;
    state.pointerState.pointerId = event.pointerId;
    state.pointerState.startX = event.clientX;
    state.pointerState.startY = event.clientY;
    state.pointerState.isDragging = false;
    state.pointerState.wasPlaying = state.isPlaying;
    state.pointerState.modeBeforeDrag = state.playbackMode;

    try {
        dom.canvas.setPointerCapture(event.pointerId);
    } catch {
    }
}

function onWaveformPointerMove(event) {
    if (!state.pointerState.isDown || state.pointerState.pointerId !== event.pointerId) return;
    if (!state.audioBuffer) return;

    const dx = event.clientX - state.pointerState.startX;
    const dy = event.clientY - state.pointerState.startY;
    const distance = Math.hypot(dx, dy);

    if (!state.pointerState.isDragging && distance > 3) {
        state.pointerState.isDragging = true;

        if (state.pointerState.wasPlaying && state.pointerState.modeBeforeDrag) {
            stopAudio();
        }
    }

    if (state.pointerState.isDragging) {
        event.preventDefault();
        state.currentPositionSeconds = xToTimeSeconds(event.clientX);
        redrawWaveform();
    }
}

function onWaveformPointerUp(event) {
    if (!state.pointerState.isDown || state.pointerState.pointerId !== event.pointerId) return;
    if (!state.audioBuffer) return;

    state.pointerState.isDown = false;

    try {
        dom.canvas.releasePointerCapture(event.pointerId);
    } catch {
    }

    const targetSeconds = xToTimeSeconds(event.clientX);
    seekTo(targetSeconds);

    if (state.pointerState.isDragging) {
        if (state.pointerState.wasPlaying && state.pointerState.modeBeforeDrag) {
            startPlayback(state.pointerState.modeBeforeDrag, state.currentPositionSeconds);
        }
    }

    state.pointerState.pointerId = null;
    state.pointerState.isDragging = false;
}

function onWaveformPointerCancel(event) {
    if (!state.pointerState.isDown || state.pointerState.pointerId !== event.pointerId) return;

    try {
        dom.canvas.releasePointerCapture(event.pointerId);
    } catch {
    }

    if (state.pointerState.isDragging) {
        if (state.pointerState.wasPlaying && state.pointerState.modeBeforeDrag) {
            startPlayback(state.pointerState.modeBeforeDrag, state.currentPositionSeconds);
        }
    }

    state.pointerState.isDown = false;
    state.pointerState.pointerId = null;
    state.pointerState.isDragging = false;
}

function attachWaveformInteractionListeners() {
    dom.canvas.addEventListener('pointerdown', onWaveformPointerDown);
    dom.canvas.addEventListener('pointermove', onWaveformPointerMove);
    dom.canvas.addEventListener('pointerup', onWaveformPointerUp);
    dom.canvas.addEventListener('pointercancel', onWaveformPointerCancel);
}

export { attachWaveformInteractionListeners };
