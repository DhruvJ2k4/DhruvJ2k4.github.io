/* Miniature pieces of printed matter. All coordinates, prose and sources are local. */
function desk() {
  const gh = "https://github.com/DhruvJ2k4/";
  const dot = (x, y, r, c) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
  const box = (x, y, w, h, fill, r = 0) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '" fill="' +
    fill +
    '"/>';
  const word = (x, y, size, c, copy, font = "Mona Sans", weight = 810) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-family="' +
    font +
    '" font-size="' +
    size +
    '" letter-spacing="-.05em" font-weight="' +
    weight +
    '" fill="' +
    c +
    '">' +
    copy +
    "</text>";
  const label = (x, y, size, c, t) => word(x, y, size, c, t, "Spline Sans Mono", 700);
  const hand =
    '<path d="M146.2 283.4L163.9 256.3L139 237.6L106.7 225.1" fill="none" stroke="#1d777b" stroke-width="22.880000000000003" stroke-linejoin="round" stroke-linecap="round"/><path d="M141 202.2L146.1 163.3L149.5 137.3L152.4 115.6" fill="none" stroke="#1d777b" stroke-width="22.880000000000003" stroke-linejoin="round" stroke-linecap="round"/><path d="M117.1 196L117.1 152.5L117.1 123.5L117.1 99.3" fill="none" stroke="#1d777b" stroke-width="22.880000000000003" stroke-linejoin="round" stroke-linecap="round"/><path d="M93.2 202.2L90.3 175.6L95.7 184.5L96.5 207.6" fill="none" stroke="#1d777b" stroke-width="22.880000000000003" stroke-linejoin="round" stroke-linecap="round"/><path d="M71.4 215.8L66 195.6L71.3 202.3L74.5 219.8" fill="none" stroke="#1d777b" stroke-width="22.880000000000003" stroke-linejoin="round" stroke-linecap="round"/><path d="M114 301L146.2 283.4L141 202.2L117.1 196L93.2 202.2L71.4 215.8L114 301Z" fill="#1d777b" stroke="#1d777b" stroke-width="22.880000000000003" stroke-linejoin="round" stroke-linecap="round"/><path d="M114 301L146.2 283.4L163.9 256.3L139 237.6L106.7 225.1" fill="none" stroke="#dcfff3" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M114 301L141 202.2L146.1 163.3L149.5 137.3L152.4 115.6" fill="none" stroke="#dcfff3" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M117.1 196L117.1 152.5L117.1 123.5L117.1 99.3" fill="none" stroke="#dcfff3" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M93.2 202.2L90.3 175.6L95.7 184.5L96.5 207.6" fill="none" stroke="#dcfff3" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M114 301L71.4 215.8L66 195.6L71.3 202.3L74.5 219.8" fill="none" stroke="#dcfff3" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M141 202.2L117.1 196L93.2 202.2L71.4 215.8" fill="none" stroke="#dcfff3" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="114" cy="301" r="5.5" fill="#dcfff3"/><circle cx="146.2" cy="283.4" r="5.5" fill="#dcfff3"/><circle cx="163.9" cy="256.3" r="5.5" fill="#dcfff3"/><circle cx="139" cy="237.6" r="5.5" fill="#dcfff3"/><circle cx="106.7" cy="225.1" r="5.5" fill="#dcfff3"/><circle cx="141" cy="202.2" r="5.5" fill="#dcfff3"/><circle cx="146.1" cy="163.3" r="5.5" fill="#dcfff3"/><circle cx="149.5" cy="137.3" r="5.5" fill="#dcfff3"/><circle cx="152.4" cy="115.6" r="5.5" fill="#dcfff3"/><circle cx="117.1" cy="196" r="5.5" fill="#dcfff3"/><circle cx="117.1" cy="152.5" r="5.5" fill="#dcfff3"/><circle cx="117.1" cy="123.5" r="5.5" fill="#dcfff3"/><circle cx="117.1" cy="99.3" r="5.5" fill="#dcfff3"/><circle cx="93.2" cy="202.2" r="5.5" fill="#dcfff3"/><circle cx="90.3" cy="175.6" r="5.5" fill="#dcfff3"/><circle cx="95.7" cy="184.5" r="5.5" fill="#dcfff3"/><circle cx="96.5" cy="207.6" r="5.5" fill="#dcfff3"/><circle cx="71.4" cy="215.8" r="5.5" fill="#dcfff3"/><circle cx="66" cy="195.6" r="5.5" fill="#dcfff3"/><circle cx="71.3" cy="202.3" r="5.5" fill="#dcfff3"/><circle cx="74.5" cy="219.8" r="5.5" fill="#dcfff3"/>';
  const violet = "#482285",
    pink = "#ffb5dc",
    cream = "#fffbe6",
    green = "#0d4938",
    lime = "#ceff60",
    red = "#d32815",
    navy = "#1e1954",
    blue = "#273ae6",
    amber = "#ffbb24";
  const signs =
    '<ellipse cx="160" cy="102" rx="140" ry="91" fill="' +
    green +
    '"/><ellipse cx="160" cy="102" rx="133" ry="85" fill="none" stroke="' +
    lime +
    '" stroke-width="2"/>' +
    '<g transform="translate(8 -23) scale(.63)">' +
    hand +
    "</g>" +
    word(132, 137, 114, lime, "V") +
    label(133, 158, 14, cream, "21 POINTS") +
    '<path d="M236 42v48m-24-24h48m-41-17 34 34m0-34-34 34" stroke="' +
    lime +
    '" stroke-width="4"/>';
  const film =
    box(8, 31, 304, 143, "#212142", 7) +
    repeat(
      16,
      (i) => box(16 + i * 18.5, 38, 10, 9, cream, 2) + box(16 + i * 18.5, 158, 10, 9, cream, 2),
    ) +
    repeat(
      3,
      (i) =>
        '<g transform="translate(' +
        (16 + 98 * i) +
        ' 55)">' +
        box(0, 0, 92, 94, ["#b8caff", "#ff96c3", "#ff592c"][i], 3) +
        '<g transform="translate(46 46) rotate(' +
        (i * 30 - 30) +
        ')">' +
        repeat(
          6,
          (j) =>
            '<rect transform="rotate(' +
            j * 30 +
            ')" x="-5" y="-33" width="10" height="66" fill="' +
            navy +
            '"/>',
        ) +
        "</g>" +
        label(6, 87, 12, navy, "0" + (1 + i * 4)) +
        "</g>",
    );
  const paper =
    box(48, 24, 228, 173, red) +
    box(41, 12, 230, 178, cream) +
    label(54, 39, 14, red, "SYNTHETIC LENDING") +
    word(52, 88, 52, red, "50,000") +
    '<defs><pattern id="marks" width="41" height="4" patternUnits="userSpaceOnUse" x="53" y="100">' +
    repeat(10, (i) => dot(2 + i * 4.1, 2, 1.4, i > 5 ? "#de3320" : "#182447")) +
    "</pattern></defs>" +
    box(53, 100, 205, 80, "url(#marks)");
  const revise =
    '<path fill="#fe906b" d="M43 28h203v151H43z"/><path d="M66 8h167l28 27v153H66z" fill="' +
    pink +
    '"/><path fill="' +
    violet +
    '" d="M233 8v27h28z"/>' +
    word(83, 60, 44, violet, "Draft") +
    word(84, 107, 46, violet, "Draft") +
    '<path d="M78 94l126-14" stroke="' +
    red +
    '" stroke-width="7"/>' +
    word(83, 161, 58, violet, "Keep.") +
    '<path fill="' +
    red +
    '" d="M266 53l18 10-48 83-18 11v-21z"/><path fill="' +
    navy +
    '" d="M218 135l18 11-18 11z"/>';
  const ticket =
    '<path d="M14 38H306V83a19 19 0 0 0 0 38v46H14v-46a19 19 0 0 0 0-38z" fill="' +
    amber +
    '"/><path d="M231 38v129" stroke="' +
    navy +
    '" stroke-width="2" stroke-dasharray="4 4"/>' +
    label(45, 62, 15, navy, "QUERY  /  PCA") +
    word(42, 113, 53, navy, "12,613") +
    repeat(153, (i) =>
      dot(
        47 + (i % 51) * 3.35,
        137 + Math.sin(i * 0.36) * 7 + Math.sin(i * 1.66) * 6 + (i % 7),
        1.6,
        Math.cos((i % 51) * 0.2) > 0.2 ? red : navy,
      ),
    ) +
    '<g transform="translate(249 151) rotate(-90)">' +
    repeat(34, (i) => box(i * 3, 0, (i % 2) + 0.9, 24, navy)) +
    "</g>";
  const daisy =
    repeat(
      13,
      (i) =>
        '<g transform="translate(160 102) rotate(' +
        (i * 360) / 13 +
        ')">' +
        dot(0, -72, 25, "#f76bab") +
        "</g>",
    ) +
    dot(160, 102, 71, amber) +
    dot(138, 88, 8, violet) +
    dot(182, 88, 8, violet) +
    '<path d="M122 111c7 38 67 38 76 0" stroke="' +
    violet +
    '" stroke-width="9" stroke-linecap="round" fill="none"/>';
  const projects = [
    [
      "Happy.me",
      "happy",
      daisy,
      7,
      "/lab/#happy",
      "See how ten expression labels become one piece of context for a chat.",
    ],
    [
      "ASL letters",
      "letters",
      signs,
      -6,
      "/lab/#signs",
      "Move one finger and watch the rule for a signed letter change.",
    ],
    [
      "ASL words",
      "words",
      film,
      5,
      "/lab/#hat",
      "Step through a sign and see what ten frames add to a single image.",
    ],
    [
      "SquadWriter",
      "squadwriter",
      revise,
      4,
      gh + "squadwriter",
      "Draft in parallel and give one editor the final merge.",
    ],
    [
      "Query clusters",
      "queries",
      ticket,
      -7,
      gh + "Query_Anomaly_detector",
      "Explore the NumPy pipeline I used to group 12,613 search queries.",
    ],
    [
      "Bias in lending",
      "lending",
      paper,
      4,
      "/lab/#loans",
      "Compare matched applicants and see how biased labels change a decision.",
    ],
  ];
  const caption = $("caption"),
    prompt = caption.textContent;
  for (const [name, slug, art, angle, href, desc] of projects) {
    const a = document.createElement("a");
    a.className = "printpiece";
    a.id = "print-" + slug;
    a.style.setProperty("--r", angle + "deg");
    a.href = href;
    a.innerHTML =
      '<svg viewBox="0 0 320 205" aria-hidden="true">' +
      art +
      "</svg><span>" +
      name +
      " " +
      (href.startsWith("/") ? "→" : "↗") +
      "</span>";
    a.setAttribute("aria-description", desc);
    a.onpointerenter = a.onfocus = () => {
      caption.textContent = desc;
    };
    a.onpointerleave = a.onblur = () => {
      caption.textContent = prompt;
    };
    a.style.setProperty("--delay", $("objects").children.length * 42 + "ms");
    $("objects").append(a);
  }
}
desk();
const showPrints = new IntersectionObserver(
  ([entry]) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("unpacked");
      showPrints.disconnect();
    }
  },
  { threshold: 0.35 },
);
showPrints.observe($("prints"));
