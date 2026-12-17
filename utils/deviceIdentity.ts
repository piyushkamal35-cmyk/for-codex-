interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

interface NavigatorWithUAData extends Navigator {
  userAgentData?: {
    platform?: string;
  };
}

function hashString(str: string): string {
  let hash1 = 5381;
  let hash2 = 52711;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash1 = (hash1 * 33) ^ char;
    hash2 = (hash2 * 33) ^ char;
  }
  return (
    (hash1 >>> 0).toString(16).padStart(8, '0') +
    (hash2 >>> 0).toString(16).padStart(8, '0')
  );
}

function formatAsUUID(hex16: string, extraHex = '0000000000000000'): string {
  const combined = (hex16 + extraHex).padEnd(32, '0').slice(0, 32);
  const p1 = combined.slice(0, 8);
  const p2 = combined.slice(8, 12);
  const p3 = '4' + combined.slice(13, 16);
  const p4 = '8' + combined.slice(17, 20);
  const p5 = combined.slice(20, 32);
  return `${p1}-${p2}-${p3}-${p4}-${p5}`;
}

function getCanvasFingerprint(): string {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 60;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'no-canvas';

    ctx.textBaseline = 'top';
    ctx.font = "14px 'Arial', 'Segoe UI', sans-serif";
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#f60';
    ctx.fillRect(125, 1, 62, 20);

    ctx.fillStyle = '#069';
    ctx.fillText('PinyinPal 汉语 ✨ 12345', 2, 15);
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.fillText('PinyinPal 汉语 ✨ 12345', 4, 17);

    return canvas.toDataURL();
  } catch {
    return 'canvas-error';
  }
}

function getWebGLFingerprint(): string {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl') ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
    if (!gl) return 'no-webgl';

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const vendor = String(gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || '');
      const renderer = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
      return `${vendor}~${renderer}`;
    }
    return 'standard-webgl';
  } catch {
    return 'webgl-error';
  }
}

function getAudioFingerprint(): string {
  try {
    const AudioContextClass =
      window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioContextClass) return 'no-audio';
    const ctx = new AudioContextClass();
    const sampleRate = ctx.sampleRate || 44100;
    const channelCount = ctx.destination?.maxChannelCount || 2;
    ctx.close().catch(() => {});
    return `${sampleRate}:${channelCount}`;
  } catch {
    return 'audio-error';
  }
}

function computeDeviceFingerprintUUID(): string {
  try {
    const screenInfo = `${window.screen.width}x${window.screen.height}x${window.screen.colorDepth}@${window.devicePixelRatio || 1}`;
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const tzOffset = new Date().getTimezoneOffset();
    const languages = (navigator.languages || [navigator.language || '']).join(',');
    const platform =
      navigator.platform || (navigator as NavigatorWithUAData).userAgentData?.platform || '';
    const hardwareConcurrency = navigator.hardwareConcurrency || 4;
    const maxTouchPoints = navigator.maxTouchPoints || 0;
    const canvasSig = getCanvasFingerprint();
    const webglSig = getWebGLFingerprint();
    const audioSig = getAudioFingerprint();

    const rawPart1 = [screenInfo, timezone, tzOffset, languages, platform].join('###');
    const rawPart2 = [
      hardwareConcurrency,
      maxTouchPoints,
      canvasSig,
      webglSig,
      audioSig,
    ].join('###');

    const hash1 = hashString(rawPart1);
    const hash2 = hashString(rawPart2);

    return formatAsUUID(hash1, hash2);
  } catch {
    return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c: string): string => {
      const num = Number(c);
      return (num ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (num / 4)))).toString(
        16
      );
    });
  }
}

const DB_NAME = 'pinyinpal_vault';
const STORE_NAME = 'guest_identity';
const DB_VERSION = 1;

function openVaultDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB not supported'));
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function idbGet<T = unknown>(key: string): Promise<T | null> {
  try {
    const db = await openVaultDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T | undefined) ?? null);
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    });
  } catch {
    return null;
  }
}

export async function idbSet(key: string, value: unknown): Promise<void> {
  try {
    const db = await openVaultDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(value, key);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    });
  } catch {
    return;
  }
}

const DEVICE_UUID_KEY = 'pinyinpal_device_uuid';
const LEGACY_DEVICE_ID_KEY = 'pinyinpal_stable_device_id';

const readLocalStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeLocalStorage = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
  }
};

const persistDeviceUuid = async (uuid: string): Promise<void> => {
  writeLocalStorage(DEVICE_UUID_KEY, uuid);
  await idbSet(DEVICE_UUID_KEY, uuid);
};

export async function getOrCreateDeviceId(): Promise<string> {
  let uuid = await idbGet<string>(DEVICE_UUID_KEY);
  if (uuid) {
    writeLocalStorage(DEVICE_UUID_KEY, uuid);
    return uuid;
  }

  uuid = readLocalStorage(DEVICE_UUID_KEY);
  if (uuid) {
    idbSet(DEVICE_UUID_KEY, uuid).catch(() => {});
    return uuid;
  }

  const legacyId =
    readLocalStorage(LEGACY_DEVICE_ID_KEY) || (await idbGet<string>(LEGACY_DEVICE_ID_KEY));
  if (legacyId) {
    uuid = formatAsUUID(hashString(legacyId));
    await persistDeviceUuid(uuid);
    return uuid;
  }

  uuid = computeDeviceFingerprintUUID();
  await persistDeviceUuid(uuid);
  return uuid;
}
