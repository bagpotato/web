// The pixel cat, drawn with the app's own sprites (Milu/src/sprites.rs, 20 × 20 px per frame).
// "walk" crosses its container from side to side; "sit" stays put and blinks. All in CSS.
export default function Milu({ pose = 'walk', size = 60 }) {
  return <span className={`milu milu-${pose}`} style={{ '--size': `${size}px` }} aria-hidden="true"><i /></span>;
}
