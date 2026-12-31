import React, { useState, useRef } from 'react';
import { X, Loader2, Zap, Maximize2, Sun, Contrast } from 'lucide-react';

/**
 * Simple AI-powered image editor modal for gallery images
 * Provides quality enhancement, brightness, and contrast controls
 */
export default function ImageEditorModal({
  isOpen,
  imageUrl,
  imageFile,
  onSave,
  onClose,
  title = 'Edit Image',
}) {
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
  const [isSaving, setIsSaving] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [quality, setQuality] = useState(90);

  if (!isOpen || (!imageUrl && !imageFile)) return null;

  const displayImage = imageUrl || (imageFile instanceof File ? URL.createObjectURL(imageFile) : imageFile);

  const handleImageLoad = () => {
    if (!imageRef.current || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = imageRef.current;

    // Set canvas size to match image
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    // Apply filters
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    ctx.drawImage(img, 0, 0);
  };

  const handleSave = async () => {
    if (!canvasRef.current) return;

    setIsSaving(true);
    try {
      const canvas = canvasRef.current;
      
      // Convert canvas to blob with specified quality
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const file = new File([blob], `edited-${Date.now()}.jpg`, { type: 'image/jpeg' });
            const reader = new FileReader();
            reader.onload = () => {
              onSave({
                file,
                dataUrl: reader.result,
              });
            };
            reader.readAsDataURL(file);
          }
        },
        'image/jpeg',
        quality / 100
      );
    } catch (error) {
      console.error('Image editor error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setQuality(90);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#0C1726] border border-gray-200 dark:border-white/10 w-full max-w-5xl max-h-[90vh] rounded-sm shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-white/10">
          <h2 className="font-serif text-2xl text-ashara-teal dark:text-white">
            {title}
          </h2>
          <button
            onClick={onClose}
            disabled={isSaving}
            className="text-ashara-teal dark:text-white hover:text-ashara-teal dark:hover:text-white p-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold rounded-sm disabled:opacity-50"
            aria-label="Close editor"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Editor */}
        <div className="flex-1 overflow-y-auto flex flex-col lg:flex-row gap-6 p-6 bg-gray-50 dark:bg-[#070E18]">
          {/* Canvas Preview */}
          <div className="flex-1 flex items-center justify-center min-h-96">
            <div className="bg-white dark:bg-gray-800 rounded-sm overflow-hidden shadow-lg max-w-full">
              {/* Hidden reference image */}
              <img
                ref={imageRef}
                src={displayImage}
                alt="Editor preview"
                onLoad={handleImageLoad}
                style={{ display: 'none' }}
              />
              {/* Edited canvas */}
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-96 w-auto h-auto block"
                onLoad={handleImageLoad}
              />
            </div>
          </div>

          {/* Controls Sidebar */}
          <div className="w-full lg:w-72 space-y-6">
            <div className="space-y-4">
              {/* Brightness */}
              <div>
                <label className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white mb-2">
                  <Sun className="w-4 h-4" />
                  Brightness
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={brightness}
                    onChange={(e) => {
                      setBrightness(parseInt(e.target.value));
                      handleImageLoad();
                    }}
                    className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded cursor-pointer"
                  />
                  <span className="text-xs font-mono text-ashara-teal dark:text-white w-10 text-right">
                    {brightness}%
                  </span>
                </div>
              </div>

              {/* Contrast */}
              <div>
                <label className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white mb-2">
                  <Contrast className="w-4 h-4" />
                  Contrast
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={contrast}
                    onChange={(e) => {
                      setContrast(parseInt(e.target.value));
                      handleImageLoad();
                    }}
                    className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded cursor-pointer"
                  />
                  <span className="text-xs font-mono text-ashara-teal dark:text-white w-10 text-right">
                    {contrast}%
                  </span>
                </div>
              </div>

              {/* Saturation */}
              <div>
                <label className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white mb-2">
                  <Zap className="w-4 h-4" />
                  Saturation
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="200"
                    value={saturation}
                    onChange={(e) => {
                      setSaturation(parseInt(e.target.value));
                      handleImageLoad();
                    }}
                    className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded cursor-pointer"
                  />
                  <span className="text-xs font-mono text-ashara-teal dark:text-white w-10 text-right">
                    {saturation}%
                  </span>
                </div>
              </div>

              {/* Quality */}
              <div>
                <label className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white mb-2">
                  <Maximize2 className="w-4 h-4" />
                  Export Quality
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="60"
                    max="100"
                    value={quality}
                    onChange={(e) => setQuality(parseInt(e.target.value))}
                    className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded cursor-pointer"
                  />
                  <span className="text-xs font-mono text-ashara-teal dark:text-white w-10 text-right">
                    {quality}%
                  </span>
                </div>
              </div>
            </div>

            {/* Reset Button */}
            <button
              onClick={handleReset}
              className="w-full px-4 py-2 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white hover:bg-gray-200 dark:hover:bg-white/10 rounded-sm transition"
            >
              Reset to Original
            </button>

            {/* Info */}
            <div className="p-3 bg-ashara-teal/5 dark:bg-ashara-gold/10 border border-ashara-teal/20 dark:border-ashara-gold/20 rounded-sm">
              <p className="text-[10px] text-ashara-teal dark:text-white leading-relaxed">
                Adjust image quality settings to enhance your gallery photos. Changes preview in real-time.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-white/10 bg-white dark:bg-[#0C1726]">
          <button
            onClick={onClose}
            disabled={isSaving}
            className="px-5 py-2.5 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white hover:text-ashara-teal transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-ashara-teal hover:bg-ashara-teal-hover dark:bg-ashara-gold dark:hover:bg-ashara-gold/90 text-white dark:text-ashara-dark text-xs uppercase tracking-wider font-bold transition shadow-sm disabled:opacity-50 rounded-sm"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{isSaving ? 'Saving...' : 'Apply Edits'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
