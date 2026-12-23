/** The hand that shows where to tap. scene/hand.tsx moves it: the fingertip is its top left corner. */
export const HelpingHand = () => (
  <div id="hand" aria-hidden className="pointer-events-none absolute top-0 left-0 z-10 opacity-0">
    <svg viewBox="0 0 64 72" className="-ml-[1.17rem] w-12 md:-ml-[1.56rem] md:w-16" fill="var(--white)" stroke="var(--black)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M19 10a6 6 0 0 1 12 0v20a5.5 5.5 0 0 1 10.5 1.5a5.5 5.5 0 0 1 9.5 2.5a5 5 0 0 1 8 4v11c0 11-8 19-18 19h-7c-7 0-11-3-14.5-9L9.5 44c-2.5-5 3-9 7-5.5L19 41Z" />
      <path d="M31 30v8M41.5 32v7M51 35v5" fill="none" />
    </svg>
  </div>
)
