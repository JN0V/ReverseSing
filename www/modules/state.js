export const state = {
    mediaRecorder: null,
    audioChunks: [],
    audioContext: null,
    audioBuffer: null,
    reversedAudioBuffer: null,
    source: null,
    gainNode: null,
    isRecording: false,
    isPlaying: false,
    playbackMode: null,
    currentPositionSeconds: 0,
    playbackStartTime: 0,
    playbackStartPositionSeconds: 0,
    animationFrameId: null,
    waveformBaseImageData: null,
    manualStopSource: null,

    pointerState: {
        isDown: false,
        pointerId: null,
        startX: 0,
        startY: 0,
        isDragging: false,
        wasPlaying: false,
        modeBeforeDrag: null
    },

    recordingStartTime: null,
    timerInterval: null,
    recordings: [],
    currentRecordingIndex: null,
    recordingCounter: 0
};
