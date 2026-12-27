// A browser small enough for Node: only what the files in www/ reach for when
// they load and run. No sound, no screen, no change to www/.
//
// Not a test: the test command runs test/**/*.test.js only. Each test file
// runs in its own process, so what one installs here stays in that file.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

function fakeElement(id) {
    const classes = new Set();
    return {
        id,
        textContent: '',
        innerHTML: '',
        disabled: false,
        style: {},
        children: [],
        width: 300,
        height: 100,
        classList: {
            add: name => classes.add(name),
            remove: name => classes.delete(name),
            contains: name => classes.has(name),
        },
        addEventListener() {},
        appendChild(child) { this.children.push(child); },
        getAttribute: () => null,
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 300, height: 100 }),
        // A canvas context that accepts any drawing call and draws nothing.
        getContext: () => new Proxy({}, {
            get: (target, key) => (key in target ? target[key] : () => undefined),
        }),
    };
}

// One second of silence, shaped like the AudioBuffer the app reads.
const silence = () => ({
    duration: 1,
    numberOfChannels: 1,
    length: 8,
    sampleRate: 8000,
    getChannelData: () => new Float32Array(8),
});

// A sound source that plays nothing: it keeps the arguments of each
// start(when, offset), so a test reads where the app asked it to start.
// Its end is fired by the test, calling onended as the browser would.
function fakeBufferSource() {
    return {
        buffer: null,
        onended: null,
        started: [],
        stopped: false,
        start(...args) { this.started.push(args); },
        stop() { this.stopped = true; },
        connect() {},
        disconnect() {},
    };
}

class FakeAudioContext {
    currentTime = 0;
    destination = {};
    // Every source the app created, oldest first.
    sources = [];
    createBufferSource() {
        const source = fakeBufferSource();
        this.sources.push(source);
        return source;
    }
    createGain() {
        return { gain: { value: 1 }, connect() {}, disconnect() {} };
    }
    async decodeAudioData() { return silence(); }
    createBuffer() { return silence(); }
}

// What storage.js needs to turn a Blob into the data URL it keeps.
class FakeFileReader {
    readAsDataURL(blob) {
        blob.arrayBuffer().then(bytes => {
            this.result = `data:${blob.type};base64,${Buffer.from(bytes).toString('base64')}`;
            this.onloadend();
        }, error => this.onerror(error));
    }
}

/**
 * Installs document, window, localStorage and the audio stand-ins, then loads
 * www/i18n.js and www/storage.js as index.html does.
 * @param {{language?: 'en'|'fr', microphone?: 'granted'|'refused'}} options
 */
export function installFakeBrowser({ language = 'en', microphone = 'granted' } = {}) {
    const elements = new Map();
    const stored = new Map();

    globalThis.window = globalThis;
    globalThis.document = {
        readyState: 'complete',
        body: fakeElement('body'),
        getElementById(id) {
            if (!elements.has(id)) elements.set(id, fakeElement(id));
            return elements.get(id);
        },
        createElement: tag => fakeElement(tag),
        querySelectorAll: () => [],
        addEventListener() {},
    };
    // The volume slider, at its full value as index.html sets it.
    globalThis.document.getElementById('volume').value = 100;
    // Animation frames are asked for and never run: no screen to draw on.
    globalThis.requestAnimationFrame = () => 1;
    globalThis.cancelAnimationFrame = () => {};
    // The browser's question box, answered OK as a person who means it would.
    // A test that wants another answer replaces it after this call.
    globalThis.confirm = () => true;
    globalThis.localStorage = {
        getItem: key => (stored.has(key) ? stored.get(key) : null),
        setItem: (key, value) => { stored.set(key, String(value)); },
        removeItem: key => { stored.delete(key); },
    };
    globalThis.AudioContext = FakeAudioContext;
    globalThis.FileReader = FakeFileReader;
    globalThis.MediaRecorder = class {
        start() {}
        stop() {}
    };
    Object.defineProperty(globalThis.navigator, 'mediaDevices', {
        configurable: true,
        value: {
            getUserMedia: async () => {
                if (microphone === 'refused') throw new Error('Permission denied');
                return { getTracks: () => [] };
            },
        },
    });

    const i18n = require('../../www/i18n.js');
    i18n.setLanguage(language);
    globalThis.t = i18n.t;
    require('../../www/storage.js');

    return {
        /** The element the app got for this id, as index.html names it. */
        element: id => globalThis.document.getElementById(id),
        localStorage: globalThis.localStorage,
        t: i18n.t,
        /** A short recording, as the microphone would give it. */
        blob: () => new Blob([new Uint8Array(4)], { type: 'audio/webm' }),
    };
}
