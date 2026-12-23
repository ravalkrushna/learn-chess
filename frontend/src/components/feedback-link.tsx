/** Where people tell us what confused them: a form, or `mailto:` and an address. Anyone can read it. Empty means no link. */
const FEEDBACK: string = 'https://docs.google.com/forms/d/e/1FAIpQLSfEm50w9p_gbnQwQngxzlTpWEGfNV652xvscqbvw1w4n-Wo2A/viewform'

export const FeedbackLink = ({ className = '' }: { className?: string }) =>
  FEEDBACK && <a href={FEEDBACK} target="_blank" rel="noopener" className={`self-start font-semibold underline decoration-2 underline-offset-4 ${className}`}>Did something confuse you? Tell us</a>
