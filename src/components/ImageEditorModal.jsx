import React, { useState, useRef, useEffect } from 'react';
import { X, Loader2, Zap, Maximize2, Sun, Contrast, Sparkles, Sliders } from 'lucide-react';
import { Jimp } from 'jimp';

/**
 * Professional AI-powered image editor using JIMP library
 * Provides quality enhancement, brightness, contrast, saturation, and auto-enhance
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
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [jimpImage, setJimpImage] = useState(null);
  
  // Adjustment sliders
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [saturation, setSaturation] = useState(0);
  const [sharpness, setSharpness] = useState(0);
  const [quality, setQuality] = useState(90);

  const displayImage = imageUrl || (imageFile instanceof File ? URL.createObjectURL(imageFile) : imageFile);

  // Load image into JIMP
  useEffect(() => {
    if (!isOpen || !displayImage) {
      return;
    }

    const loadImage = async () => {
      try {
        setIsProcessing(true);
        const img = await Jimp.read(displayImage);
        setJimpImage(img);
        
        // Reset adjustments
        setBrightness(0);
        setContrast(0);
        setSaturation(0);
        setSharpness(0);
        
        setIsProcessing(false);
      } catch (error) {
        console.error('Failed to load image:', error);
        setIsProcessing(false);
      }
    };

    loadImage();
  }, [isOpen, displayImage]);

  // Apply adjustments and render preview
  useEffect(() => {
    if (!jimpImage) {
      return;
    }

    const updatePreview = async () => {
      try {
        setIsProcessing(true);
        
        // Clone original image to apply adjustments
        let img = jimpImage.clone();

        // Apply brightness
        if (brightness !== 0) {
          img = img.brightness({ delta: brightness / 100 });
        }

        // Apply contrast
        if (contrast !== 0) {
          img = img.contrast({ delta: contrast / 100 });
        }

        // Apply saturation
        if (saturation !== 0) {
          img = img.saturation({ delta: saturation / 100 });
        }

        // Apply sharpening
        if (sharpness > 0) {
          // Simple sharpening using convolution
          const amount = sharpness / 100;
          img = img.sharpen({ sigma: 0.5 + amount * 1.5 });
        }

        // Render to canvas
        const canvas = canvasRef.current;
        if (canvas) {
          const buffer = await img.toBuffer({ format: 'png' });
          const blob = new Blob([buffer], { type: 'image/png' });
          const url = URL.createObjectURL(blob);
          
          const previewImg = new Image();
          previewImg.onload = () => {
            const ctx = canvas.getContext('2d');
            canvas.width = previewImg.width;
            canvas.height = previewImg.height;
            ctx.drawImage(previewImg, 0, 0);
            URL.revokeObjectURL(url);
          };
          previewImg.src = url;
        }

        setIsProcessing(false);
      } catch (error) {
        console.error('Preview update error:', error);
        setIsProcessing(false);
      }
    };

    updatePreview();
  }, [jimpImage, brightness, contrast, saturation, sharpness]);

  if (!isOpen || (!imageUrl && !imageFile)) {
    return null;
  }

  const handleAutoEnhance = async () => {
    if (!jimpImage) return;

    try {
      setIsProcessing(true);
      
      let img = jimpImage.clone();
      
      // Auto-enhance: normalize + slight contrast boost
      img = img.normalize();
      img = img.contrast({ delta: 0.15 });
      
      // Auto saturation
      img = img.saturation({ delta: 0.2 });

      // Update the base image with enhancements
      setJimpImage(img);
      
      // Update state to reflect auto-enhance values
      setBrightness(0);
      setContrast(15);
      setSaturation(20);
      setSharpness(10);

      setIsProcessing(false);
    } catch (error) {
      console.error('Auto-enhance error:', error);
      setIsProcessing(false);
    }
  };

  const handleSave = async () => {
    if (!jimpImage) return;

    setIsSaving(true);
    try {
      let img = jimpImage.clone();

      // Apply all adjustments
      if (brightness !== 0) img = img.brightness({ delta: brightness / 100 });
      if (contrast !== 0) img = img.contrast({ delta: contrast / 100 });
      if (saturation !== 0) img = img.saturation({ delta: saturation / 100 });
      if (sharpness > 0) img = img.sharpen({ sigma: 0.5 + sharpness / 100 * 1.5 });

      // Export as JPEG with quality
      const buffer = await img.toBuffer({
        format: 'jpeg',
        quality: quality,
      });

      const file = new File([buffer], `edited-${Date.now()}.jpg`, { type: 'image/jpeg' });
      const reader = new FileReader();
      reader.onload = () => {
        onSave({
          file,
          dataUrl: reader.result,
        });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Save error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setBrightness(0);
    setContrast(0);
    setSaturation(0);
    setSharpness(0);
    setQuality(90);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#0C1726] border border-gray-200 dark:border-white/10 w-full max-w-6xl max-h-[90vh] rounded-sm shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-white/10">
          <h2 className="font-serif text-2xl text-ashara-teal dark:text-white">
            {title}
          </h2>
          <button
            onClick={onClose}
            disabled={isSaving || isProcessing}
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
            {isProcessing ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-ashara-teal" />
                <p className="text-sm text-ashara-teal dark:text-white">Enhancing image...</p>
              </div>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-sm overflow-hidden shadow-lg max-w-full">
                <canvas
                  ref={canvasRef}
                  className="max-w-full max-h-96 w-auto h-auto block"
                />
              </div>
            )}
          </div>

          {/* Controls Sidebar */}
          <div className="w-full lg:w-80 space-y-5 max-h-96 overflow-y-auto">
            {/* Auto Enhance Button */}
            <button
              onClick={handleAutoEnhance}
              disabled={isProcessing || isSaving}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-ashara-teal to-ashara-gold hover:from-ashara-teal-hover hover:to-ashara-gold/90 text-white dark:text-ashara-dark text-xs uppercase tracking-wider font-bold rounded-sm transition shadow-md disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              AI Auto-Enhance
            </button>

            {/* Brightness */}
            <div>
              <label className="flex items-center justify-between gap-2 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white mb-2">
                <span className="flex items-center gap-1.5">
                  <Sun className="w-4 h-4" />
                  Brightness
                </span>
                <span className="font-mono text-ashara-gold">{brightness > 0 ? '+' : ''}{brightness}</span>
              </label>
              <input
                type="range"
                min="-50"
                max="50"
                value={brightness}
                onChange={(e) => setBrightness(parseInt(e.target.value))}
                disabled={isProcessing}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded cursor-pointer disabled:opacity-50"
              />
            </div>

            {/* Contrast */}
            <div>
              <label className="flex items-center justify-between gap-2 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white mb-2">
                <span className="flex items-center gap-1.5">
                  <Contrast className="w-4 h-4" />
                  Contrast
                </span>
                <span className="font-mono text-ashara-gold">{contrast > 0 ? '+' : ''}{contrast}</span>
              </label>
              <input
                type="range"
                min="-50"
                max="50"
                value={contrast}
                onChange={(e) => setContrast(parseInt(e.target.value))}
                disabled={isProcessing}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded cursor-pointer disabled:opacity-50"
              />
            </div>

            {/* Saturation */}
            <div>
              <label className="flex items-center justify-between gap-2 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white mb-2">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4" />
                  Saturation
                </span>
                <span className="font-mono text-ashara-gold">{saturation > 0 ? '+' : ''}{saturation}</span>
              </label>
              <input
                type="range"
                min="-50"
                max="50"
                value={saturation}
                onChange={(e) => setSaturation(parseInt(e.target.value))}
                disabled={isProcessing}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded cursor-pointer disabled:opacity-50"
              />
            </div>

            {/* Sharpness */}
            <div>
              <label className="flex items-center justify-between gap-2 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white mb-2">
                <span className="flex items-center gap-1.5">
                  <Sliders className="w-4 h-4" />
                  Sharpness
                </span>
                <span className="font-mono text-ashara-gold">{sharpness}</span>
              </label>
              <input
                type="range"
                min="0"
                max="50"
                value={sharpness}
                onChange={(e) => setSharpness(parseInt(e.target.value))}
                disabled={isProcessing}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded cursor-pointer disabled:opacity-50"
              />
            </div>

            {/* Quality */}
            <div>
              <label className="flex items-center justify-between gap-2 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white mb-2">
                <span className="flex items-center gap-1.5">
                  <Maximize2 className="w-4 h-4" />
                  Export Quality
                </span>
                <span className="font-mono text-ashara-gold">{quality}%</span>
              </label>
              <input
                type="range"
                min="60"
                max="100"
                value={quality}
                onChange={(e) => setQuality(parseInt(e.target.value))}
                disabled={isProcessing || isSaving}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded cursor-pointer disabled:opacity-50"
              />
              <p className="text-[9px] text-ashara-teal/60 dark:text-white/60 mt-1">
                Higher = better quality, larger file
              </p>
            </div>

            {/* Reset Button */}
            <button
              onClick={handleReset}
              disabled={isProcessing || isSaving}
              className="w-full px-4 py-2 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white hover:bg-gray-200 dark:hover:bg-white/10 rounded-sm transition disabled:opacity-50"
            >
              Reset to Original
            </button>

            {/* Info */}
            <div className="p-3 bg-ashara-teal/5 dark:bg-ashara-gold/10 border border-ashara-teal/20 dark:border-ashara-gold/20 rounded-sm">
              <p className="text-[9px] text-ashara-teal dark:text-white leading-relaxed">
                <strong>Pro tip:</strong> Use AI Auto-Enhance for instant professional results, or fine-tune manually.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-white/10 bg-white dark:bg-[#0C1726]">
          <button
            onClick={onClose}
            disabled={isSaving || isProcessing}
            className="px-5 py-2.5 text-xs uppercase tracking-wider font-semibold text-ashara-teal dark:text-white hover:text-ashara-teal transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || isProcessing}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-ashara-teal hover:bg-ashara-teal-hover dark:bg-ashara-gold dark:hover:bg-ashara-gold/90 text-white dark:text-ashara-dark text-xs uppercase tracking-wider font-bold transition shadow-sm disabled:opacity-50 rounded-sm"
          >
            {isSaving || isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{isSaving ? 'Saving...' : isProcessing ? 'Processing...' : 'Apply Edits'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
