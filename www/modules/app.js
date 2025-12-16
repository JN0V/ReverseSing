import { dom } from './dom.js';
import { state } from './state.js';
import { startRecording, stopRecording } from './recording.js';
import { playNormal, playReverse, stopAudio } from './playback.js';
import { attachWaveformInteractionListeners } from './waveformInteraction.js';
import { loadSavedRecordings, updateRecordingsList, selectRecording, deleteRecording } from './recordings.js';
import { exportSelectedRecording } from './export.js';

function setStatusMessage(message, isError = false) {
    if (!dom.statusDiv) return;

    dom.statusDiv.textContent = message;
    if (isError) {
        dom.statusDiv.classList.add('recording');
    } else {
        dom.statusDiv.classList.remove('recording');
    }
}

async function onExportClick() {
    try {
        const result = await exportSelectedRecording();
        setStatusMessage(`${window.t('export_success')}: ${result.filename}`);
    } catch (err) {
        if (err && err.code === 'NO_SELECTION') {
            setStatusMessage(window.t('export_no_selection'), true);
            return;
        }

        const message = String(err?.message ?? '').toLowerCase();
        if (message.includes('cancel') || message.includes('canceled') || message.includes('denied')) {
            setStatusMessage(window.t('export_cancelled'), true);
            return;
        }

        setStatusMessage(window.t('export_error'), true);
        console.error('[Export] Failed:', err);
    }
}

function initApp() {
    dom.recordBtn.addEventListener('click', startRecording);
    dom.stopRecordBtn.addEventListener('click', stopRecording);
    dom.playNormalBtn.addEventListener('click', playNormal);
    dom.playReverseBtn.addEventListener('click', playReverse);
    dom.stopPlayBtn.addEventListener('click', stopAudio);

    if (dom.exportBtn) {
        dom.exportBtn.addEventListener('click', onExportClick);
    }

    attachWaveformInteractionListeners();

    dom.volumeSlider.addEventListener('input', (e) => {
        dom.volumeValue.textContent = e.target.value + '%';

        if (state.gainNode) {
            state.gainNode.gain.value = e.target.value / 100;
        }
    });

    window.selectRecording = selectRecording;
    window.deleteRecording = deleteRecording;
    window.updateRecordingsList = updateRecordingsList;

    const onReady = async () => {
        window.initI18n();

        await window.storage.init();
        await loadSavedRecordings();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', onReady);
    } else {
        onReady();
    }

    console.log('🎙️ ReverseSing loaded!');
    console.log('Click the red button to start recording.');
    console.log('Recordings are automatically saved!');
}

export { initApp };
