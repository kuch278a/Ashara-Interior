/**
 * SkeletonBase - Foundational skeleton loading component
 * 
 * A reusable skeleton placeholder with shimmer animation for loading states.
 * Supports both light and dark themes with configurable dimensions and styling.
 * 
 * @component
 * @example
 * // Basic usage
 * <SkeletonBase className="h-48 w-full" />
 * 
 * // Without animation
 * <SkeletonBase className="h-6 w-32" animate={false} />
 * 
 * // Circular skeleton
 * <SkeletonBase className="h-16 w-16" rounded="full" />
 * 
 * @param {Object} props
 * @param {string} props.className - Tailwind classes for size and spacing
 * @param {boolean} [props.animate=true] - Enable shimmer animation
 * @param {string} [props.rounded='md'] - Border radius (sm, md, lg, full)
 * @returns {JSX.Element}
 */
export default function SkeletonBase({ 
  className = '', 
  animate = true,
  rounded = 'md'
}) {
  const baseClasses = 'bg-ashara-warmgray dark:bg-ashara-muted/30';
  const animateClasses = animate ? 'animate-shimmer bg-gradient-to-r from-transparent via-white/20 dark:via-white/10 to-transparent bg-[length:200%_100%]' : '';
  const roundedClasses = `rounded-${rounded}`;

  return (
    <div 
      className={`${baseClasses} ${animateClasses} ${roundedClasses} ${className}`}
      aria-hidden="true"
    />
  );
}
