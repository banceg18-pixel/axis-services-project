import { socialProfiles, type SocialNetwork } from '@/data/site';
import { cn } from '@/lib/cn';

export const socialIconClass =
  'grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white transition-[color,background-color,border-color,transform] duration-300 ease-strata hover:-translate-y-0.5 hover:border-green hover:bg-green hover:text-jet';

export default function SocialIcon({ network }: { network: SocialNetwork }) {
  if (network === 'linkedin')
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm6 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.4c0-1.3-.02-2.95-1.8-2.95-1.8 0-2.07 1.4-2.07 2.85V21H9V9Z" />
      </svg>
    );
  if (network === 'x')
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.88-6.38L6.5 22H3.4l7.24-8.28L2.8 2h6.4l4.41 5.83L18.9 2Zm-1.1 18.1h1.72L8.3 3.8H6.46L17.8 20.1Z" />
      </svg>
    );
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

/**
 * The company's LinkedIn / X / Instagram as round icons in a row — each a
 * link once its URL is set in `data/site.ts`, a plain icon until then.
 * `tight` packs them closer below 768px.
 */
export function SocialLinks({ className, tight }: { className?: string; tight?: boolean }) {
  return (
    <ul className={cn('flex', tight ? 'gap-2 tb:gap-3' : 'gap-3', className)}>
      {socialProfiles.map((profile) => (
        <li key={profile.network}>
          {profile.href ? (
            <a href={profile.href} target="_blank" rel="noopener noreferrer" aria-label={profile.label} className={socialIconClass}>
              <SocialIcon network={profile.network} />
            </a>
          ) : (
            <span title={profile.label} className={socialIconClass}>
              <SocialIcon network={profile.network} />
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
