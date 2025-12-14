import { state } from './state.js';
import { dom } from './dom.js';
import { formatTime } from './utils.js';
import { addRecordingFromBlob } from './recordings.js';

function updateTimer() {
    const elapsed = (Date.now() - state.recordingStartTime) / 1000;
    dom.timerDiv.textContent = formatTime(elapsed);
}

async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

        state.mediaRecorder = new MediaRecorder(stream);
        state.audioChunks = [];

        state.mediaRecorder.ondataavailable = (event) => {
            state.audioChunks.push(event.data);
        };

        state.mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(state.audioChunks, { type: 'audio/webm' });
            await addRecordingFromBlob(audioBlob);

            stream.getTracks().forEach(track => track.stop());
        };

        state.mediaRecorder.start();
        state.isRecording = true;
        state.recordingStartTime = Date.now();

        dom.statusDiv.textContent = 'Recording in progress...';
        dom.statusDiv.classList.add('recording');
        dom.recordBtn.disabled = true;
        dom.stopRecordBtn.disabled = false;

        state.timerInterval = setInterval(updateTimer, 100);

    } catch (error) {
        console.error('Microphone access error:', error);
        dom.statusDiv.textContent = 'Error: Unable to access microphone';
    }
}

function stopRecording() {
    if (state.mediaRecorder && state.isRecording) {
        state.mediaRecorder.stop();
        state.isRecording = false;

        clearInterval(state.timerInterval);

        dom.statusDiv.textContent = 'Recording stopped!';
        dom.statusDiv.classList.remove('recording');
        dom.recordBtn.disabled = false;
        dom.stopRecordBtn.disabled = true;
    }
}

export { startRecording, stopRecording };
