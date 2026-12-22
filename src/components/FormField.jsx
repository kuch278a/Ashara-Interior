import { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * FormField - Accessible form field wrapper with built-in error handling
 * 
 * Automatically wires aria-describedby for error messages, sets aria-invalid
 * when validation errors are present, and adds aria-required for required fields.
 * Provides consistent styling and accessibility patterns across all forms.
 * 
 * @component
 * @example
 * // Text input with error
 * <FormField
 *   id="email"
 *   label="Email Address"
 *   type="email"
 *   required
 *   value={email}
 *   onChange={(e) => setEmail(e.target.value)}
 *   error="Please enter a valid email"
 * />
 * 
 * // Textarea
 * <FormField
 *   id="message"
 *   label="Your Message"
 *   as="textarea"
 *   rows={6}
 *   value={message}
 *   onChange={(e) => setMessage(e.target.value)}
 * />
 * 
 * @param {Object} props
 * @param {string} props.id - Unique identifier for the field
 * @param {string} props.label - Label text (can be visually hidden)
 * @param {string} [props.as='input'] - Element type ('input', 'textarea', 'select')
 * @param {string} [props.type='text'] - Input type (for input elements)
 * @param {boolean} [props.required=false] - Whether field is required
 * @param {string} [props.error] - Error message to display
 * @param {boolean} [props.hideLabel=false] - Visually hide label (still accessible)
 * @param {string} [props.className=''] - Additional CSS classes
 * @returns {JSX.Element}
 */
const FormField = forwardRef(function FormField({
  id,
  label,
  as = 'input',
  type = 'text',
  required = false,
  error,
  hideLabel = false,
  className = '',
  ...restProps
}, ref) {
  const Element = as;
  const errorId = `${id}-error`;
  const hasError = Boolean(error);

  const baseClass = "w-full px-4 py-3.5 bg-[#EBF2F2]/70 dark:bg-white/5 border text-base sm:text-sm placeholder-gray-500 dark:placeholder-gray-400 text-ashara-teal dark:text-white focus:outline-none focus:bg-white dark:focus:bg-ashara-charcoal transition rounded-sm";
  const errorClass = hasError 
    ? "border-red-400 dark:border-red-500 focus:border-red-500 dark:focus:border-red-400" 
    : "border-gray-300 dark:border-white/10 focus:border-ashara-teal dark:focus:border-ashara-gold";

  return (
    <div className={className}>
      <label 
        htmlFor={id} 
        className={hideLabel ? 'sr-only' : 'block text-sm font-medium text-ashara-teal dark:text-white mb-1'}
      >
        {label}
        {required && <span className="text-red-500 ml-1" aria-label="required">*</span>}
      </label>
      
      <Element
        ref={ref}
        id={id}
        type={as === 'input' ? type : undefined}
        required={required}
        aria-required={required}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        className={`${baseClass} ${errorClass}`}
        {...restProps}
      />
      
      {hasError && (
        <div 
          id={errorId} 
          role="alert" 
          className="mt-2 flex items-start gap-2 text-red-600 dark:text-red-400 text-xs"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
});

export default FormField;
