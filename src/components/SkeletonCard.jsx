import SkeletonBase from './SkeletonBase';

/**
 * SkeletonCard - Loading placeholder matching ProjectCard dimensions
 * 
 * Displays a skeleton placeholder that matches the ProjectCard component's
 * layout and aspect ratio. Supports mobile and desktop variants with
 * appropriate sizing and structure.
 * 
 * @component
 * @example
 * // Desktop variant (default)
 * <SkeletonCard />
 * 
 * // Mobile variant
 * <SkeletonCard variant="mobile" />
 * 
 * @param {Object} props
 * @param {string} [props.variant='desktop'] - Card variant ('mobile' or 'desktop')
 * @returns {JSX.Element}
 */
export default function SkeletonCard({ variant = 'desktop' }) {
  const isMobile = variant === 'mobile';
  
  return (
    <div 
      className={`relative overflow-hidden ${
        isMobile ? 'aspect-[4/3]' : 'aspect-[7/5] lg:aspect-[16/10]'
      }`}
      aria-hidden="true"
    >
      {/* Image placeholder */}
      <SkeletonBase className="absolute inset-0" rounded="sm" />
      
      {/* Title placeholder - positioned differently based on variant */}
      {isMobile ? (
        <div className="absolute inset-x-0 bottom-0 px-3 pb-2.5 pt-10 bg-gradient-to-t from-black/50 to-transparent">
          <SkeletonBase className="h-4 w-3/4" />
        </div>
      ) : (
        <div className="absolute inset-0 flex flex-col justify-end p-6 opacity-50">
          <SkeletonBase className="h-6 w-2/3" />
        </div>
      )}
    </div>
  );
}
