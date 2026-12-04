export default function HeroAtmosphere() {
  return (
    <svg
      className="hero-atmosphere-svg"
      viewBox="0 0 1600 420"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ha-base-navy" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--bg-canvas)" />
          <stop offset="50%" stopColor="var(--surface-1)" stopOpacity="0.6" />
          <stop offset="100%" stopColor="var(--bg-canvas)" />
        </linearGradient>

        <linearGradient id="ha-grad-deep-sweep" x1="0%" y1="20%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="var(--hero-glow)" stopOpacity="0.22" />
          <stop offset="32%" stopColor="var(--accent)" stopOpacity="0.45" />
          <stop offset="68%" stopColor="var(--hero-glow)" stopOpacity="0.52" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.18" />
        </linearGradient>

        <linearGradient id="ha-grad-electric-upper" x1="5%" y1="60%" x2="95%" y2="20%">
          <stop offset="0%" stopColor="var(--hero-glow)" stopOpacity="0.1" />
          <stop offset="28%" stopColor="var(--hero-glow)" stopOpacity="0.82" />
          <stop offset="58%" stopColor="var(--accent)" stopOpacity="0.72" />
          <stop offset="86%" stopColor="var(--accent)" stopOpacity="0.5" />
          <stop offset="100%" stopColor="var(--hero-glow)" stopOpacity="0.12" />
        </linearGradient>

        <linearGradient id="ha-grad-cyan-cross" x1="0%" y1="80%" x2="100%" y2="25%">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.08" />
          <stop offset="30%" stopColor="var(--accent)" stopOpacity="0.5" />
          <stop offset="58%" stopColor="var(--accent)" stopOpacity="0.86" />
          <stop offset="84%" stopColor="var(--accent)" stopOpacity="0.72" />
          <stop offset="100%" stopColor="var(--hero-glow)" stopOpacity="0.18" />
        </linearGradient>

        <linearGradient id="ha-grad-undertow" x1="15%" y1="70%" x2="90%" y2="40%">
          <stop offset="0%" stopColor="var(--hero-glow)" stopOpacity="0" />
          <stop offset="40%" stopColor="var(--accent)" stopOpacity="0.38" />
          <stop offset="72%" stopColor="var(--accent)" stopOpacity="0.42" />
          <stop offset="100%" stopColor="var(--hero-glow)" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="ha-grad-white-streak" x1="20%" y1="60%" x2="88%" y2="35%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="34%" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="56%" stopColor="#ffffff" stopOpacity="0.78" />
          <stop offset="78%" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        <radialGradient id="ha-right-glow" cx="76%" cy="46%" r="34%">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.36" />
          <stop offset="50%" stopColor="var(--hero-glow)" stopOpacity="0.18" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="ha-edge-vignette" cx="58%" cy="50%" r="64%">
          <stop offset="42%" stopColor="var(--bg-canvas)" stopOpacity="0" />
          <stop offset="84%" stopColor="var(--bg-canvas)" stopOpacity="0.6" />
          <stop offset="100%" stopColor="var(--bg-canvas)" stopOpacity="0.88" />
        </radialGradient>

        <filter id="ha-blur-soft" x="-15%" y="-30%" width="130%" height="160%">
          <feGaussianBlur stdDeviation="22" />
        </filter>

        <filter id="ha-blur-mid" x="-15%" y="-30%" width="130%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>

        <filter id="ha-blur-core" x="-15%" y="-30%" width="130%" height="160%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      <rect width="1600" height="420" fill="url(#ha-base-navy)" />

      {/* Center-right breathing bloom */}
      <g className="hero-ribbon-bloom">
        <ellipse
          cx="1210"
          cy="195"
          rx="440"
          ry="150"
          fill="url(#ha-right-glow)"
          filter="url(#ha-blur-soft)"
        />
      </g>

      {/* 1. Ambient deep sweep */}
      <g className="hero-ribbon-deep">
        <path
          d="M -100 95 C 210 55, 420 345, 760 330 C 1070 315, 1290 85, 1700 135 L 1700 205 C 1300 155, 1080 390, 750 390 C 400 390, 190 120, -100 145 Z"
          fill="url(#ha-grad-deep-sweep)"
          filter="url(#ha-blur-soft)"
        />
      </g>

      {/* 2. Electric-blue upper wave */}
      <g className="hero-ribbon-electric">
        <path
          d="M -60 225 C 220 190, 380 42, 690 82 C 970 118, 1130 305, 1410 225 C 1510 196, 1600 135, 1680 105 L 1680 152 C 1590 185, 1500 250, 1390 278 C 1100 352, 940 165, 675 130 C 375 90, 210 245, -60 260 Z"
          fill="url(#ha-grad-electric-upper)"
          filter="url(#ha-blur-mid)"
        />
      </g>

      {/* 3. Cyan crossing ribbon (opposite drift) */}
      <g className="hero-ribbon-cyan">
        <path
          d="M -80 350 C 240 315, 430 140, 740 165 C 990 185, 1140 275, 1360 155 C 1475 92, 1580 115, 1690 165 L 1690 218 C 1575 168, 1475 152, 1365 212 C 1135 338, 975 235, 725 212 C 425 185, 235 358, -80 385 Z"
          fill="url(#ha-grad-cyan-cross)"
          filter="url(#ha-blur-mid)"
        />
      </g>

      {/* 4. Lower ambient undertow */}
      <g className="hero-ribbon-undertow">
        <path
          d="M 120 310 C 390 240, 650 375, 950 280 C 1210 198, 1410 310, 1640 255 L 1640 295 C 1405 352, 1205 245, 945 322 C 645 415, 385 280, 120 340 Z"
          fill="url(#ha-grad-undertow)"
          filter="url(#ha-blur-soft)"
        />
      </g>

      {/* 5. White-blue core highlight streak */}
      <g className="hero-ribbon-core">
        <path
          d="M 290 252 C 510 220, 650 132, 865 174 C 1055 212, 1210 242, 1420 158 C 1220 264, 1055 234, 860 194 C 650 150, 510 238, 290 262 Z"
          fill="url(#ha-grad-white-streak)"
          filter="url(#ha-blur-core)"
        />
      </g>

      <rect width="1600" height="420" fill="url(#ha-edge-vignette)" />
    </svg>
  );
}
