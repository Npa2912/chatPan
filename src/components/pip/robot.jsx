const swatches = {
  pearl: ["#fffffa", "#f2f6ff", "#bbcce4", "#7184a7", "#3b5175"],
  porcelain: ["#ffffff", "#f7fbff", "#d5dff1", "#92a7c7", "#465878"],
  honey: ["#fff8b2", "#ffdb60", "#ffae21", "#e7710d", "#9b4006"],
  amber: ["#fffbde", "#ffe89d", "#ffbd38", "#f27e12", "#9d410a"],
  metal: ["#8ea4c9", "#43587a", "#273956", "#142138", "#0d1626"],
  glass: ["#31466d", "#1e3353", "#0b182d", "#070e1e", "#040916"],
  lamp: ["#ffffff", "#ebfeff", "#93fbff", "#37e1ff", "#2391ed"],
  sole: ["#697c9c", "#485675", "#212f4c", "#101a33", "#060d1e"],
};
function Materials() {
  return (
    <defs>
      {Object.entries(swatches).map(([name, s]) => (
        <radialGradient
          id={name}
          key={name}
          cx={name === "glass" ? ".36" : ".34"}
          cy={name === "lamp" ? ".23" : ".16"}
          r={name === "glass" ? ".84" : ".91"}
          fx=".32"
          fy=".12"
        >
          {s.map((col, i) => (
            <stop
              key={col}
              stopColor={col}
              offset={[0, 0.34, 0.65, 0.91, 1][i]}
            />
          ))}
        </radialGradient>
      ))}
      <linearGradient id="rim" x2=".16" y2="1">
        <stop stopColor="#fdfdfd" />
        <stop offset=".24" stopColor="#b1bcd7" />
        <stop offset=".68" stopColor="#7483a2" />
        <stop offset="1" stopColor="#ffffff" />
      </linearGradient>
      <linearGradient id="shine" x2=".4" y2="1">
        <stop stopColor="#d4f1ff" stopOpacity=".46" />
        <stop offset=".5" stopColor="#c8e3ff" stopOpacity=".09" />
        <stop offset="1" stopColor="#8faded" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="tube" x2=".04" y2="1">
        <stop stopColor="#fff6ba" />
        <stop offset=".32" stopColor="#fff4af" />
        <stop offset=".58" stopColor="#ffb738" />
        <stop offset="1" stopColor="#b7590b" />
      </linearGradient>
      <linearGradient id="lower" x2="0" y2="1">
        <stop stopColor="#3b516f" />
        <stop offset=".37" stopColor="#18273f" />
        <stop offset=".75" stopColor="#0a152a" />
        <stop offset="1" stopColor="#687991" />
      </linearGradient>
      <linearGradient id="voiceFill" x2=".24" y2="1">
        <stop stopColor="#fffef3" />
        <stop offset="1" stopColor="#fff1c7" />
      </linearGradient>
      <radialGradient id="cheek">
        <stop stopColor="#ffad99" stopOpacity="1" />
        <stop offset=".5" stopColor="#ff7b82" stopOpacity=".74" />
        <stop offset="1" stopColor="#ff5579" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="glare">
        <stop stopColor="#00eaff" stopOpacity=".5" />
        <stop offset="1" stopColor="#16c7ff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="eng">
        <stop stopColor="#fff7cf" stopOpacity=".85" />
        <stop offset=".48" stopColor="#ffcd5a" stopOpacity=".52" />
        <stop offset="1" stopColor="#ff953a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pool">
        <stop stopColor="#a4f8ff" stopOpacity=".65" />
        <stop offset=".54" stopColor="#70d6ff" stopOpacity=".18" />
        <stop offset="1" stopColor="#449eee" stopOpacity="0" />
      </radialGradient>
      <path
        id="starlit"
        d="M0-11 Q1.8-1.8 10 0 Q1.8 2.4 0 11 Q-2 2-10 0 Q-1.5-2 0-11"
        fill="url(#amber)"
        stroke="#ffedaa"
        strokeWidth=".9"
      />
      <path
        id="twirl"
        d="M0 0 Q-3 -4 1 -6 C8 -8 12 2 6 7 C-5 17 -19 4 -12 -8 C-3 -24 24 -13 18 6"
        fill="none"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
    </defs>
  );
}
function Ear({ dir }) {
  return (
    <g transform={"translate(" + dir * 94 + " 119) scale(" + dir + " 1)"}>
      <rect
        x="-9"
        y="-29"
        width="26"
        height="58"
        rx="13"
        fill="url(#metal)"
        stroke="#bbc6db"
      />
      <rect
        x="-1"
        y="-26.5"
        width="19"
        height="53"
        rx="9.5"
        fill="url(#amber)"
        stroke="#fff0bf"
        strokeWidth=".9"
      />
      <rect
        x="2"
        y="-16"
        width="9"
        height="33"
        rx="4.5"
        fill="url(#lower)"
        opacity=".87"
      />
      <rect x="4" y="-11" width="4" height="21" rx="2" fill="#99f8ff" />
      <path
        d="M11-21q3 2 3 8"
        stroke="white"
        opacity=".95"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}
function Face() {
  return (
    <g id="pip-head">
      <g id="antenna">
        <path
          d="M0 53Q1 38 0 26"
          stroke="#363958"
          strokeWidth="9"
          fill="none"
        />
        <path d="M-1 51V26" stroke="url(#amber)" strokeWidth="5" fill="none" />
        <circle id="bulb" cy="21" r="28" fill="url(#eng)" />
        <circle
          cy="21"
          r="11.6"
          fill="url(#honey)"
          stroke="#fff09d"
          strokeWidth="1.4"
        />
        <ellipse cx="-3" cy="17" rx="4.2" ry="3.3" fill="white" opacity=".92" />
        <ellipse cy="46" rx="14" ry="8" fill="url(#metal)" />
      </g>
      <Ear dir={-1} />
      <Ear dir={1} />
      <path
        d="M0 41 C72 41 99 63 99 118 Q100 170 57 180 Q0 193-57 180 Q-100 170-99 118 C-99 63-72 41 0 41Z"
        fill="url(#pearl)"
        stroke="#d6e5ff"
        strokeWidth="1.45"
      />
      <path
        d="M-92 113Q-91 47 0 44 C59 42 87 65 93 100 Q90 54 0 45Q-87 45-92 113"
        fill="#ffefbe"
        opacity=".95"
      />
      <path
        d="M-74 74Q-50 46 7 49"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity=".85"
      />
      <path
        d="M-88 148Q-84 164-53 174 Q12 192 71 168"
        stroke="#f8fbff"
        opacity=".57"
        strokeWidth="1.6"
        fill="none"
      />
      <g id="display">
        <path
          d="M0 65 C66 65 87 80 87 120 C87 160 64 174 0 174 C-64 174-87 160-87 120 C-87 80-66 65 0 65"
          fill="url(#rim)"
          stroke="#b6c3da"
          strokeWidth=".8"
        />
        <path
          d="M0 69 C62 69 83.5 81 83.5 120 Q86 169 0 169 Q-86 169-83.5 120 C-83.5 81-62 69 0 69Z"
          stroke="#4d6080"
          strokeWidth="2.4"
          fill="url(#glass)"
        />
        <path
          d="M-78 116 C-80 84-57 74-1 74 C36 74 55 77 69 88 Q30 84-15 105 T-78 116"
          fill="url(#shine)"
        />
        <path
          d="M-77 113 C-73 81-44 79-24 78"
          stroke="#cbeaff"
          strokeWidth="1.7"
          opacity=".43"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M45 162 Q78 157 78 129"
          stroke="#7296c4"
          strokeOpacity=".28"
          strokeWidth="1.7"
          fill="none"
        />
        <g id="expression">
          {[-1, 1].map((dir) => (
            <g key={dir} transform={"translate(" + 36 * dir + " 116)"}>
              <ellipse
                cy="22"
                cx={dir * 21}
                rx="16"
                ry="8.5"
                fill="url(#cheek)"
              />
              <g
                transform={"translate(" + dir * 21 + " 22)"}
                stroke="#ffc9b3"
                opacity=".89"
                strokeWidth="1.9"
                strokeLinecap="round"
              >
                <path d="M-5 1l1-3M0 1l1-3M5 1l1-3" />
              </g>
              <g id={dir === -1 ? "eye-a" : "eye-b"}>
                <ellipse rx="26" ry="34" fill="url(#glare)" />
                <rect
                  x="-11"
                  y="-18"
                  width="22"
                  height="36"
                  rx="11"
                  fill="url(#lamp)"
                  stroke="#8dffff"
                  strokeWidth="1"
                />
                <ellipse cx="-3.8" cy="-10.4" rx="4.8" ry="4.2" fill="white" />
                <ellipse
                  cx="4"
                  cy="8"
                  rx="2.9"
                  ry="3"
                  fill="#edffff"
                  opacity=".8"
                />
              </g>
              <path
                className="happy"
                d="M-12 2 Q-1-19 12 2"
                stroke="#64efff"
                strokeWidth="7"
                fill="none"
                strokeLinecap="round"
                opacity="0"
              />
              <g className="dizzy" opacity="0">
                <use href="#twirl" stroke="#ffe27e" />
              </g>
              <g className="tug" opacity="0">
                <path
                  d={dir < 0 ? "M-10-9L10 0-10 10" : "M10-9L-10 0 10 10"}
                  fill="none"
                  stroke="#95faff"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </g>
          ))}
          <path
            id="lip"
            d="M-9 135Q0 147 9 135"
            stroke="#91faff"
            strokeWidth="4.5"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      </g>
      <g transform="translate(0 55)">
        <path d="M-8-4 Q0 0 8-4L5 4H-5Z" fill="url(#honey)" />
      </g>
    </g>
  );
}
function Body() {
  return (
    <g>
      <path
        d="M-39 176L-44 211 Q-45 245 0 250 Q45 245 44 211 L38 176"
        fill="url(#metal)"
      />
      <path
        d="M-47 188 Q-45 170 0 171 Q45 170 47 188 L42 222 Q37 242 0 242 Q-37 242-42 222Z"
        stroke="#adbeda"
        strokeWidth="1.6"
        fill="url(#porcelain)"
      />
      <path
        d="M-46 193Q0 210 46 193L44 180H-44Z"
        fill="#384662"
        opacity=".34"
      />
      <path
        d="M-39 205Q-36 229-25 231"
        stroke="white"
        opacity=".8"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M-45 215Q-43 232-28 237L-33 222Z M45 215Q43 232 28 237L33 222Z"
        fill="url(#amber)"
      />
      <circle cy="215" r="17.5" fill="url(#rim)" stroke="#e7f6ff" />
      <circle cy="215" r="14.3" fill="url(#glass)" />
      <circle cy="215" r="12.6" fill="url(#eng)" opacity=".47" />
      <use href="#starlit" transform="translate(0 215) scale(.88)" />
    </g>
  );
}
function Leg({ dir }) {
  return (
    <g transform={"translate(" + dir * 22 + " 234)"}>
      <g id={dir < 0 ? "boot-a" : "boot-b"}>
        <rect x="-10" y="-3" width="20" height="23" rx="8" fill="url(#metal)" />
        <rect
          x="-18"
          y="20"
          width="36"
          height="17"
          rx="8.5"
          fill="url(#sole)"
        />
        <rect
          x="-19.5"
          y="13"
          width="39"
          height="21.5"
          rx="9"
          fill="url(#honey)"
          stroke="#ffe5a6"
        />
        <rect
          x="-20"
          y="5"
          width="40"
          height="26"
          rx="12"
          fill="url(#porcelain)"
          stroke="#edf6ff"
        />
        <path
          d="M-13 17Q-11 10 0 11"
          stroke="white"
          strokeLinecap="round"
          strokeWidth="2.5"
          fill="none"
        />
      </g>
    </g>
  );
}
function Arm({ name }) {
  return (
    <g id={"arm-" + name}>
      <path
        stroke="#334462"
        strokeWidth="20"
        strokeLinecap="round"
        fill="none"
      />
      <rect
        x="-14"
        y="-9"
        width="28"
        height="39"
        rx="14"
        fill="url(#pearl)"
        stroke="#b9cce1"
        strokeWidth=".8"
      />
      <circle r="12" fill="url(#metal)" stroke="#1a2845" strokeWidth=".8" />
      <g>
        <rect
          x="-13"
          y="5"
          width="26"
          height="20"
          rx="10"
          fill="url(#porcelain)"
        />
        <rect
          x="-14"
          y="-2"
          width="28"
          height="12.8"
          rx="6.4"
          fill="url(#amber)"
          stroke="#fff2b2"
          strokeWidth=".7"
        />
        <path
          d="M-10 2Q-6 0 3 1"
          fill="none"
          stroke="white"
          opacity=".66"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}
function Hand({ name }) {
  return (
    <g id={"hand-" + name}>
      <g className="digits">
        {[-1, 0, 1].map((i) => (
          <rect
            key={i}
            x={i * 11 - 5.6}
            y={i === 0 ? -30 : -26}
            width="11.2"
            height="23.5"
            rx="5.6"
            transform={"rotate(" + i * 13 + " " + i * 11 + " -9)"}
            fill="url(#porcelain)"
            stroke="#c7d5eb"
            strokeWidth=".8"
          />
        ))}
        <rect
          x="-22.3"
          y="-13"
          width="11.5"
          height="23"
          rx="5.75"
          transform="rotate(-34 -16 0)"
          fill="url(#porcelain)"
        />
      </g>
      <rect
        x="-17"
        y="-11.5"
        width="34"
        height="30"
        rx="14"
        fill="url(#pearl)"
        stroke="#d9e6ff"
      />
      <ellipse cy="4" rx="9.3" ry="7.3" fill="url(#amber)" />
      <g className="closed" opacity="0">
        {[-1, 0, 1].map((i) => (
          <rect
            key={i}
            x={i * 10 - 5.5}
            y="-11"
            width="11.4"
            height="19"
            rx="5.7"
            fill="url(#porcelain)"
            stroke="#9fafca"
            strokeWidth=".8"
          />
        ))}
        <ellipse cx="-11.5" cy="5" rx="8.4" ry="7" fill="url(#porcelain)" />
      </g>
    </g>
  );
}
export function RobotArt({ greeting: text }) {
  const width = Math.min(
    200,
    Math.max(130, 32 + Array.from(text).length * 13.6),
  );
  const side = width / 2 - 25;
  return (
    <svg className="puppet" aria-hidden="true">
      <Materials />
      <g id="platform">
        <ellipse cy="282" rx="130" ry="15" fill="url(#pool)" opacity=".58" />
        <ellipse
          cy="282"
          rx="97"
          ry="9"
          stroke="#72d8fe"
          strokeOpacity=".6"
          strokeWidth="1.2"
          fill="none"
        />
        <ellipse
          cy="282"
          rx="68"
          ry="6"
          stroke="#ffe597"
          strokeOpacity=".67"
          fill="none"
          strokeWidth="1.4"
          strokeDasharray="24 12 5 24 90"
        />
        <ellipse cy="280" rx="48" ry="4.8" fill="#102040" opacity=".36" />
      </g>
      <g id="tow" visibility="hidden">
        <path id="wire-behind" fill="none" stroke="#141932" strokeWidth="5" />
        <path id="wire" fill="none" stroke="#ffc862" strokeWidth="3.1" />
        <path
          id="wire-light"
          fill="none"
          stroke="#fff3b7"
          strokeWidth="1"
          strokeDasharray="3 2"
        />
        <g id="grip">
          <circle r="17" fill="url(#eng)" />
          <rect
            x="-5.5"
            y="-20"
            width="11"
            height="10"
            rx="3.5"
            fill="url(#amber)"
          />
          <circle r="13.4" stroke="url(#tube)" strokeWidth="5.5" fill="none" />
        </g>
      </g>
      <g id="pivot">
        <Leg dir={-1} />
        <Leg dir={1} />
        <Arm name="a" />
        <Arm name="b" />
        <Body />
        <Face />
        <Hand name="a" />
        <Hand name="b" />
      </g>
      <g id="dizzy-stars" opacity="0">
        {[1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <path
              d="M0-12 3.4-4 12-3 5.5 3 7 11 0 7-7 11-5.5 3-12-3-3.4-4Z"
              fill={i % 2 ? "url(#amber)" : "url(#lamp)"}
              stroke="#fff7c4"
              strokeWidth=".8"
              strokeLinejoin="round"
            />
          </g>
        ))}
      </g>
      <g id="hi" data-width={width} opacity="0">
        <path
          d={`M-${side} -25H${side}A25 25 0 0 1 ${side} 25H-11Q-25 38-39 38Q-31 30-33 25H-${side}A25 25 0 0 1-${side}-25Z`}
          fill="url(#voiceFill)"
          stroke="#ffcf75"
          strokeWidth="2"
        />
        <text
          x="0"
          y="8.6"
          fill="#402512"
          fontSize="23"
          fontWeight="830"
          letterSpacing="-.8"
          textLength={text.length > 12 ? width - 24 : undefined}
          lengthAdjust="spacingAndGlyphs"
          textAnchor="middle"
        >
          {text}
        </text>
      </g>
    </svg>
  );
}
