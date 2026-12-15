// Drawings in the brand colours. They stand where the layout has photographs until we receive
// those (docs/design.md).

interface ArtProps {
  className: string;
}

/** Nested doorways: several paths, one way forward. */
export const DoorwaysArt = ({ className }: ArtProps) => (
  <svg viewBox="0 0 450 600" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden>
    <path d="M25 600V260a200 200 0 0 1 400 0v340Z" className="fill-lilac" />
    <path d="M89 600V284a136 136 0 0 1 272 0v316Z" className="fill-pink" />
    <path d="M145 600V308a80 80 0 0 1 160 0v292Z" className="fill-primary" />
    <path d="M189 600V336a36 36 0 0 1 72 0v264Z" className="fill-ink" />
    <circle cx="225" cy="336" r="11" className="fill-cream" />
  </svg>
);

/** Different shapes on one ground: room for everyone. */
export const CirclesArt = ({ className }: ArtProps) => (
  <svg viewBox="0 0 696 392" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
    <path d="M0 392V284h696v108Z" className="fill-ink" />
    <circle cx="172" cy="196" r="88" className="fill-primary" />
    <path d="M276 284V164a72 72 0 0 1 144 0v120Z" className="fill-pink" />
    <path d="M312 284V176a36 36 0 0 1 72 0v108Z" className="fill-cream" />
    <path d="M448 284v-44h48v-44h48v-44h92v132Z" className="fill-primary-deep" />
    <circle cx="590" cy="100" r="28" className="fill-cream" />
  </svg>
);
