import { state } from './state.js';
import { dom } from './dom.js';
import { clamp } from './utils.js';
import { getDurationSeconds } from './selectors.js';

function renderWaveformBase(buffer) {
    const data = buffer.getChannelData(0);
    const step = Math.ceil(data.length / dom.canvas.width);
    const amp = dom.canvas.height / 2;

    dom.canvasCtx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    dom.canvasCtx.fillRect(0, 0, dom.canvas.width, dom.canvas.height);

    dom.canvasCtx.strokeStyle = '#4CAF50';
    dom.canvasCtx.lineWidth = 2;
    dom.canvasCtx.beginPath();

    for (let i = 0; i < dom.canvas.width; i++) {
        const min = Math.min(...data.slice(i * step, (i + 1) * step));
        const max = Math.max(...data.slice(i * step, (i + 1) * step));

        dom.canvasCtx.moveTo(i, (1 + min) * amp);
        dom.canvasCtx.lineTo(i, (1 + max) * amp);
    }

    dom.canvasCtx.stroke();

    try {
        state.waveformBaseImageData = dom.canvasCtx.getImageData(0, 0, dom.canvas.width, dom.canvas.height);
    } catch {
        state.waveformBaseImageData = null;
    }
}

function xToTimeSeconds(clientX) {
    const duration = getDurationSeconds();
    if (!duration) return 0;

    const rect = dom.canvas.getBoundingClientRect();
    const x = clamp(clientX - rect.left, 0, rect.width);
    const ratio = rect.width ? (x / rect.width) : 0;
    return clamp(ratio * duration, 0, duration);
}

function drawPlayhead(positionSeconds) {
    const duration = getDurationSeconds();
    if (!duration) return;

    const ratio = clamp(positionSeconds / duration, 0, 1);
    const x = ratio * dom.canvas.width;

    dom.canvasCtx.save();
    dom.canvasCtx.strokeStyle = '#FFFFFF';
    dom.canvasCtx.lineWidth = 2;
    dom.canvasCtx.beginPath();
    dom.canvasCtx.moveTo(x, 0);
    dom.canvasCtx.lineTo(x, dom.canvas.height);
    dom.canvasCtx.stroke();
    dom.canvasCtx.restore();
}

function redrawWaveform() {
    if (!state.audioBuffer) return;

    if (!state.waveformBaseImageData) {
        renderWaveformBase(state.audioBuffer);
    }

    if (state.waveformBaseImageData) {
        dom.canvasCtx.putImageData(state.waveformBaseImageData, 0, 0);
    } else {
        renderWaveformBase(state.audioBuffer);
    }

    drawPlayhead(state.currentPositionSeconds);
}

export { renderWaveformBase, redrawWaveform, xToTimeSeconds };
