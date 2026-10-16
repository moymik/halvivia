import { cn } from '@/shared';
import { Button } from '@/shared/ui/Button';

export type SearchBoxProps = {
  className?: string;
  children?: React.ReactNode;
  hint?: string;
  show?: boolean;
  variant?: 'light' | 'dark';
};

const variants = {
  light: {
    container: 'border-border-inverse-200 bg-bg-inverse md:border md:shadow-lg',
    hint: 'text-text-inverse-500',
  },
  dark: {
    container: 'border-border-default bg-[rgb(19,19,19)] md:border md:shadow-lg',
    hint: 'text-text-secondary',
  },
};

export function SearchBox({
  show = false,
  children,
  hint = 'Результаты поиска',
  className = '',
  variant = 'dark',
}: SearchBoxProps) {
  if (!show) return null;

  const styles = variants[variant];

  return (
    <div
      className={cn(
        'mt-1 flex w-full flex-col gap-4 rounded-lg p-5',
        'md:absolute md:top-full md:right-0 md:left-0 md:z-50',
        'max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain',
        styles.container,
        className,
      )}
    >
      <p className={cn('text-sm', styles.hint)}>{hint}</p>
      {children}
    </div>
  );
}

export default SearchBox;
