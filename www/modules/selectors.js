import { state } from './state.js';

function getSelectedRecording() {
    if (state.currentRecordingIndex === null) return null;
    if (state.currentRecordingIndex < 0 || state.currentRecordingIndex >= state.recordings.length) return null;
    return state.recordings[state.currentRecordingIndex];
}

function getDurationSeconds() {
    const recording = getSelectedRecording();
    return recording ? recording.duration : 0;
}

export { getSelectedRecording, getDurationSeconds };
