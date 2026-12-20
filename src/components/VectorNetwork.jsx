const links = [
  'M660 182 760 130 876 170 970 122 1082 166 1170 114',
  'M660 182 700 270 820 244 876 170',
  'M760 130 820 244 916 294 970 122',
  'M876 170 916 294 1034 270 1082 166',
  'M970 122 1034 270 1140 236 1170 114',
  'M700 270 750 366 860 344 916 294',
  'M916 294 960 390 1080 352 1034 270',
  'M1034 270 1080 352 1180 326 1140 236',
  'M750 366 818 454 960 390',
  'M960 390 1000 480 1124 442 1080 352',
];

const nodes = [
  [660, 182], [760, 130], [876, 170], [970, 122], [1082, 166], [1170, 114],
  [700, 270], [820, 244], [916, 294], [1034, 270], [1140, 236], [750, 366],
  [860, 344], [960, 390], [1080, 352], [1180, 326], [818, 454], [1000, 480], [1124, 442],
];

export default function VectorNetwork() {
  return (
    <svg className="vector-network" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="network-links">
        {links.map((link) => <path d={link} key={link} />)}
      </g>
      <g className="network-nodes">
        {nodes.map(([cx, cy], index) => <circle cx={cx} cy={cy} r={index === 8 ? 3.2 : 2.2} key={`${cx}-${cy}`} className={index === 8 || index === 3 ? 'network-node network-node-active' : 'network-node'} />)}
      </g>
      <g className="network-signal">
        <circle r="3.5"><animateMotion dur="16s" repeatCount="indefinite" path="M660 182 760 130 876 170 970 122 1082 166 1170 114" /></circle>
        <circle r="2.8"><animateMotion dur="22s" begin="-8s" repeatCount="indefinite" path="M700 270 750 366 818 454 960 390 1080 352" /></circle>
      </g>
    </svg>
  );
}
