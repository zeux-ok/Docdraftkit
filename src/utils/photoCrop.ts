import type { PhotoFrameShape } from '../types/documents';

/**
 * Crops an uploaded image file locally via HTML5 Canvas into a centered portrait
 * PNG data URL (suitable for crisp embedding inside jsPDF and live preview).
 */
export function processPortraitFile(
  file: File,
  shape: PhotoFrameShape,
  outputSize = 480
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const width = outputSize;
        const height = shape === 'circle' ? outputSize : Math.round(outputSize * 1.18);
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas rendering is unavailable in this browser.'));
          return;
        }

        // Fill clean white background behind transparent images
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // Apply clipping path matching circle or rounded portrait frame
        ctx.save();
        ctx.beginPath();
        if (shape === 'circle') {
          ctx.arc(width / 2, height / 2, Math.min(width, height) / 2, 0, Math.PI * 2);
        } else {
          const r = 36;
          ctx.moveTo(r, 0);
          ctx.lineTo(width - r, 0);
          ctx.quadraticCurveTo(width, 0, width, r);
          ctx.lineTo(width, height - r);
          ctx.quadraticCurveTo(width, height, width - r, height);
          ctx.lineTo(r, height);
          ctx.quadraticCurveTo(0, height, 0, height - r);
          ctx.lineTo(0, r);
          ctx.quadraticCurveTo(0, 0, r, 0);
        }
        ctx.closePath();
        ctx.clip();

        // Object-cover crop centered slightly upward for natural head framing
        const targetRatio = width / height;
        const srcRatio = img.width / img.height;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;

        if (srcRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetRatio;
          sy = Math.max(0, (img.height - sh) * 0.25);
        }

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
        ctx.restore();

        resolve(canvas.toDataURL('image/png', 0.95));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Produces a circular/rounded clipped canvas PNG from an existing data URL so switching
 * frame shape updates both preview and PDF cleanly without losing the photo.
 */
export function recropDataUrl(
  dataUrl: string,
  shape: PhotoFrameShape,
  outputSize = 480
): Promise<string> {
  return new Promise((resolve) => {
    if (!dataUrl) {
      resolve('');
      return;
    }
    const img = new Image();
    img.onerror = () => resolve(dataUrl);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const width = outputSize;
      const height = shape === 'circle' ? outputSize : Math.round(outputSize * 1.18);
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.beginPath();
      if (shape === 'circle') {
        ctx.arc(width / 2, height / 2, Math.min(width, height) / 2, 0, Math.PI * 2);
      } else {
        const r = 36;
        ctx.moveTo(r, 0);
        ctx.lineTo(width - r, 0);
        ctx.quadraticCurveTo(width, 0, width, r);
        ctx.lineTo(width, height - r);
        ctx.quadraticCurveTo(width, height, width - r, height);
        ctx.lineTo(r, height);
        ctx.quadraticCurveTo(0, height, 0, height - r);
        ctx.lineTo(0, r);
        ctx.quadraticCurveTo(0, 0, r, 0);
      }
      ctx.closePath();
      ctx.clip();

      const targetRatio = width / height;
      const srcRatio = img.width / img.height;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;

      if (srcRatio > targetRatio) {
        sw = img.height * targetRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / targetRatio;
        sy = Math.max(0, (img.height - sh) * 0.25);
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, width, height);
      ctx.restore();

      resolve(canvas.toDataURL('image/png', 0.95));
    };
    img.src = dataUrl;
  });
}
