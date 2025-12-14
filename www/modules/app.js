import { dom } from './dom.js';
import { state } from './state.js';
import { startRecording, stopRecording } from './recording.js';
import { playNormal, playReverse, stopAudio } from './playback.js';
import { attachWaveformInteractionListeners } from './waveformInteraction.js';
import { loadSavedRecordings, updateRecordingsList, selectRecording, deleteRecording } from './recordings.js';

function initApp() {
    dom.recordBtn.addEventListener('click', startRecording);
    dom.stopRecordBtn.addEventListener('click', stopRecording);
    dom.playNormalBtn.addEventListener('click', playNormal);
    dom.playReverseBtn.addEventListener('click', playReverse);
    dom.stopPlayBtn.addEventListener('click', stopAudio);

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
