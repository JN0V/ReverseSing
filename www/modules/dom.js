const recordBtn = document.getElementById('record-btn');
const stopRecordBtn = document.getElementById('stop-record-btn');
const playNormalBtn = document.getElementById('play-normal-btn');
const playReverseBtn = document.getElementById('play-reverse-btn');
const stopPlayBtn = document.getElementById('stop-play-btn');
const statusDiv = document.getElementById('status');
const timerDiv = document.getElementById('timer');
const playerSection = document.getElementById('player-section');
const volumeSlider = document.getElementById('volume');
const volumeValue = document.getElementById('volume-value');
const canvas = document.getElementById('waveform');
const canvasCtx = canvas.getContext('2d');
const recordingsSection = document.getElementById('recordings-section');
const recordingsList = document.getElementById('recordings-list');
const recordingCount = document.getElementById('recording-count');
const currentRecordingName = document.getElementById('current-recording-name');
const exportBtn = document.getElementById('export-btn');

canvas.style.touchAction = 'none';

export const dom = {
    recordBtn,
    stopRecordBtn,
    playNormalBtn,
    playReverseBtn,
    stopPlayBtn,
    statusDiv,
    timerDiv,
    playerSection,
    volumeSlider,
    volumeValue,
    canvas,
    canvasCtx,
    recordingsSection,
    recordingsList,
    recordingCount,
    currentRecordingName,
    exportBtn
};
