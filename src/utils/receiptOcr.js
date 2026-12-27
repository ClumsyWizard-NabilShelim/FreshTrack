import { createWorker } from 'tesseract.js';
import { parseReceiptText } from './receiptParser';

let workerPromise = null;

async function getWorker(onProgress) {
  if (!workerPromise) {
    workerPromise = createWorker('eng', 1, {
      logger: (m) => {
        if (onProgress && m.status === 'recognizing text') {
          onProgress(Math.round((m.progress || 0) * 100));
        }
      },
    });
  }
  return workerPromise;
}

// Convert receipt photo to high-contrast grayscale canvas for cleaner OCR
export function preprocessReceiptImage(file, maxWidth = 1400) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);

      const ctx = canvas.getContext('2d');
      ctx.filter = 'grayscale(1) contrast(1.45) brightness(1.05)';
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/png'));
    };

    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

export async function scanReceiptImage(file, onProgress) {
  const preparedImage = await preprocessReceiptImage(file);
  const worker = await getWorker(onProgress);
  const { data } = await worker.recognize(preparedImage);

  const rawText = (data?.text || '').trim();
  const confidence = Number(data?.confidence || 0);
  const drafts = parseReceiptText(rawText);

  return {
    rawText,
    confidence,
    drafts,
    needsFallback: drafts.length === 0 || confidence < 50,
  };
}