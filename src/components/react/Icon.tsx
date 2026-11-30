import { ICONS, type IconName } from '../../lib/icons';

interface IconProps {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}

/** Statisches Linien-Icon (Pfade aus src/lib/icons.ts). */
export default function Icon({ name, className = 'h-6 w-6', strokeWidth = 2 }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}
