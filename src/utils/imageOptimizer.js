/**
 * Client-Side Image Optimizer for Ashara Interiors CMS
 * Automatically downscales and compresses high-resolution photographs
 * to ensure lightning-fast uploads without visual degradation.
 */

const HEIC_MIME_TYPES = new Set([
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence'
]);

const HEIC_EXT_REGEX = /\.(heic|heif)$/i;

export function isHeicFile(file) {
  if (!file) return false;
  const type = (file.type || '').toLowerCase();
  return HEIC_MIME_TYPES.has(type) || HEIC_EXT_REGEX.test(file.name || '');
}

/**
 * Dynamically loads heic-to and converts a HEIC/HEIF file to a browser-safe JPEG File.
 * Loaded on demand so the decoder never impacts the public site or initial admin bundle.
 */
export async function convertHeicToJpeg(file, quality = 0.85) {
  const { isHeic, heicTo } = await import('heic-to/csp');
  const actualHeic = await isHeic(file);
  if (!actualHeic) return file;

  const blob = await heicTo({
    blob: file,
    type: 'image/jpeg',
    quality
  });

  const cleanBase = (file.name || 'image').replace(/\.[^/.]+$/, '');
  return new File([blob], `${cleanBase}.jpg`, {
    type: 'image/jpeg',
    lastModified: Date.now()
  });
}

export async function compressImage(file, options = {}) {
  const {
    maxWidth = 1600,
    maxHeight = 1280,
    quality = 0.72,
    maxSizeBytes = 200 * 1024 // 200KB target — web delivery weight
  } = options;

  if (!file) {
    return { file, dataUrl: null, wasCompressed: false };
  }

  // Convert HEIC/HEIF to JPEG before canvas decoding so non-Safari browsers can process it
  if (isHeicFile(file)) {
    try {
      file = await convertHeicToJpeg(file, Math.max(quality, 0.82));
    } catch (err) {
      console.warn('[ImageOptimizer] HEIC conversion failed, falling back to original file:', err);
      const dataUrl = await readFileAsDataURL(file);
      return { file, dataUrl, wasCompressed: false };
    }
  }

  if (!file.type || !file.type.startsWith('image/')) {
    return { file, dataUrl: null, wasCompressed: false };
  }

  // Preserve SVG or animated GIF
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
    const dataUrl = await readFileAsDataURL(file);
    return { file, dataUrl, wasCompressed: false };
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = async () => {
      URL.revokeObjectURL(objectUrl);
      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        // Calculate aspect-ratio preserved dimensions
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        // Determine best quality based on original size
        let targetQuality = quality;
        if (file.size > 5 * 1024 * 1024) {
          targetQuality = 0.65; // Aggressive compression for 5MB+ DSLR/phone photos
        }

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        const encode = (w, h, q) => new Promise((resolve) => {
          canvas.width = w;
          canvas.height = h;
          ctx.drawImage(img, 0, 0, w, h);
          canvas.toBlob(resolve, 'image/jpeg', q);
        });

        let finalWidth = width;
        let finalHeight = height;
        let blob = await encode(finalWidth, finalHeight, targetQuality);

        // Enforce the maxSizeBytes target: step quality down first, then scale dimensions down
        let effectiveQuality = targetQuality;
        while (blob && blob.size > maxSizeBytes && effectiveQuality > 0.5) {
          effectiveQuality = Math.max(0.5, effectiveQuality - 0.08);
          blob = await encode(finalWidth, finalHeight, effectiveQuality);
        }
        while (blob && blob.size > maxSizeBytes && finalWidth > 640) {
          finalWidth = Math.round(finalWidth * 0.85);
          finalHeight = Math.round(finalHeight * 0.85);
          blob = await encode(finalWidth, finalHeight, effectiveQuality);
        }

        if (!blob) {
          readFileAsDataURL(file).then((fallbackUrl) => {
            resolve({ file, dataUrl: fallbackUrl, wasCompressed: false });
          });
          return;
        }

        const dataUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => resolve(null);
          reader.readAsDataURL(blob);
        });

        const cleanBase = (file.name || 'image').replace(/\.[^/.]+$/, '');
        const compressedFile = new File([blob], `${cleanBase}.jpg`, {
          type: 'image/jpeg',
          lastModified: Date.now()
        });

        console.log(
          `[ImageOptimizer] Optimized "${file.name}": ${(file.size / 1024).toFixed(0)} KB -> ${(compressedFile.size / 1024).toFixed(0)} KB (${Math.round((1 - compressedFile.size / file.size) * 100)}% reduction)`
        );

        resolve({
          file: compressedFile,
          dataUrl,
          wasCompressed: true,
          originalSize: file.size,
          compressedSize: compressedFile.size
        });
      } catch (err) {
        console.warn('[ImageOptimizer] Canvas processing failed, falling back to original file:', err);
        readFileAsDataURL(file).then((dataUrl) => {
          resolve({ file, dataUrl, wasCompressed: false });
        });
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      console.warn('[ImageOptimizer] Image load error, using original file');
      readFileAsDataURL(file).then((dataUrl) => {
        resolve({ file, dataUrl, wasCompressed: false });
      });
    };

    img.src = objectUrl;
  });
}

function readFileAsDataURL(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}
