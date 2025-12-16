import { getSelectedRecording } from './selectors.js';
import { sanitizeFilename, formatTimestampForFilename } from './utils.js';

function isCapacitorFilesystemAvailable() {
    return typeof window !== 'undefined' &&
        typeof window.Capacitor !== 'undefined' &&
        window.Capacitor.Plugins &&
        window.Capacitor.Plugins.Filesystem;
}

function getDirectory() {
    if (isCapacitorFilesystemAvailable()) {
        if (window.Capacitor.Plugins.Filesystem.Directory) {
            return window.Capacitor.Plugins.Filesystem.Directory;
        }
        return {
            Data: 'DATA',
            Documents: 'DOCUMENTS',
            Cache: 'CACHE'
        };
    }
    return null;
}

async function blobToBase64Data(blob) {
    const reader = new FileReader();
    return await new Promise((resolve, reject) => {
        reader.onloadend = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

function base64ToBlob(base64Data, mimeType) {
    const binaryString = atob(base64Data);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType });
}

function dataUrlToBlob(dataUrl) {
    const commaIndex = dataUrl.indexOf(',');
    if (commaIndex === -1) return null;

    const header = dataUrl.slice(0, commaIndex);
    const dataPart = dataUrl.slice(commaIndex + 1);

    const match = /data:([^;]+);base64/i.exec(header);
    const mimeType = match?.[1] || 'application/octet-stream';
    return base64ToBlob(dataPart, mimeType);
}

async function getSelectedRecordingBlob() {
    const recording = getSelectedRecording();
    if (!recording) {
        const err = new Error('No recording selected');
        err.code = 'NO_SELECTION';
        throw err;
    }

    if (recording.blob) return recording.blob;

    if (isCapacitorFilesystemAvailable()) {
        const { Filesystem } = window.Capacitor.Plugins;
        const Directory = getDirectory();
        const result = await Filesystem.readFile({
            path: `ReverseSing/recording_${recording.id}.webm`,
            directory: Directory.Data
        });

        if (result?.data) {
            return base64ToBlob(result.data, 'audio/webm');
        }
    } else {
        const dataUrl = localStorage.getItem(`recording_audio_${recording.id}`);
        if (dataUrl) {
            const blob = dataUrlToBlob(dataUrl);
            if (blob) return blob;
        }
    }

    const err = new Error('Recording blob unavailable');
    err.code = 'BLOB_UNAVAILABLE';
    throw err;
}

function buildExportFilename(recording) {
    const safeName = sanitizeFilename(recording?.name);

    const tsInput = recording?.timestamp instanceof Date
        ? recording.timestamp
        : recording?.timestamp;

    const date = new Date(tsInput);
    const ts = Number.isFinite(date.getTime()) ? date : new Date();
    const formatted = formatTimestampForFilename(ts);

    return `ReverseSing_${safeName}_${formatted}.webm`;
}

async function exportOnWeb(blob, filename) {
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function exportOnAndroid(blob, filename) {
    const { Filesystem } = window.Capacitor.Plugins;
    const Directory = getDirectory();

    const base64Data = await blobToBase64Data(blob);

    try {
        await Filesystem.mkdir({
            path: 'ReverseSing/exports',
            directory: Directory.Documents,
            recursive: true
        });
    } catch {
    }

    await Filesystem.writeFile({
        path: `ReverseSing/exports/${filename}`,
        data: base64Data,
        directory: Directory.Documents
    });
}

async function exportSelectedRecording() {
    const recording = getSelectedRecording();
    if (!recording) {
        const err = new Error('No recording selected');
        err.code = 'NO_SELECTION';
        throw err;
    }

    const blob = await getSelectedRecordingBlob();
    const filename = buildExportFilename(recording);

    if (isCapacitorFilesystemAvailable()) {
        await exportOnAndroid(blob, filename);
        return { destination: 'android', filename };
    }

    await exportOnWeb(blob, filename);
    return { destination: 'web', filename };
}

export { exportSelectedRecording, getSelectedRecordingBlob, buildExportFilename };
