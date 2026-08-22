import { useState, useEffect, useRef, useCallback } from "react";
import LoginModal from "./LoginModal";
import EmployeeDashboard from "./EmployeeDashboard";
import Attendance from "./Attendance";
import TimeOff from "./TimeOff";
import api from "./api.js";

// Which app page each reel card (in REEL_ITEMS order) opens on tap.
// "login" pops the LoginModal; the rest swap in a full-screen page.
const CARD_PAGES = ["login", "employees", "attendance", "timeoff"];

/**
 * ODOOUI — fictional sound & music studio landing page.
 */

const HERO_TEXTS = [
  "MANAGE.",
  "SIMPLIFY.",
  "UNIFY.",
  "DAYFLOW.",
];

const REEL_ITEMS = [
  {
    code: "01",
    client: "LOGIN",
    role: "Launch Film — Sound Design",
    hue: "#e5484d",
  },
  {
    code: "02",
    client: "EMPLOYEES",
    role: "Brand Anthem — Original Score",
    hue: "#e5484d",
  },
  {
    code: "03",
    client: "ATTENDANCE",
    role: "Product Reveal — Mix & Master",
    hue: "#e5484d",
  },
  {
    code: "04",
    client: "TIME-OFF",
    role: "Campaign Series — Sound Design",
    hue: "#e5484d",
  },
];

const CLIENT_MARQUEE = [
  "CHECK",
  "OUT",
  "OUR",
  "GITHUB",
];

function useInjectedTheme() {
  useEffect(() => {
    const link = document.createElement("link");

    link.rel = "stylesheet";

    link.href =
      "https://fonts.googleapis.com/css2?family=Ballet&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap";

    document.head.appendChild(link);

    return () => document.head.removeChild(link);
  }, []);
}

function useSessionClock() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);

    return () => clearInterval(id);
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return `${mm}:${ss}`;
}

function seededBars(count) {
  const bars = [];

  for (let i = 0; i < count; i++) {
    const wave =
      Math.sin(i * 0.34) * 18 +
      Math.sin(i * 0.09) * 12 +
      Math.sin(i * 1.7) * 4;

    bars.push(Math.max(8, 28 + wave));
  }

  return bars;
}

function PanelBackdrop() {
  return (
    <>
      <video
        autoPlay
        muted
        loop
        playsInline
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          /* ↓↓↓ Change this value to zoom the video in/out ↓↓↓ */
          transform: "scale(1.15)",
          zIndex: 0,
          opacity: 0.5,
        }}
      >
        <source
          src="/dayflow.mp4"
          type="video/mp4"
        />
      </video>

      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "var(--ink)",
          opacity: 0.55,
          zIndex: 0,
        }}
      />
    </>
  );
}

export default function Odooui() {
  useInjectedTheme();

  const clock = useSessionClock();

  /* ================= HERO ================= */

  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    const isDayflow = HERO_TEXTS[heroIndex] === "DAYFLOW.";

    /* ↓↓↓ Change this to lengthen/shorten the extra pause after "DAYFLOW." ↓↓↓ */
    const extraDelay = isDayflow ? 1200 : 0;

    const timeout = setTimeout(() => {
      setHeroIndex(
        (current) =>
          (current + 1) % HERO_TEXTS.length
      );
    }, 1500 + extraDelay);

    return () => clearTimeout(timeout);
  }, [heroIndex]);

  /* ================= REFS ================= */

  const waveRef = useRef(null);

  const scrubbing = useRef(false);

  const cardDragStart = useRef(null);

  const animationTimeout = useRef(null);

  /* ================= STATE ================= */

  const [progress, setProgress] = useState(0);

  const [bars] = useState(() =>
    seededBars(90)
  );

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [currentCard, setCurrentCard] =
    useState(0);

  const [outgoingCard, setOutgoingCard] =
    useState(null);

  const [direction, setDirection] =
    useState("next");

  const [isAnimating, setIsAnimating] =
    useState(false);

  const [loginOpen, setLoginOpen] =
    useState(false);

  // Whether the visitor has signed in yet. Every card other than
  // Whether the visitor has signed in yet. Every card other than
  // "login" is gated behind this until a successful sign-in.
  const [isLoggedIn, setIsLoggedIn] =
    useState(() => api.isLoggedIn());

  // The authenticated user's session data (role, name, id, login_id)
  const [session, setSession] = useState(() => api.getSession());

  // Subscribe to external session events (such as token expiration or sign in/out)
  useEffect(() => {
    const sync = ({ loggedIn, user } = {}) => {
      const active = loggedIn !== undefined ? loggedIn : api.isLoggedIn();
      const current = user !== undefined ? user : api.getSession();
      setIsLoggedIn(active);
      setSession(current);
    };

    const unsubscribe = api.onSessionChange(sync);
    const onStorage = () => sync();
    window.addEventListener("storage", onStorage);
    return () => {
      unsubscribe();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // 'hidden' | 'visible' | 'fading' — drives the full-screen
  // "LOGIN SUCCESSFUL" message shown right after signing in.
  const [loginSuccessStage, setLoginSuccessStage] =
    useState("hidden");

  const loginSuccessTimeouts = useRef([]);

  const handleLoginSuccess = useCallback(() => {
    setIsLoggedIn(true);
    setSession(api.getSession());
    setLoginSuccessStage("visible");

    loginSuccessTimeouts.current.forEach(clearTimeout);
    loginSuccessTimeouts.current = [
      setTimeout(() => setLoginSuccessStage("fading"), 1300),
      setTimeout(() => setLoginSuccessStage("hidden"), 1300 + 700),
    ];
  }, []);

  const handleLogout = useCallback((openLogin = false) => {
    api.logout();
    setIsLoggedIn(false);
    setSession(null);
    if (openLogin) {
      setLoginOpen(true);
    } else {
      setActivePage(null);
    }
  }, []);

  useEffect(() => {
    return () => {
      loginSuccessTimeouts.current.forEach(clearTimeout);
    };
  }, []);

  // 'employees' | 'attendance' | 'timeoff' | null
  const [activePage, setActivePage] =
    useState(null);

  const CARD_ANIMATION_TIME = 600;

  /* ================= CARD NAVIGATION ================= */

  const changeCard = useCallback(
    (index, newDirection = "next") => {
      if (isAnimating) return;

      const newIndex =
        ((index % REEL_ITEMS.length) +
          REEL_ITEMS.length) %
        REEL_ITEMS.length;

      if (newIndex === currentCard) return;

      setDirection(newDirection);

      setOutgoingCard(currentCard);

      setCurrentCard(newIndex);

      setProgress(
        newIndex /
        (REEL_ITEMS.length - 1)
      );

      setIsAnimating(true);

      clearTimeout(
        animationTimeout.current
      );

      animationTimeout.current =
        setTimeout(() => {
          setOutgoingCard(null);

          setIsAnimating(false);
        }, CARD_ANIMATION_TIME);
    },
    [currentCard, isAnimating]
  );

  const wheelAccumulator = useRef(0);
  const wheelTimeout = useRef(null);



  const nextCard = () => {
    changeCard(
      currentCard + 1,
      "next"
    );
  };

  const previousCard = () => {
    changeCard(
      currentCard - 1,
      "previous"
    );
  };

  useEffect(() => {
    return () => {
      clearTimeout(
        animationTimeout.current
      );
    };
  }, []);

  /* ================= SCROLL ================= */

  const scrollToSecondWindow = () => {
    document
      .getElementById("second-window")
      ?.scrollIntoView({
        behavior: "smooth",
      });
  };

  /* ================= WAVEFORM ================= */

  const scrubToClientX = useCallback(
    (clientX) => {
      const wave = waveRef.current;

      if (!wave) return;

      const rect =
        wave.getBoundingClientRect();

      const ratio = Math.max(
        0,
        Math.min(
          1,
          (clientX - rect.left) /
          rect.width
        )
      );

      /*
        Progress follows the pointer
        continuously.
      */

      setProgress(ratio);

      const newCard = Math.round(
        ratio *
        (REEL_ITEMS.length - 1)
      );

      if (
        newCard !== currentCard &&
        !isAnimating
      ) {
        const newDirection =
          newCard > currentCard
            ? "next"
            : "previous";

        changeCard(
          newCard,
          newDirection
        );
      }
    },
    [
      currentCard,
      isAnimating,
      changeCard,
    ]
  );

  const onWavePointerDown = (e) => {
    scrubbing.current = true;

    e.currentTarget.setPointerCapture(
      e.pointerId
    );

    scrubToClientX(e.clientX);
  };

  const onWavePointerMove = (e) => {
    if (!scrubbing.current) return;

    scrubToClientX(e.clientX);
  };

  const onWavePointerUp = (e) => {
    scrubbing.current = false;

    e.currentTarget.releasePointerCapture(
      e.pointerId
    );
  };

  /* ================= CARD DRAG ================= */

  const onCardPointerDown = (e) => {
    if (isAnimating) return;

    cardDragStart.current =
      e.clientX;

    e.currentTarget.setPointerCapture(
      e.pointerId
    );
  };

  const onCardPointerUp = (e) => {
    if (
      cardDragStart.current === null
    ) {
      return;
    }

    const distance =
      e.clientX -
      cardDragStart.current;

    if (distance < -50) {
      nextCard();
    }

    if (distance > 50) {
      previousCard();
    }

    /*
      A tap (barely any drag distance)
      opens whichever page that card
      is bound to via CARD_PAGES.
    */
    if (Math.abs(distance) < 8) {
      const page = CARD_PAGES[currentCard];
      if (page === "login") {
        setLoginOpen(true);
      } else if (page) {
        // Every other card stays behind the login gate: until the
        // visitor has signed in, tapping any of them just opens
        // the login modal instead of the page itself.
        if (isLoggedIn) {
          setActivePage(page);
        } else {
          setLoginOpen(true);
        }
      }
    }

    cardDragStart.current = null;

    e.currentTarget.releasePointerCapture(
      e.pointerId
    );
  };

  /* ================= TRACKPAD ================= */

  const onCardWheel = (e) => {
    if (isAnimating) return;

    // Only react to primarily horizontal scrolling
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;

    // Add up small scroll movements
    wheelAccumulator.current += e.deltaX;

    // Reset accumulated scrolling after the user stops scrolling
    clearTimeout(wheelTimeout.current);

    wheelTimeout.current = setTimeout(() => {
      wheelAccumulator.current = 0;
    }, 150);

    // Change this number to control sensitivity
    const SCROLL_THRESHOLD = 180;

    if (wheelAccumulator.current > SCROLL_THRESHOLD) {
      nextCard();
      wheelAccumulator.current = 0;
    }

    if (wheelAccumulator.current < -SCROLL_THRESHOLD) {
      previousCard();
      wheelAccumulator.current = 0;
    }
  };

  const handleCardPageNavigation = (pageKey, cardIndex) => {
    setMenuOpen(false);
    if (typeof cardIndex === "number" && cardIndex !== currentCard) {
      changeCard(cardIndex);
    }
    if (pageKey === "login") {
      setLoginOpen(true);
    } else if (pageKey) {
      if (isLoggedIn) {
        setActivePage(pageKey);
      } else {
        setLoginOpen(true);
      }
    }
  };

  const scrollTo = (id) => (e) => {
    e.preventDefault();

    document
      .getElementById(id)
      ?.scrollIntoView({
        behavior: "smooth",
      });
  };

  const scrollToAndClose =
    (id) => (e) => {
      scrollTo(id)(e);

      setMenuOpen(false);
    };

  /* ================= STYLES ================= */

  const panelStyle = {
    background: "var(--ink)",
    color: "var(--paper)",
    fontFamily: "'Inter', sans-serif",
    borderRadius: 10,
    borderStyle: "solid",
    borderColor: "var(--line)",
    borderWidth: "1px",
    overflow: "hidden",
    position: "relative",
  };

  const drawerLinkStyle = {
    color: "var(--paper)",
    textDecoration: "none",
    fontSize: 14,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
  };

  /* ================= APP PAGES ================= */

  if (activePage) {
    const PageComponent =
      activePage === "employees"
        ? EmployeeDashboard
        : activePage === "attendance"
          ? Attendance
          : TimeOff;

    return (
      <>
        <PageComponent
          onBack={() => setActivePage(null)}
          onNavigate={(page) => setActivePage(page)}
          session={session}
          onLogout={handleLogout}
          onOpenLogin={() => setLoginOpen(true)}
        />

        <LoginModal
          open={loginOpen}
          onClose={() => setLoginOpen(false)}
          onLoginSuccess={handleLoginSuccess}
        />

        {loginSuccessStage !== "hidden" && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 998,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "black",
              opacity: loginSuccessStage === "visible" ? 1 : 0,
              transition: "opacity 0.7s ease",
              pointerEvents:
                loginSuccessStage === "visible" ? "auto" : "none",
            }}
          >
            <div
              className="odu-tusker"
              style={{
                fontSize: "clamp(4rem, 14vw, 16rem)",
                fontWeight: 800,
                lineHeight: 0.85,
                letterSpacing: "0.01em",
                textTransform: "uppercase",
                color: "#e5484d",
                textAlign: "center",
                padding: "0 24px",
              }}
            >
              Login
              <br />
              Successful
            </div>
          </div>
        )}
      </>
    );
  }

  /* ================= COMPONENT ================= */

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <style>{`
        :root {
          --ink: #121214;
          --ink-2: #17181b;
          --paper: #f3eee6;
          --tape: #8a8578;
          --signal: #e5484d;
          --line: rgba(243,238,230,0.14);
        }

        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
        }

        .odu-display {
          font-family: 'Ballet', cursive;
        }

        .odu-mono {
          font-family:
            'IBM Plex Mono',
            monospace;
        }

        .odu-tusker {
          font-family:
            "Tusker Grotesk",
            sans-serif;
        }

        .odu-hairline {
          border-top:
            1px solid var(--line);
        }

        .odu-noscroll::-webkit-scrollbar {
          display: none;
        }

        .odu-noscroll {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        .odu-nav-link {
          position: relative;
        }

        .odu-nav-link::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -4px;
          height: 1px;
          background: var(--paper);
          transform: scaleX(0);
          transform-origin: left;
          transition:
            transform 0.25s ease;
        }

        .odu-marquee-item {
          color: var(--tape);
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 40px;
          transition: color 0.2s ease;
          cursor: pointer;
        }

        .odu-marquee-item:hover {
          color: var(--paper);
        }

        @media (
          prefers-reduced-motion:
          no-preference
        ) {
          .odu-marquee-track {
            animation:
              odu-marquee
              22s
              linear
              infinite;
          }

          .odu-rec-dot {
            animation:
              odu-blink
              1.6s
              ease-in-out
              infinite;
          }
        }

        @keyframes odu-marquee {
          from {
            transform: translateX(0);
          }

          to {
            transform:
              translateX(-50%);
          }
        }

        /* =========================
           CARD ANIMATIONS
        ========================= */

        @keyframes cardExitLeft {
          from {
            transform:
              translateX(0);
          }

          to {
            transform:
              translateX(-110%);
          }
        }

        @keyframes cardEnterRight {
          from {
            transform:
              translateX(110%);
          }

          to {
            transform:
              translateX(0);
          }
        }

        @keyframes cardExitRight {
          from {
            transform:
              translateX(0);
          }

          to {
            transform:
              translateX(110%);
          }
        }

        @keyframes cardEnterLeft {
          from {
            transform:
              translateX(-110%);
          }

          to {
            transform:
              translateX(0);
          }
        }

        .odu-card-exit-left {
          animation:
            cardExitLeft
            0.6s
            cubic-bezier(.22,.61,.36,1)
            forwards;
        }

        .odu-card-enter-right {
          animation:
            cardEnterRight
            0.6s
            cubic-bezier(.22,.61,.36,1)
            forwards;
        }

        .odu-card-exit-right {
          animation:
            cardExitRight
            0.6s
            cubic-bezier(.22,.61,.36,1)
            forwards;
        }

        .odu-card-enter-left {
          animation:
            cardEnterLeft
            0.6s
            cubic-bezier(.22,.61,.36,1)
            forwards;
        }

        @keyframes odu-blink {
          0%, 100% {
            opacity: 1;
          }

          50% {
            opacity: 0.25;
          }
        }

        a:focus-visible,
        button:focus-visible,
        [tabindex]:focus-visible {
          outline:
            2px solid var(--signal);

          outline-offset: 3px;
        }
      `}</style>

      {/* ================= PANEL 1 ================= */}

      <div style={panelStyle}>
        <PanelBackdrop />

        <div
          style={{
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* NAV */}

          <header
            style={{
              position: "sticky",
              top: 0,
              zIndex: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 28px",
            }}
          >
            <button
              onClick={() =>
                setMenuOpen(true)
              }
              aria-label="Open menu"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                display: "flex",
                justifyContent: "flex-end",
                flexDirection: "column",
                gap: 5,
                padding: 6,
              }}
            >
              <span
                style={{
                  width: 22,
                  height: 2,
                  background:
                    "var(--paper)",
                }}
              />

              <span
                style={{
                  width: 22,
                  height: 2,
                  background:
                    "var(--paper)",
                }}
              />

              <span
                style={{
                  width: 22,
                  height: 2,
                  background:
                    "var(--paper)",
                }}
              />
            </button>
          </header>

          {/* HERO */}

          <section
            id="top"
            style={{
              minHeight: "78vh",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding:
                "60px 28px 40px",
              maxWidth: 1100,
              margin: "0 auto",
            }}
          >
            <div
              className="odu-mono"
              style={{
                fontSize: 12,
                position: "relative",
                top: "-230px",
                left: "350px",
                letterSpacing: "0.18em",
                color: "var(--signal)",
                textTransform:
                  "uppercase",
                marginBottom: 22,
              }}
            >
              Sound · Music · Mix for moving image
            </div>

            <div
              style={{
                position: "relative",
                top: "-50px",
                justifyContent: "center",
                minHeight: "2.5em",
              }}
            >
              <h1
                key={heroIndex}
                className="odu-tusker"
                style={{
                  fontSize:
                    "clamp(3rem, 20vw, 8rem)",
                  lineHeight: 1.02,
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  margin: 0,
                  textAlign: "center",
                }}
              >
                {HERO_TEXTS[heroIndex]}
              </h1>
            </div>

            <button
              onClick={
                scrollToSecondWindow
              }
              aria-label="Scroll to next section"
              style={{
                position: "relative",
                top: "170px",
                alignSelf: "center",
                background: "none",
                border: "none",
                color: "var(--paper)",
                fontSize: "2.5rem",
                cursor: "pointer",
                transition:
                  "transform 0.3s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform =
                  "translateY(8px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform =
                  "translateY(0)";
              }}
            >
              ↓
            </button>

            <p
              className="odu-mono"
              style={{
                marginTop: 26,
                fontSize: 13,
                position: "relative",
                top: "180px",
                left: "230px",
                color: "var(--tape)",
                letterSpacing: "0.05em",
              }}
            >
              SESSION {clock} · SIX PROJECTS
              LOADED · SCRUB BELOW TO PLAY
              THE REEL
            </p>
          </section>
        </div>
      </div>

      {/* ================= PANEL 2 ================= */}

      <div
        id="second-window"
        style={panelStyle}
      >
        <div
          style={{
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* WAVEFORM */}

          <div
            ref={waveRef}
            onPointerDown={
              onWavePointerDown
            }
            onPointerMove={
              onWavePointerMove
            }
            onPointerUp={
              onWavePointerUp
            }
            style={{
              margin: "28px 28px 0",
              height: 64,
              display: "flex",
              alignItems: "center",
              gap: 2,
              cursor: "grab",
              userSelect: "none",
              touchAction: "none",
            }}
            role="slider"
            aria-label="Scrub the work reel"
            aria-valuenow={
              Math.round(progress * 100)
            }
            aria-valuemin={0}
            aria-valuemax={100}
          >
            {bars.map((h, i) => {
              const played =
                i / bars.length <= progress;

              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: h,
                    background: played
                      ? "var(--signal)"
                      : "var(--line)",
                    borderRadius: 1,
                    transition:
                      "background 0.3s ease",
                  }}
                />
              );
            })}
          </div>

          <div
            className="odu-mono odu-hairline"
            style={{
              margin:
                "8px 28px 40px",
              paddingTop: 8,
              display: "flex",
              justifyContent:
                "space-between",
              fontSize: 11,
              color: "var(--tape)",
              letterSpacing: "0.08em",
            }}
          >
            <span>00:00</span>

            <span>
              DRAG TIMELINE OR REEL
            </span>

            <span>00:42</span>
          </div>

          {/* ================= REEL ================= */}

          <section
            id="work"
            style={{
              padding: "0 0 100px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 30,
              width: "100%",
            }}
          >
            {/* LEFT BUTTON */}

            <button
              onClick={previousCard}
              disabled={isAnimating}
              aria-label="Previous card"
              style={{
                background: "none",
                border: "none",
                color: "var(--paper)",
                fontSize: "3rem",
                cursor: isAnimating
                  ? "default"
                  : "pointer",
                padding: "10px",
                flexShrink: 0,
                opacity:
                  isAnimating
                    ? 0.4
                    : 1,
              }}
            >
              ←
            </button>

            {/* CARD VIEWPORT */}

            <div
              style={{
                position: "relative",
                width:
                  "min(70vw, 1000px)",
                height: 460,
                overflow: "hidden",
                borderRadius: 6,
              }}
            >
              {/* OUTGOING CARD */}

              {outgoingCard !== null && (
                <div
                  className={
                    direction === "next"
                      ? "odu-card-exit-left"
                      : "odu-card-exit-right"
                  }
                  style={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 2,
                    background:
                      REEL_ITEMS[
                        outgoingCard
                      ].hue,
                    border:
                      "1px solid var(--line)",
                    padding: 22,
                    display: "flex",
                    flexDirection:
                      "column",
                    justifyContent:
                      "space-between",
                    borderRadius: 6,
                  }}
                >
                  <div
                    className="odu-mono"
                    style={{
                      fontSize: 12,
                      color:
                        "var(--tape)",
                      letterSpacing:
                        "0.1em",
                    }}
                  >
                    {
                      REEL_ITEMS[
                        outgoingCard
                      ].code
                    }
                  </div>

                  <div>
                    <div
                      className="odu-grotesk"
                      style={{
                        fontSize: 100,
                        fontWeight: 600,
                        marginBottom: 6,
                      }}
                    >
                      {
                        REEL_ITEMS[
                          outgoingCard
                        ].client
                      }
                    </div>

                    <div
                      className="odu-mono"
                      style={{
                        fontSize: 12,
                        color:
                          "var(--tape)",
                      }}
                    >
                      {
                        REEL_ITEMS[
                          outgoingCard
                        ].role
                      }
                    </div>
                  </div>
                </div>
              )}

              {/* CURRENT / INCOMING CARD */}

              <div
                key={
                  REEL_ITEMS[currentCard]
                    .code
                }
                className={
                  isAnimating
                    ? direction === "next"
                      ? "odu-card-enter-right"
                      : "odu-card-enter-left"
                    : ""
                }
                onPointerDown={
                  onCardPointerDown
                }
                onPointerUp={
                  onCardPointerUp
                }
                onWheel={onCardWheel}
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 1,
                  background:
                    REEL_ITEMS[
                      currentCard
                    ].hue,
                  border:
                    "1px solid var(--line)",
                  padding: 22,
                  display: "flex",
                  flexDirection:
                    "column",
                  justifyContent:
                    "space-between",
                  borderRadius: 6,
                  cursor: isAnimating
                    ? "default"
                    : "grab",
                  touchAction: "pan-y",
                }}
              >
                <div
                  className="odu-mono"
                  style={{
                    fontSize: 12,
                    color:
                      "var(--tape)",
                    letterSpacing:
                      "0.1em",
                  }}
                >
                  {
                    REEL_ITEMS[
                      currentCard
                    ].code
                  }
                </div>

                <div>
                  <div
                    className="odu-grotesk"
                    style={{
                      fontSize: 100,
                      fontWeight: 600,
                      marginBottom: 6,
                    }}
                  >
                    {
                      REEL_ITEMS[
                        currentCard
                      ].client
                    }
                  </div>

                  <div
                    className="odu-mono"
                    style={{
                      fontSize: 12,
                      color:
                        "var(--tape)",
                    }}
                  >
                    {
                      REEL_ITEMS[
                        currentCard
                      ].role
                    }
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT BUTTON */}

            <button
              onClick={nextCard}
              disabled={isAnimating}
              aria-label="Next card"
              style={{
                background: "none",
                border: "none",
                color: "var(--paper)",
                fontSize: "3rem",
                cursor: isAnimating
                  ? "default"
                  : "pointer",
                padding: "10px",
                flexShrink: 0,
                opacity:
                  isAnimating
                    ? 0.4
                    : 1,
              }}
            >
              →
            </button>
          </section>

          {/* ================= MARQUEE ================= */}

          <div
            className="odu-hairline"
            style={{
              overflow: "hidden",
              padding: "6px 0",
              background: "var(--ink-2)",
            }}
          >
            <div
              className="odu-marquee-track odu-grotesk"
              style={{
                display: "flex",
                width: "max-content",
                gap: 40,
                fontSize: 20,
                fontWeight: 600,
                color: "var(--tape)",
                whiteSpace: "nowrap",
              }}
            >
              {[
                ...CLIENT_MARQUEE,
                ...CLIENT_MARQUEE,
                ...CLIENT_MARQUEE,
                ...CLIENT_MARQUEE,
                ...CLIENT_MARQUEE,
                ...CLIENT_MARQUEE,
              ].map((name, i) => (
                <a
                  key={i}
                  href="https://github.com/SriramDarla/Dayflow."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="odu-marquee-item"
                >
                  {name}

                  <span
                    style={{
                      color:
                        "var(--signal)",
                    }}
                  >
                    ●
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* ================= STUDIO ================= */}

          <section
            id="studio"
            style={{
              maxWidth: 1100,
              margin: "0 auto",
              padding:
                "110px 28px",
              display: "grid",
              gridTemplateColumns:
                "minmax(0,1fr)",
              gap: 40,
            }}
          >
            <div
              className="odu-mono"
              style={{
                fontSize: 12,
                letterSpacing:
                  "0.14em",
                color:
                  "var(--signal)",
                textTransform:
                  "uppercase",
              }}
            >
              Studio
            </div>

            <p
              className="odu-grotesk"
              style={{
                fontSize:
                  "clamp(1.4rem, 3.4vw, 2.2rem)",
                fontWeight: 500,
                lineHeight: 1.35,
                maxWidth: 780,
                margin: 0,
              }}
            >
              Dayflow is a modern Human Resource management platform built to bring people, processes, and workplace operations into one place. From employee management and everyday workflows to communication and organization, we make HR simpler, more connected, and easier to manage—so teams can spend less time navigating systems and more time moving work forward.

            </p>
          </section>

          {/* ================= CONTACT ================= */}

          <footer
            id="contact"
            className="odu-hairline"
            style={{
              padding:
                "60px 28px 80px",
              display: "flex",
              flexWrap: "wrap",
              justifyContent:
                "space-between",
              gap: 30,
            }}
          >
            <div
              className="odu-grotesk"
              style={{
                fontSize:
                  "clamp(1.6rem, 4vw, 2.6rem)",
                fontWeight: 600,
                maxWidth: 480,
              }}
            >
              Want to simplify Human Resources?
            </div>

            <div
              className="odu-mono"
              style={{
                fontSize: 13,
                color:
                  "var(--tape)",
                lineHeight: 2,
              }}
            >
              <div>
                <a
                  href="mailto:hello@odooui.studio"
                  style={{
                    color:
                      "var(--paper)",
                  }}
                >
                  hello@odooui.studio
                </a>
              </div>

              <div>INSTAGRAM</div>

              <div>VIMEO</div>
            </div>
          </footer>
        </div>
      </div>

      {/* ================= MENU DRAWER ================= */}

      <div
        onClick={() =>
          setMenuOpen(false)
        }
        style={{
          position: "fixed",
          inset: 0,
          background:
            "rgba(0,0,0,0.6)",
          backdropFilter:
            "blur(4px)",
          opacity:
            menuOpen ? 1 : 0,
          pointerEvents:
            menuOpen
              ? "auto"
              : "none",
          transition:
            "opacity 0.3s ease",
          zIndex: 40,
        }}
      />

      <div
        className="odu-mono"
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          height: "100%",
          width:
            "min(85vw, 320px)",
          background:
            "var(--ink-2)",
          borderLeft:
            "1px solid var(--line)",
          transform: menuOpen
            ? "translateX(0)"
            : "translateX(100%)",
          transition:
            "transform 0.3s ease",
          zIndex: 50,
          padding: "24px 24px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 12, borderBottom: "1px solid var(--line)" }}>
          <span style={{ fontSize: 11, letterSpacing: "0.12em", color: "var(--tape)", textTransform: "uppercase", fontWeight: 600 }}>
            Menu
          </span>
          <button
            onClick={() =>
              setMenuOpen(false)
            }
            aria-label="Close menu"
            style={{
              background: "none",
              border: "none",
              color:
                "var(--paper)",
              fontSize: 24,
              cursor: "pointer",
              padding: "0 4px",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {REEL_ITEMS.map((item, idx) => {
            const pageKey = CARD_PAGES[idx];
            const isCurrent = currentCard === idx;
            return (
              <button
                key={item.code}
                onClick={() => handleCardPageNavigation(pageKey, idx)}
                style={{
                  ...drawerLinkStyle,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  borderRadius: 6,
                  background: isCurrent ? "rgba(229,72,77,0.12)" : "var(--ink)",
                  border: isCurrent ? "1px solid var(--signal)" : "1px solid var(--line)",
                  color: isCurrent ? "#fff" : "var(--paper)",
                  transition: "all 0.15s ease",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 11, color: isCurrent ? "var(--signal)" : "var(--tape)" }}>
                    {item.code}
                  </span>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>
                    {item.client}
                  </span>
                </div>
                <span style={{ fontSize: 12, color: isCurrent ? "var(--signal)" : "var(--tape)" }}>
                  →
                </span>
              </button>
            );
          })}
        </div>

        {isLoggedIn && (
          <div style={{ marginTop: "auto", borderTop: "1px solid var(--line)", paddingTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 11, color: "var(--tape)", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Signed in as {session?.name || "User"} ({session?.role || "Employee"})
            </div>
            <button
              onClick={() => {
                setMenuOpen(false);
                handleLogout();
              }}
              style={{
                ...drawerLinkStyle,
                color: "var(--signal)",
                padding: "8px 12px",
                borderRadius: 6,
                background: "rgba(229,72,77,0.1)",
                border: "1px solid rgba(229,72,77,0.25)",
                display: "block",
                textAlign: "center",
                cursor: "pointer",
              }}
            >
              Sign Out
            </button>
          </div>
        )}
      </div>

      {/* ================= LOGIN POPUP ================= */}
      {/* Opened by tapping the first card ("01") in the reel above. */}

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* ================= LOGIN SUCCESS MESSAGE ================= */}
      {loginSuccessStage !== "hidden" && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 998,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "black",
            opacity: loginSuccessStage === "visible" ? 1 : 0,
            transition: "opacity 0.7s ease",
            pointerEvents:
              loginSuccessStage === "visible" ? "auto" : "none",
          }}
        >
          <div
            className="odu-tusker"
            style={{
              /* ↓↓↓ Change this line to resize the "Login Successful" text ↓↓↓ */
              fontSize: "clamp(4rem, 14vw, 16rem)",
              fontWeight: 800,
              lineHeight: 0.85,
              letterSpacing: "0.01em",
              textTransform: "uppercase",
              color: "#e5484d",
              textAlign: "center",
              padding: "0 24px",
            }}
          >
            Login
            <br />
            Successful
          </div>
        </div>
      )}
    </div>
  );
}