import { useState } from 'react';
import { handleImageError } from '../utils/imageFallback';
import SkeletonBase from './SkeletonBase';

/**
 * LazyImage - Optimized image component with lazy loading and skeleton placeholder
 * 
 * Provides native lazy loading with optional priority loading for above-the-fold images.
 * Shows a skeleton placeholder while loading and handles errors gracefully using
 * the existing imageFallback utility.
 * 
 * @component
 * @example
 * // Standard lazy-loaded image
 * <LazyImage src="/path/to/image.jpg" alt="Description" />
 * 
 * // High-priority image (above fold, eager loading)
 * <LazyImage 
 *   src="/hero.jpg" 
 *   alt="Hero image" 
 *   loading="eager" 
 *   priority 
 * />
 * 
 * // With custom aspect ratio and fallback
 * <LazyImage 
 *   src="/project.jpg" 
 *   alt="Project" 
 *   aspectRatio="16/9"
 *   fallbackSrc="/fallback.jpg"
 * />
 * 
 * @param {Object} props
 * @param {string} props.src - Image source URL
 * @param {string} props.alt - Alternative text for accessibility
 * @param {string} [props.loading='lazy'] - Native loading attribute ('lazy' or 'eager')
 * @param {boolean} [props.priority=false] - Add fetchpriority="high" for critical images
 * @param {string} [props.aspectRatio] - CSS aspect-ratio value (e.g., '16/9', '4/3')
 * @param {string} [props.fallbackSrc] - Secondary fallback image URL
 * @param {string} [props.className=''] - Additional CSS classes for the img element
 * @param {string} [props.objectFit='cover'] - CSS object-fit value
 * @returns {JSX.Element}
 */
export default function LazyImage({ 
  src, 
  alt, 
  loading = 'lazy',
  priority = false,
  aspectRatio,
  width = 1600,
  height = 1000,
  fallbackSrc,
  className = '',
  objectFit = 'cover',
  ...restProps
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = (e) => {
    setHasError(true);
    handleImageError(e, fallbackSrc);
  };

  return (
    <div 
      className="relative w-full h-full overflow-hidden"
      style={aspectRatio ? { aspectRatio } : undefined}
    >
      {/* Skeleton placeholder - shown until loaded or error */}
      {!isLoaded && !hasError && (
        <SkeletonBase className="absolute inset-0" />
      )}
      
      {/* Actual image */}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
        onLoad={handleLoad}
        onError={handleError}
        className={`w-full h-full transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
        style={{ objectFit }}
        {...restProps}
      />
    </div>
  );
}
