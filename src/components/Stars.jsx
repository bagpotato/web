// Night only, and only over the empty right side of the hero and the footer, so no star lands on text.
// x and y in percent, radius in px.
const STARS = [[6, 30, 1], [14, 8, 1.4], [19, 58, 0.9], [27, 22, 1], [34, 44, 1.6], [41, 10, 1], [47, 66, 0.9], [55, 31, 1.2], [62, 5, 0.9], [68, 50, 1], [74, 20, 1.7], [81, 70, 1], [87, 38, 0.9], [93, 12, 1.2], [97, 55, 1]];

export default function Stars() {
  return (
    <svg className="stars" width="100%" height="100%" fill="currentColor" aria-hidden="true">
      {STARS.map(([x, y, r]) => <circle key={x} cx={`${x}%`} cy={`${y}%`} r={r} />)}
    </svg>
  );
}
