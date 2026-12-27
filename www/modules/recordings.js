import { state } from './state.js';
import { dom } from './dom.js';
import { formatTime } from './utils.js';
import { initAudioContext } from './audioContext.js';
import { stopAudio } from './playback.js';
import { renderWaveformBase, redrawWaveform } from './waveformRender.js';

function updateRecordingsList() {
    dom.recordingsList.innerHTML = '';
    dom.recordingCount.textContent = state.recordings.length;

    if (state.recordings.length > 0) {
        dom.recordingsSection.style.display = 'block';
    }

    state.recordings.forEach((recording, index) => {
        const item = document.createElement('div');
        item.className = 'recording-item';
        if (index === state.currentRecordingIndex) {
            item.classList.add('active');
        }

        item.innerHTML = `
            <div class="recording-info">
                <div class="recording-name"> ${recording.name}</div>
                <div class="recording-duration">${window.t('duration_label')} ${formatTime(recording.duration)}</div>
            </div>
            <div class="recording-actions">
                <button class="btn btn-small btn-play" onclick="selectRecording(${index})">
                    ▶️ ${window.t('btn_select')}
                </button>
                <button class="btn btn-small btn-delete" onclick="deleteRecording(${index})">
                    🗑️ ${window.t('btn_delete')}
                </button>
            </div>
        `;

        dom.recordingsList.appendChild(item);
    });
}

function selectRecording(index) {
    if (index < 0 || index >= state.recordings.length) return;

    stopAudio();

    state.currentRecordingIndex = index;
    const recording = state.recordings[index];
    state.audioBuffer = recording.buffer;
    state.reversedAudioBuffer = null;
    state.currentPositionSeconds = 0;
    state.playbackMode = null;

    dom.currentRecordingName.textContent = `${window.t('current_recording')} ${recording.name}`;
    dom.playerSection.style.display = 'block';

    try {
        initAudioContext();
        state.reversedAudioBuffer = state.audioContext.createBuffer(
            state.audioBuffer.numberOfChannels,
            state.audioBuffer.length,
            state.audioBuffer.sampleRate
        );

        for (let channel = 0; channel < state.audioBuffer.numberOfChannels; channel++) {
            const inputData = state.audioBuffer.getChannelData(channel);
            const outputData = state.reversedAudioBuffer.getChannelData(channel);
            for (let i = 0; i < state.audioBuffer.length; i++) {
                outputData[i] = inputData[state.audioBuffer.length - 1 - i];
            }
        }
    } catch {
        state.reversedAudioBuffer = null;
    }

    state.waveformBaseImageData = null;
    renderWaveformBase(state.audioBuffer);
    redrawWaveform();

    updateRecordingsList();
}

function deleteRecordingInMemory(index) {
    if (index < 0 || index >= state.recordings.length) return;

    if (index === state.currentRecordingIndex) {
        stopAudio();
        state.currentRecordingIndex = null;
        state.audioBuffer = null;
        dom.playerSection.style.display = 'none';
    } else if (state.currentRecordingIndex !== null && index < state.currentRecordingIndex) {
        state.currentRecordingIndex--;
    }

    state.recordings.splice(index, 1);
    updateRecordingsList();

    if (state.recordings.length === 0) {
        dom.recordingsSection.style.display = 'none';
        dom.playerSection.style.display = 'none';
    }
}

// The list to save: every recording already saved, whether this opening
// loaded it or not (still loading, or unreadable), with the loaded ones as
// they are in memory, then the ones not saved yet. `removedId` is left out.
function metadataToSave(removedId = null) {
    const inMemory = new Map(state.recordings.map(r => [r.id, r]));
    const list = [];
    const listed = new Set();
    for (const meta of window.storage.loadMetadata()) {
        if (meta.id === removedId || listed.has(meta.id)) continue;
        list.push(inMemory.get(meta.id) || meta);
        listed.add(meta.id);
    }
    for (const recording of state.recordings) {
        if (recording.id === removedId || listed.has(recording.id)) continue;
        list.push(recording);
        listed.add(recording.id);
    }
    return list;
}

// The highest id in use, counting the saved recordings not loaded.
function highestIdInUse() {
    let highest = state.recordingCounter;
    for (const meta of window.storage.loadMetadata()) {
        if (meta.id > highest) highest = meta.id;
    }
    for (const recording of state.recordings) {
        if (recording.id > highest) highest = recording.id;
    }
    return highest;
}

async function saveRecording(recording, audioBlob) {
    try {
        await window.storage.saveAudio(recording.id, audioBlob);
        await window.storage.saveMetadata(metadataToSave());
        console.log(`Recording ${recording.id} saved successfully`);
    } catch (error) {
        console.error('Error saving recording:', error);
    }
}

async function deleteRecording(index) {
    if (index < 0 || index >= state.recordings.length) return;

    const recording = state.recordings[index];

    // Ask first: nothing is touched before the answer.
    if (!window.confirm(`${window.t('confirm_delete')}\n${recording.name}`)) return;

    await window.storage.deleteAudio(recording.id);
    deleteRecordingInMemory(index);
    await window.storage.saveMetadata(metadataToSave(recording.id));
}

async function addRecordingFromBlob(audioBlob) {
    initAudioContext();

    const arrayBuffer = await audioBlob.arrayBuffer();
    const buffer = await state.audioContext.decodeAudioData(arrayBuffer);

    const duration = buffer.duration;

    state.recordingCounter = highestIdInUse() + 1;
    const recording = {
        id: state.recordingCounter,
        name: `Recording ${state.recordingCounter}`,
        buffer: buffer,
        blob: audioBlob,
        duration: duration,
        timestamp: new Date()
    };

    state.recordings.push(recording);

    await saveRecording(recording, audioBlob);

    updateRecordingsList();

    selectRecording(state.recordings.length - 1);
}

async function loadSavedRecordings() {
    try {
        console.log('[App] Loading saved recordings...');
        const metadata = window.storage.loadMetadata();

        if (metadata.length === 0) {
            console.log('[App] No saved recordings found');
            return;
        }

        console.log(`[App] Loading ${metadata.length} saved recordings...`);

        for (const meta of metadata) {
            try {
                console.log('[App] Processing recording', meta.id, meta.name);
                const audioBlob = await window.storage.loadAudio(meta.id);
                if (!audioBlob) {
                    console.warn('[App] Skipping recording', meta.id, '- no audio data');
                    continue;
                }

                initAudioContext();
                const arrayBuffer = await audioBlob.arrayBuffer();
                const buffer = await state.audioContext.decodeAudioData(arrayBuffer);

                const recording = {
                    id: meta.id,
                    name: meta.name,
                    buffer: buffer,
                    blob: audioBlob,
                    duration: meta.duration,
                    timestamp: new Date(meta.timestamp)
                };

                state.recordings.push(recording);

                // The counter holds the highest id in use: addRecordingFromBlob
                // increments it before naming the next recording.
                if (meta.id > state.recordingCounter) {
                    state.recordingCounter = meta.id;
                }
            } catch (error) {
                console.error(`Error loading recording ${meta.id}:`, error);
            }
        }

        if (state.recordings.length > 0) {
            updateRecordingsList();
            console.log(`${state.recordings.length} recordings loaded successfully`);
        }
    } catch (error) {
        console.error('Error loading saved recordings:', error);
    }
}

export {
    updateRecordingsList,
    selectRecording,
    deleteRecording,
    loadSavedRecordings,
    addRecordingFromBlob
};
