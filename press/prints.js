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
  const label = (x, y, size, c, t) =>
    word(x, y, size, c, t, "Spline Sans Mono", 700);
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
      (i) =>
        box(16 + i * 18.5, 38, 10, 9, cream, 2) +
        box(16 + i * 18.5, 158, 10, 9, cream, 2),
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
    word(52, 88, 57, red, "85.1%") +
    repeat(1000, (i) =>
      dot(
        55 + (i % 50) * 4.1,
        102 + Math.floor(i / 50) * 4,
        1.4,
        i % 10 > 5 ? "#de3320" : "#182447",
      ),
    );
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
  const grid =
    box(58, 9, 204, 187, blue, 20) +
    repeat(
      16,
      (i) =>
        box(67 + 12 * i, 3, 7, 11, "#f9efcf", 3) +
        box(67 + 12 * i, 191, 7, 12, "#f9efcf", 3),
    ) +
    repeat(121, (i) => {
      const x = i % 11,
        y = Math.floor(i / 11);
      return box(
        77 + x * 15,
        23 + y * 12,
        13.5,
        10.5,
        ((x === 3 || x === 7) && y >= 3 && y <= 5) ||
          (Math.abs((x - 5) ** 2 + (y - 6) ** 2 - 9) < 3 && y > 6)
          ? lime
          : (x - 5) ** 2 + (y - 5) ** 2 > 26
            ? "#485ae5"
            : "#92aaff",
      );
    }) +
    label(80, 179, 15, cream, "48 × 48    /   07");
  const folder =
    '<path d="M39 30h93l13 14h136v131H39z" fill="' +
    violet +
    '"/>' +
    box(62, 21, 174, 145, cream) +
    box(80, 34, 169, 129, "#ff9c7a") +
    label(92, 58, 15, navy, "$ python main.py") +
    '<path fill="#bb9dff" d="M22 76h240l19 99H39z"/>' +
    word(51, 138, 50, navy, "PDF") +
    repeat(3, (i) => dot(182 + 27 * i, 120 + Math.sin(i * 2) * 17, 10, navy)) +
    '<path d="M182 120 209 135 236 107" stroke="' +
    navy +
    '" stroke-width="5" fill="none"/>';
  const logistic =
    box(38, 17, 244, 171, green, 83) +
    repeat(12, (i) => box(77 + i * 15, 45, 1, 112, "#327665")) +
    repeat(8, (i) => box(76, 49 + i * 15, 168, 1, "#327665")) +
    '<path d="M68 150C190 150 120 51 252 51" stroke="' +
    lime +
    '" fill="none" stroke-width="9"/>' +
    dot(160, 100, 9, "#ff7948") +
    label(98, 78, 20, cream, "σ(z)");
  const pieces = [
    [
      "ASL alphabets",
      "ASL_alphabets/blob/main/app.py",
      signs,
      -7,
      "One finger changes the answer.",
      "Make a V and straighten your ring finger. You’ve changed the handshape to W. I used the geometry of 21 MediaPipe landmarks to write explicit rules for 24 static letters.",
      "A rule earns its place when I can point to the joint that changed the result.",
    ],
    [
      "ASL words",
      "ASL_liveWordsRecognition_webSockets/blob/main/app/model_runtime.py",
      film,
      6,
      "What happens between frames?",
      "I built a sliding window for 20 isolated ASL words. MobileNetV2 describes each image. A GRU looks across ten images in sequence.",
      "One new frame pushes the oldest out. That detail lets the service update its answer without waiting for ten more frames.",
    ],
    [
      "Bias in lending",
      "Bias_Detection_Mitigation-ResearchPaper",
      paper,
      -4,
      "What does 85.1% hide?",
      "On 10,000 held-out synthetic applications, a random forest and a rule that rejected everyone both reached 85.1% accuracy. Neither approved a single applicant.",
      "Now I look for the people a score leaves out. Who received approval? How many eligible applicants did we miss?",
    ],
    [
      "SquadWriter",
      "squadwriter/blob/main/src/components/session/MergeView.tsx",
      revise,
      5,
      "Who gets the last word?",
      "Three people can improve the same draft in three different ways. I built a workspace where they can write in parallel, compare edits and leave the merge to one owner.",
      "The important product decision was choosing when to bring the writers back together.",
    ],
    [
      "Query clusters",
      "Query_Anomaly_detector",
      ticket,
      -8,
      "Which 900 of 12,613 queries would you review?",
      "I wrote the word weighting, PCA and K-means steps in NumPy. I brought 3,549 dimensions down to 100 and grouped the queries into 20 clusters.",
      "Neighbors help find related searches. A reviewer still has to decide what each query means.",
    ],
    [
      "Happy.me",
      "Happy.me-Chatbot",
      daisy,
      9,
      "Which part of a face reaches the chat?",
      "Varun Selvakumar and I built a student prototype. The server takes ten pictures and selects the most frequent expression label. The chat and that label go to Gemini.",
      "A face can’t tell me how someone feels. That makes consent and the ability to skip the camera part of the interaction. This illustration uses no camera.",
    ],
    [
      "Expression model",
      "emotion_model/blob/main/XCeptionV1.py",
      grid,
      -5,
      "Look through a tiny window.",
      "The vision component of Happy.me starts with a 48 × 48 grayscale crop. An Xception-style network produces scores for seven expression classes.",
      "A depthwise convolution looks for patterns in each channel. A pointwise convolution combines the channels. Those are separate jobs.",
    ],
    [
      "DeepResearch",
      "DeepResearch-KnowledgeGraph-RAG/blob/main/modules/agent.py",
      folder,
      6,
      "Before there was a search box.",
      "My first document tool ran from the command line. It split PDFs, extracted entities and used a graph to answer questions.",
      "I carried that pipeline into KnowledgeGraph-RAG. The next questions were about people. Who can sign in? How will they search the documents?",
    ],
    [
      "Logistic regression",
      "goku/blob/main/Bias2_0.ipynb",
      logistic,
      -7,
      "When does a score become a yes?",
      "I worked through logistic regression and gradient descent in a notebook. The sigmoid turns a linear score into a probability.",
      "Take a probability of 0.6. The decision flips if I move the threshold from 0.5 to 0.7. The estimate stays exactly the same.",
    ],
  ];
  const dlg = $("details");
  function openSheet(title, html) {
    $("detail").innerHTML = '<h3 id="sheetTitle">' + title + "</h3>" + html;
    dlg.setAttribute("aria-labelledby", "sheetTitle");
    dlg.showModal();
    dlg.scrollTop = 0;
    motion(dlg, [
      { transform: "translateY(16px) rotate(-2deg)", opacity: 0.2 },
      { transform: "none", opacity: 1 },
    ]);
  }
  qs(".close").onclick = () => dlg.close();
  dlg.addEventListener("click", (event) => {
    if (event.target === dlg) {
      const r = dlg.getBoundingClientRect();
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      )
        dlg.close();
    }
  });
  const slugs = [
    "letters",
    "words",
    "lending",
    "squadwriter",
    "queries",
    "happy",
    "pixels",
    "research",
    "logistic",
  ];
  const destinations = {
    letters: ["/lab/#signs", "Fold a finger"],
    words: ["/lab/#hat", "Play a test clip"],
    lending: ["/lab/#loans", "Change the threshold"],
    squadwriter: ["/work/squadwriter/", "Compare the edits"],
    research: ["/work/ai-systems/", "Explore the graph"],
    logistic: ["/lab/#loans", "Try a lending decision"],
  };
  pieces.forEach(([name, file, picture, angle, title, story, note], i) => {
    const slug = slugs[i];
    const more = destinations[slug];
    const b = document.createElement("button");
    b.className = "printpiece";
    b.style.setProperty("--r", angle + "deg");
    const svg =
      '<svg viewBox="0 0 320 205" aria-hidden="true">' + picture + "</svg>";
    b.innerHTML = svg + "<span>" + name + "</span>";
    b.setAttribute("aria-haspopup", "dialog");
    b.id = "print-" + slug;
    b.setAttribute("aria-label", name);
    b.onclick = () => {
      if (location.hash !== "#" + b.id)
        history.replaceState(null, "", "#" + b.id);
      openSheet(
        title,
        '<div class="artwork">' +
          svg +
          '</div><div class="minitest"></div><p>' +
          story +
          "</p><p>" +
          note +
          '</p><a href="' +
          gh +
          file +
          '">' +
          name +
          " on GitHub ↗</a>" +
          (more
            ? '<a class="full" href="' + more[0] + '">' + more[1] + " →</a>"
            : ""),
      );
      experiment(qs(".minitest"), slug);
    };
    $("objects").append(b);
  });
  const fromLink = () => {
    const button = $(location.hash.slice(1));
    if (button?.classList.contains("printpiece")) {
      button.scrollIntoView({ behavior: "instant", block: "center" });
      button.focus({ preventScroll: true });
      button.click();
    } else if (dlg.open) dlg.close();
  };
  dlg.addEventListener("close", () => {
    if (location.hash.startsWith("#print-"))
      history.replaceState(null, "", "#prints");
  });
  window.addEventListener("hashchange", fromLink);
  fromLink();
  $("refs").onclick = () =>
    openSheet(
      "How I made this site",
      '<p>Original handset modeled in Blender. Move across it to see code from the <a href="' +
        gh +
        'bot-conversation-lab">review client</a>. The print technique draws on <a href="https://github.com/MengTo/Skills/tree/e822e1e038c94172ed35ecf986c81249795bb7a8/agent-skills/web-design/dither-ascii-ink-hover">Meng To’s ASCII ink study</a>.</p>' +
        '<p>The guitar uses the <a href="' +
        gh +
        'DhruvJ2k4.github.io/tree/477dc5a">first portfolio renderer</a>, including its pitch source, string synthesis and YIN detector. The hand uses the <a href="' +
        gh +
        'ASL_alphabets/blob/main/.github/readme/how.svg">original landmark drawing</a>.</p>' +
        '<p>Motion references from Open UI include <a href="https://github.com/21ar/open-ui/blob/9cb21bdeb84792eefdb07a08a99145890113c048/library/by-app/Perplexity/shots/1640-perplexity-conversation-word-sentence-audio-interaction/video.mp4">Perplexity sentence playback</a> for the corrected day and <a href="https://github.com/21ar/open-ui/blob/9cb21bdeb84792eefdb07a08a99145890113c048/library/by-app/CRED/shots/2121-cred-printing-tickets-shuffle-interaction/video.mp4">CRED ticket printing</a> for the certificate stack.</p>' +
        "<p>The booking is scripted. The trace pairs two real files by hand. ALPHA is a synthetic test. Fonts are Mona Sans and Spline Sans Mono.</p>",
    );
}
desk();
