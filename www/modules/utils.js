function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function sanitizeFilename(input) {
    const raw = String(input ?? '');
    const cleaned = raw
        .replace(/[\x00-\x1F\x7F]/g, '')
        .replace(/[\\/\u0000<>:"|?*]/g, '_')
        .replace(/\s+/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_+|_+$/g, '')
        .trim();

    return cleaned.length > 0 ? cleaned : 'Recording';
}

function formatTimestampForFilename(input) {
    const date = input instanceof Date ? input : new Date(input);

    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const hh = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    const sec = String(date.getSeconds()).padStart(2, '0');

    return `${yyyy}-${mm}-${dd}_${hh}-${min}-${sec}`;
}

export { clamp, formatTime, sanitizeFilename, formatTimestampForFilename };
