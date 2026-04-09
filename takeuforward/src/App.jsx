import React, { useState, useEffect, useRef, useCallback } from "react";

// ─── constants ───────────────────────────────────────────────────────────────

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

// Default hero images per month — REPLACE any URL below with your own image link
const DEFAULT_HERO_IMGS = [
  "https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=1000&q=70", // January
  "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1000&q=70", // February
  "https://images.unsplash.com/photo-1490750967868-88df5691cc6e?w=1000&q=70", // March
  "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1000&q=70", // April
  "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=1000&q=70", // May
  "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1000&q=70", // June
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000&q=70", // July
  "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1000&q=70", // August
  "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1000&q=70", // September
  "https://images.unsplash.com/photo-1418985991508-e47386d96a71?w=1000&q=70", // October
  "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1000&q=70", // November
  "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=1000&q=70", // December
];

// ─── helpers ──────────────────────────────────────────────────────────────────

function daysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
function firstDayOfMonth(y, m) { return new Date(y, m, 1).getDay(); }
function fmtDate(o) { return `${MONTHS[o.m].slice(0, 3)} ${o.d}`; }

// ─── particle canvas hook ─────────────────────────────────────────────────────

function useParticles(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let pts = [];
    let raf;

    function resize() {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    }

    function init() {
      resize();
      pts = Array.from({ length: 40 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.2 + 0.4,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        op: Math.random() * 0.12 + 0.03,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pts.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,107,53,${p.op})`;
        ctx.fill();
      });
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = `rgba(255,107,53,${0.05 * (1 - dist / 130)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    }

    init();
    draw();
    window.addEventListener("resize", init);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", init); };
  }, [canvasRef]);
}

// ─── Topbar ───────────────────────────────────────────────────────────────────

function Topbar() {
  const today = new Date();
  const dateStr = today.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  return (
    <div style={s.topbar}>
      <div style={s.logo}>
        <div style={s.logoMark}>tf</div>
        <span style={s.logoText}>
          take<span style={{ color: "#ff6b35" }}>U</span>forward
        </span>
      </div>
      <div style={s.topRight}>
        <div style={{ ...s.pill, ...s.pillGreen }}>
          <span style={s.greenDot} /> DSA Sheet
        </div>
        <div style={s.pill}>{dateStr}</div>
      </div>
    </div>
  );
}

// ─── Image URL Manager Modal ──────────────────────────────────────────────────

function ImageManagerModal({ month, year, heroImgs, onSave, onClose }) {
  const [urls, setUrls] = useState([...heroImgs]);
  const [activeTab, setActiveTab] = useState(month);
  const [previewError, setPreviewError] = useState(false);

  const handleChange = (idx, val) => {
    const updated = [...urls];
    updated[idx] = val;
    setUrls(updated);
    if (idx === activeTab) setPreviewError(false);
  };

  return (
    <div style={s.modalOverlay} onClick={onClose}>
      <div style={s.modal} onClick={(e) => e.stopPropagation()}>
        <div style={s.modalHeader}>
          <div style={s.modalTitle}>🖼 Manage Hero Images</div>
          <button style={s.modalClose} onClick={onClose}>✕</button>
        </div>

        <div style={s.modalBody}>
          {/* Month tabs */}
          <div style={s.monthTabs}>
            {MONTHS.map((m, i) => (
              <button
                key={i}
                style={{
                  ...s.monthTab,
                  ...(activeTab === i ? s.monthTabOn : {}),
                }}
                onClick={() => { setActiveTab(i); setPreviewError(false); }}
              >
                {m.slice(0, 3)}
              </button>
            ))}
          </div>

          {/* Preview */}
          <div style={s.previewBox}>
            {!previewError && urls[activeTab] ? (
              <img
                src={urls[activeTab]}
                alt="preview"
                style={s.previewImg}
                onError={() => setPreviewError(true)}
              />
            ) : (
              <div style={s.previewPlaceholder}>
                {previewError ? "❌ Image failed to load" : "No URL set"}
              </div>
            )}
          </div>

          {/* URL input */}
          <div style={s.urlRow}>
            <div style={s.urlLabel}>Image URL for <strong style={{ color: "#ff6b35" }}>{MONTHS[activeTab]}</strong></div>
            <input
              style={s.urlInput}
              type="text"
              placeholder="https://example.com/your-image.jpg"
              value={urls[activeTab]}
              onChange={(e) => handleChange(activeTab, e.target.value)}
              onFocus={() => setPreviewError(false)}
            />
            <div style={s.urlHint}>
              💡 Tip: Use Unsplash, Imgur, or any direct image link (ends in .jpg/.png/.webp)
            </div>
          </div>
        </div>

        <div style={s.modalFooter}>
          <button style={s.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={s.applyBtn} onClick={() => onSave(urls)}>
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── HeroSection ──────────────────────────────────────────────────────────────

function HeroSection({ month, year, onPrev, onNext, heroImg, onOpenImageManager }) {
  const pct = ((month + 1) / 12) * 100;
  return (
    <>
      <div style={s.binding} />
      <div style={s.hero}>
        <img src={heroImg} alt={MONTHS[month]} style={s.heroImg} />
        <div style={s.heroGradient} />
        <div style={s.heroBottom} />
        <div style={s.heroContent}>
          <div style={s.heroTopRow}>
            <div style={s.streakBadge}>
              <div style={s.streakDot} />
              <span style={s.streakTxt}>Keep the streak alive</span>
            </div>
            {/* Image manager button */}
            <button style={s.imgMgrBtn} onClick={onOpenImageManager} title="Change hero images">
              🖼 Change Images
            </button>
          </div>
          <div style={s.heroBottomRow}>
            <div>
              <div style={s.monthPre}>Calendar</div>
              <div style={s.monthName}>{MONTHS[month]}</div>
              <div style={s.monthYear}>{year}</div>
            </div>
            <div style={s.navRow}>
              <button style={s.nbtn} onClick={onPrev}>‹</button>
              <button style={s.nbtn} onClick={onNext}>›</button>
            </div>
          </div>
        </div>
      </div>
      <div style={s.progressBar}>
        <div style={{ ...s.progressFill, width: `${pct}%` }} />
      </div>
    </>
  );
}

// ─── StatsRow ─────────────────────────────────────────────────────────────────

function StatsRow({ month, year, notesCount }) {
  const dm = daysInMonth(year, month);
  return (
    <div style={s.statsRow}>
      {[
        { val: dm, label: "Days", color: "#ff6b35" },
        { val: `${month + 1}/12`, label: "Month", color: "#4f8ef7" },
        { val: notesCount, label: "Notes", color: "#3dd68c" },
      ].map(({ val, label, color }) => (
        <div key={label} style={s.stat}>
          <div style={{ ...s.statVal, color }}>{val}</div>
          <div style={s.statLbl}>{label}</div>
        </div>
      ))}
    </div>
  );
}

// ─── RangeInfo ────────────────────────────────────────────────────────────────

function RangeInfo({ rs, re }) {
  if (!rs) return null;
  return (
    <div style={s.rangeInfoRow}>
      <div style={s.rangeChip}>
        <div style={s.rangeDot} />
        {fmtDate(rs)}
      </div>
      <span style={s.rangeArrow}>→</span>
      {re ? (
        <div style={{ ...s.rangeChip, ...s.rangeChipBlue }}>
          <div style={{ ...s.rangeDot, background: "#4f8ef7" }} />
          {fmtDate(re)}
        </div>
      ) : (
        <span style={s.pickEnd}>pick end date</span>
      )}
    </div>
  );
}

// ─── CalGrid ──────────────────────────────────────────────────────────────────

function CalGrid({ month, year, rs, re, onDayClick }) {
  const [hov, setHov] = useState(null);
  const today = new Date();
  const fd = firstDayOfMonth(year, month);
  const dm = daysInMonth(year, month);

  function inRange(d) {
    if (!rs) return false;
    const nd = new Date(year, month, d);
    const start = new Date(rs.y, rs.m, rs.d);
    const end = re
      ? new Date(re.y, re.m, re.d)
      : hov ? new Date(year, month, hov) : null;
    return end && nd > start && nd < end;
  }

  const cells = [];
  for (let i = 0; i < fd; i++) cells.push(null);
  for (let d = 1; d <= dm; d++) cells.push(d);

  return (
    <>
      <div style={s.dhdrs}>
        {DAYS.map((d) => <div key={d} style={s.dhdr}>{d}</div>)}
      </div>
      <div style={s.dgrid}>
        {cells.map((day, i) => {
          if (!day) return <div key={i} style={{ aspectRatio: "1" }} />;
          const isT = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
          const isRS = rs && rs.y === year && rs.m === month && rs.d === day;
          const isRE = re && re.y === year && re.m === month && re.d === day;
          const inR = inRange(day) && !isRS && !isRE;
          const isHov = hov === day && !isRS && !isRE;

          let cellStyle = { ...s.day };
          if (isT && !isRS && !isRE) cellStyle = { ...cellStyle, ...s.dayToday };
          if (isRS) cellStyle = { ...cellStyle, ...s.dayRS };
          else if (isRE) cellStyle = { ...cellStyle, ...s.dayRE };
          else if (inR) cellStyle = { ...cellStyle, ...s.dayIR };
          else if (isHov) cellStyle = { ...cellStyle, ...s.dayHov };

          return (
            <div
              key={i}
              style={cellStyle}
              onClick={() => onDayClick(day)}
              onMouseEnter={() => setHov(day)}
              onMouseLeave={() => setHov(null)}
            >
              {day}
              {isT && !isRS && !isRE && <span style={s.todayDot} />}
            </div>
          );
        })}
      </div>
      <div style={s.legend}>
        {[
          { color: "#ff6b35", label: "Start date" },
          { color: "#4f8ef7", label: "End date" },
          { color: "rgba(255,107,53,0.15)", label: "In range" },
          { color: "rgba(255,107,53,0.2)", label: "Today", border: "1px solid #ff6b35" },
        ].map(({ color, label, border }) => (
          <div key={label} style={s.li}>
            <div style={{ ...s.ld, background: color, border: border || "none" }} />
            {label}
          </div>
        ))}
      </div>
    </>
  );
}

// ─── NotesPanel ───────────────────────────────────────────────────────────────

function NotesPanel({ month, rs, re, notes, onSave, onDelete, activeKey, setActiveKey }) {
  const [input, setInput] = useState(notes[activeKey] || "");

  useEffect(() => {
    setInput(notes[activeKey] || "");
  }, [activeKey, notes]);

  const savedKeys = Object.keys(notes);

  let placeholder = `Notes for ${MONTHS[month]}…`;
  if (rs && re) placeholder = `${fmtDate(rs)} → ${fmtDate(re)}`;
  else if (rs) placeholder = `Notes for ${fmtDate(rs)}…`;

  const generalKey = "general";
  const rangeKey = re
    ? `rng-${rs?.y}-${rs?.m}-${rs?.d}:${re.y}-${re.m}-${re.d}`
    : rs ? `${rs.y}-${rs.m}-${rs.d}` : null;

  return (
    <div style={s.notesPanel}>
      <div style={s.notesHead}>
        <div style={s.notesTitle}>Notes</div>
        <div style={s.notesCount}>{savedKeys.length}</div>
      </div>

      <div style={s.tabs}>
        {[
          { k: generalKey, label: "General" },
          ...(rs ? [{ k: rangeKey, label: re ? "Range" : "Date" }] : []),
        ].map(({ k, label }) => (
          <button
            key={k}
            style={{ ...s.tab, ...(activeKey === k ? s.tabOn : {}) }}
            onClick={() => setActiveKey(k)}
          >
            {label}
          </button>
        ))}
      </div>

      <textarea
        style={s.textarea}
        rows={6}
        placeholder={placeholder}
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      <button style={s.saveBtn} onClick={() => onSave(activeKey, input)}>
        Save note
      </button>

      {savedKeys.length > 0 && (
        <>
          <div style={s.savedLabel}>Saved notes</div>
          <div style={s.savedList}>
            {savedKeys.map((k) => (
              <div
                key={k}
                style={{
                  ...s.savedItem,
                  borderColor: activeKey === k ? "rgba(255,107,53,.3)" : "transparent",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div
                    style={{ flex: 1, cursor: "pointer" }}
                    onClick={() => setActiveKey(k)}
                  >
                    <div style={s.savedKey}>
                      {k === "general"
                        ? `General · ${MONTHS[month]}`
                        : k
                            .replace("rng-", "")
                            .replace(":", " → ")
                            .replace(/-(\d+)-(\d+)-(\d+)/g, (_, y, m, d) => `${MONTHS[+m].slice(0, 3)} ${d}`)
                      }
                    </div>
                    <div>{notes[k].slice(0, 52)}{notes[k].length > 52 ? "…" : ""}</div>
                  </div>
                  <button
                    style={s.deleteBtn}
                    onClick={() => onDelete(k)}
                    title="Delete note"
                  >✕</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function WallCalendar() {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());
  const [rs, setRs] = useState(null);
  const [re, setRe] = useState(null);
  const [notes, setNotes] = useState({});
  const [activeKey, setActiveKey] = useState("general");
  const [heroImgs, setHeroImgs] = useState([...DEFAULT_HERO_IMGS]);
  const [showImgManager, setShowImgManager] = useState(false);
  const canvasRef = useRef(null);

  useParticles(canvasRef);

  const nav = (dir) => {
    let m = month + dir, y = year;
    if (m > 11) { m = 0; y++; }
    if (m < 0) { m = 11; y--; }
    setMonth(m); setYear(y);
    setRs(null); setRe(null); setActiveKey("general");
  };

  const handleDayClick = useCallback(
    (day) => {
      if (!rs || (rs && re)) {
        setRs({ y: year, m: month, d: day });
        setRe(null);
        setActiveKey(`${year}-${month}-${day}`);
      } else {
        const start = new Date(rs.y, rs.m, rs.d);
        const nd = new Date(year, month, day);
        if (nd < start) {
          setRs({ y: year, m: month, d: day });
          setRe(null);
          setActiveKey(`${year}-${month}-${day}`);
        } else {
          setRe({ y: year, m: month, d: day });
          setActiveKey(`rng-${rs.y}-${rs.m}-${rs.d}:${year}-${month}-${day}`);
        }
      }
    },
    [rs, re, year, month]
  );

  const handleSave = (key, value) => {
    if (value.trim()) setNotes((prev) => ({ ...prev, [key]: value.trim() }));
  };

  const handleDelete = (key) => {
    setNotes((prev) => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });
    setActiveKey("general");
  };

  const handleSaveImages = (newUrls) => {
    setHeroImgs(newUrls);
    setShowImgManager(false);
  };

  const selDays =
    rs && re
      ? Math.round((new Date(re.y, re.m, re.d) - new Date(rs.y, rs.m, rs.d)) / 86400000) + 1
      : null;

  return (
    <div style={s.page}>
      <canvas ref={canvasRef} style={s.canvas} />

      <Topbar />

      <div style={s.card}>
        <HeroSection
          month={month}
          year={year}
          onPrev={() => nav(-1)}
          onNext={() => nav(1)}
          heroImg={heroImgs[month]}
          onOpenImageManager={() => setShowImgManager(true)}
        />

        <div style={s.bodyRow}>
          <div style={s.calPanel}>
            <StatsRow month={month} year={year} notesCount={Object.keys(notes).length} />
            <RangeInfo rs={rs} re={re} />
            <CalGrid month={month} year={year} rs={rs} re={re} onDayClick={handleDayClick} />
          </div>

          <NotesPanel
            month={month}
            rs={rs}
            re={re}
            notes={notes}
            onSave={handleSave}
            onDelete={handleDelete}
            activeKey={activeKey}
            setActiveKey={setActiveKey}
          />
        </div>
      </div>

      <div style={s.footerBar}>
        <div style={s.footerTip}>
          Click a date to start range &nbsp;
          <span style={s.kbd}>click</span>
          &nbsp; then pick end
        </div>
        {selDays && (
          <div style={s.footerTip}>
            {selDays} day{selDays > 1 ? "s" : ""} selected
          </div>
        )}
      </div>

      {showImgManager && (
        <ImageManagerModal
          month={month}
          year={year}
          heroImgs={heroImgs}
          onSave={handleSaveImages}
          onClose={() => setShowImgManager(false)}
        />
      )}
    </div>
  );
}

// ─── design tokens ────────────────────────────────────────────────────────────

const V = {
  bg: "#0a0a0f",
  surface: "#111118",
  surface2: "#1a1a24",
  border: "rgba(255,255,255,0.06)",
  border2: "rgba(255,255,255,0.1)",
  text: "#f0f0f0",
  text2: "#9090a8",
  text3: "#606075",
  accent: "#ff6b35",
  accent2: "#ff8c5a",
  blue: "#4f8ef7",
  green: "#3dd68c",
};

// ─── styles ───────────────────────────────────────────────────────────────────

const s = {
  page: {
    position: "relative",
    minHeight: "100vh",
    background: V.bg,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "28px 16px 40px",
    overflow: "hidden",
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
  },
  canvas: {
    position: "absolute",
    top: 0, left: 0,
    width: "100%", height: "100%",
    pointerEvents: "none",
    zIndex: 0,
  },
  topbar: {
    position: "relative",
    zIndex: 2,
    width: "100%",
    maxWidth: 900,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },
  logo: { display: "flex", alignItems: "center", gap: 10 },
  logoMark: {
    width: 32, height: 32,
    borderRadius: 8,
    background: V.accent,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 14, fontWeight: 700,
    color: "#fff",
    letterSpacing: -1,
  },
  logoText: {
    fontSize: "1rem", fontWeight: 700,
    color: V.text, letterSpacing: -0.3,
  },
  topRight: { display: "flex", alignItems: "center", gap: 8 },
  pill: {
    background: V.surface2,
    border: `0.5px solid ${V.border2}`,
    borderRadius: 20,
    padding: "5px 12px",
    fontSize: "0.68rem",
    color: V.text2,
    letterSpacing: 0.5,
    fontWeight: 500,
    display: "flex", alignItems: "center", gap: 5,
  },
  pillGreen: {
    background: "rgba(61,214,140,0.08)",
    borderColor: "rgba(61,214,140,0.2)",
    color: V.green,
  },
  greenDot: {
    display: "inline-block",
    width: 6, height: 6,
    borderRadius: "50%",
    background: V.green,
  },
  card: {
    position: "relative",
    zIndex: 2,
    width: "100%",
    maxWidth: 900,
    background: V.surface,
    border: `0.5px solid ${V.border2}`,
    borderRadius: 20,
    overflow: "hidden",
  },
  binding: {
    height: 12,
    background: `repeating-linear-gradient(90deg, ${V.surface2} 0, ${V.surface2} 28px, rgba(255,255,255,0.05) 28px, rgba(255,255,255,0.05) 30px)`,
    borderBottom: `0.5px solid ${V.border}`,
  },
  hero: { position: "relative", height: 220, overflow: "hidden" },
  heroImg: {
    width: "100%", height: "100%",
    objectFit: "cover", display: "block",
    opacity: 0.55, filter: "saturate(0.7)",
    transition: "opacity .6s, transform .6s",
  },
  heroGradient: {
    position: "absolute", inset: 0,
    background: "linear-gradient(135deg, rgba(10,10,15,.8) 0%, transparent 60%, rgba(10,10,15,.6) 100%)",
    pointerEvents: "none",
  },
  heroBottom: {
    position: "absolute", bottom: 0, left: 0, right: 0, height: 120,
    background: `linear-gradient(transparent, ${V.surface})`,
    pointerEvents: "none",
  },
  heroContent: {
    position: "absolute", inset: 0,
    padding: "20px 24px",
    display: "flex", flexDirection: "column", justifyContent: "space-between",
  },
  heroTopRow: { display: "flex", alignItems: "flex-start", justifyContent: "space-between" },
  streakBadge: {
    background: "rgba(255,107,53,.12)",
    border: "0.5px solid rgba(255,107,53,.3)",
    borderRadius: 8, padding: "6px 12px",
    display: "flex", alignItems: "center", gap: 6,
  },
  streakDot: {
    width: 6, height: 6, borderRadius: "50%",
    background: V.accent,
  },
  streakTxt: {
    fontSize: ".65rem", color: V.accent,
    letterSpacing: .5, fontWeight: 500,
    textTransform: "uppercase",
  },
  imgMgrBtn: {
    background: "rgba(255,255,255,.08)",
    border: "0.5px solid rgba(255,255,255,.15)",
    borderRadius: 8, padding: "6px 12px",
    color: "rgba(255,255,255,.75)",
    fontSize: ".65rem", cursor: "pointer",
    fontWeight: 500, letterSpacing: .3,
    transition: "all .2s",
  },
  heroBottomRow: { display: "flex", alignItems: "flex-end", justifyContent: "space-between" },
  monthPre: {
    fontSize: ".62rem", letterSpacing: 3,
    textTransform: "uppercase", color: "rgba(255,255,255,.4)",
    marginBottom: 4,
  },
  monthName: {
    fontSize: "2.6rem", fontWeight: 700,
    color: "#fff", letterSpacing: -2, lineHeight: 1,
    textShadow: "0 2px 20px rgba(0,0,0,.5)",
  },
  monthYear: {
    fontSize: ".8rem", fontWeight: 400,
    color: "rgba(255,255,255,.4)", letterSpacing: 1, marginTop: 2,
  },
  navRow: { display: "flex", gap: 6, alignItems: "center" },
  nbtn: {
    width: 34, height: 34, borderRadius: 10,
    background: "rgba(255,255,255,.08)",
    border: "0.5px solid rgba(255,255,255,.12)",
    color: "rgba(255,255,255,.8)",
    cursor: "pointer", fontSize: "1rem",
    display: "flex", alignItems: "center", justifyContent: "center",
    transition: "all .2s",
  },
  progressBar: { height: 2, background: V.border },
  progressFill: {
    height: "100%",
    background: `linear-gradient(90deg, ${V.accent}, ${V.blue})`,
    transition: "width .5s cubic-bezier(.4,0,.2,1)",
  },
  bodyRow: { display: "flex", flexWrap: "wrap" },
  calPanel: { flex: "1 1 300px", padding: "20px 22px 24px", minWidth: 0 },
  statsRow: { display: "flex", gap: 8, marginBottom: 16 },
  stat: {
    flex: 1, background: V.surface2,
    border: `0.5px solid ${V.border}`,
    borderRadius: 10, padding: "8px 10px",
  },
  statVal: {
    fontSize: "1.1rem", fontWeight: 600,
    color: V.text, lineHeight: 1,
  },
  statLbl: {
    fontSize: ".6rem", color: V.text3,
    letterSpacing: .5, textTransform: "uppercase", marginTop: 3,
  },
  rangeInfoRow: {
    display: "flex", alignItems: "center",
    gap: 6, flexWrap: "wrap", marginBottom: 12,
  },
  rangeChip: {
    background: "rgba(255,107,53,.08)",
    border: "0.5px solid rgba(255,107,53,.2)",
    borderRadius: 8, padding: "5px 10px",
    display: "flex", alignItems: "center", gap: 6,
    fontSize: ".68rem", color: V.accent, fontWeight: 500,
  },
  rangeChipBlue: {
    background: "rgba(79,142,247,.08)",
    borderColor: "rgba(79,142,247,.2)",
    color: V.blue,
  },
  rangeDot: { width: 5, height: 5, borderRadius: "50%", background: V.accent },
  rangeArrow: { color: V.text3, margin: "0 2px", fontSize: ".75rem" },
  pickEnd: { fontSize: ".68rem", color: V.text3 },
  dhdrs: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2, marginBottom: 6 },
  dhdr: {
    textAlign: "center",
    fontSize: ".58rem", fontWeight: 600,
    letterSpacing: "1.5px", textTransform: "uppercase",
    color: V.text3, padding: "5px 0",
  },
  dgrid: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 3 },
  day: {
    aspectRatio: "1",
    display: "flex", alignItems: "center", justifyContent: "center",
    borderRadius: 9, cursor: "pointer",
    fontSize: ".78rem", fontWeight: 400,
    color: V.text2, transition: "all .15s",
    position: "relative", userSelect: "none",
  },
  dayHov: { background: V.surface2, color: V.text, transform: "scale(1.08)" },
  dayToday: { color: V.accent, fontWeight: 600, background: "rgba(255,107,53,.08)" },
  dayRS: {
    background: V.accent,
    color: "#fff", fontWeight: 600,
    borderRadius: 9, transform: "scale(1.08)",
    boxShadow: "0 0 14px rgba(255,107,53,.35)",
  },
  dayRE: {
    background: V.blue,
    color: "#fff", fontWeight: 600,
    borderRadius: 9, transform: "scale(1.08)",
    boxShadow: "0 0 14px rgba(79,142,247,.35)",
  },
  dayIR: {
    background: "rgba(255,107,53,.07)",
    borderRadius: 0, color: "rgba(240,240,240,.7)",
  },
  todayDot: {
    position: "absolute", bottom: 4,
    width: 3, height: 3,
    borderRadius: "50%", background: V.accent,
  },
  legend: {
    display: "flex", gap: 12, marginTop: 14,
    flexWrap: "wrap", paddingTop: 12,
    borderTop: `0.5px solid ${V.border}`,
  },
  li: { display: "flex", alignItems: "center", gap: 5, fontSize: ".62rem", color: V.text3, letterSpacing: .3 },
  ld: { width: 10, height: 10, borderRadius: 3 },
  notesPanel: {
    flex: "0 0 230px",
    borderLeft: `0.5px solid ${V.border}`,
    padding: "20px 16px 24px",
    display: "flex", flexDirection: "column", gap: 10,
  },
  notesHead: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  notesTitle: { fontSize: "1rem", fontWeight: 600, color: V.text, letterSpacing: -.3 },
  notesCount: {
    background: V.surface2, border: `0.5px solid ${V.border}`,
    borderRadius: 20, padding: "2px 8px",
    fontSize: ".62rem", color: V.text3,
  },
  tabs: { display: "flex", gap: 4 },
  tab: {
    fontSize: ".62rem", letterSpacing: .5,
    textTransform: "uppercase",
    padding: "5px 11px", borderRadius: 7,
    cursor: "pointer", border: `0.5px solid ${V.border}`,
    color: V.text3, background: "transparent",
    transition: "all .2s", fontWeight: 500,
  },
  tabOn: { background: V.accent, color: "#fff", borderColor: V.accent },
  textarea: {
    width: "100%", background: V.surface2,
    border: `0.5px solid ${V.border}`,
    borderRadius: 10, color: V.text,
    fontSize: ".78rem", padding: "10px 12px",
    resize: "none", outline: "none",
    transition: "border-color .2s", lineHeight: 1.6,
    fontFamily: "inherit", boxSizing: "border-box",
  },
  saveBtn: {
    background: V.accent, color: "#fff",
    border: "none", borderRadius: 8,
    padding: "8px 16px", fontWeight: 600,
    fontSize: ".72rem", cursor: "pointer",
    transition: "all .2s", alignSelf: "flex-start",
    letterSpacing: .3,
  },
  savedLabel: {
    fontSize: ".58rem", letterSpacing: 2,
    textTransform: "uppercase", color: V.text3, marginTop: 2,
  },
  savedList: { display: "flex", flexDirection: "column", gap: 4, overflowY: "auto", maxHeight: 120 },
  savedItem: {
    background: V.surface2, borderRadius: 8,
    padding: "8px 10px", fontSize: ".72rem",
    color: V.text2, lineHeight: 1.5,
    border: "0.5px solid transparent", transition: "all .2s",
  },
  savedKey: { fontSize: ".58rem", color: V.text3, marginBottom: 2, letterSpacing: .3 },
  deleteBtn: {
    background: "transparent", border: "none",
    color: V.text3, cursor: "pointer",
    fontSize: ".65rem", padding: "2px 4px",
    borderRadius: 4, flexShrink: 0,
    lineHeight: 1,
  },
  footerBar: {
    position: "relative", zIndex: 2,
    width: "100%", maxWidth: 900,
    marginTop: 16,
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "0 4px",
  },
  footerTip: {
    fontSize: ".65rem", color: V.text3,
    display: "flex", alignItems: "center", gap: 6,
  },
  kbd: {
    background: V.surface2, border: `0.5px solid ${V.border2}`,
    borderRadius: 4, padding: "2px 6px",
    fontSize: ".6rem", color: V.text2,
  },

  // ── Modal styles ──
  modalOverlay: {
    position: "fixed", inset: 0,
    background: "rgba(0,0,0,.75)",
    backdropFilter: "blur(6px)",
    display: "flex", alignItems: "center", justifyContent: "center",
    zIndex: 100,
    padding: 16,
  },
  modal: {
    background: V.surface,
    border: `0.5px solid ${V.border2}`,
    borderRadius: 16,
    width: "100%", maxWidth: 560,
    display: "flex", flexDirection: "column",
    overflow: "hidden",
    boxShadow: "0 24px 80px rgba(0,0,0,.6)",
  },
  modalHeader: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "18px 20px",
    borderBottom: `0.5px solid ${V.border}`,
  },
  modalTitle: { fontSize: "1rem", fontWeight: 600, color: V.text },
  modalClose: {
    background: "transparent", border: "none",
    color: V.text3, cursor: "pointer",
    fontSize: "1rem", borderRadius: 6, padding: "2px 6px",
  },
  modalBody: { padding: "20px", display: "flex", flexDirection: "column", gap: 16 },
  monthTabs: {
    display: "flex", flexWrap: "wrap", gap: 4,
  },
  monthTab: {
    fontSize: ".62rem", letterSpacing: .5,
    padding: "5px 10px", borderRadius: 7,
    cursor: "pointer", border: `0.5px solid ${V.border}`,
    color: V.text3, background: "transparent",
    fontWeight: 500, transition: "all .15s",
  },
  monthTabOn: {
    background: V.accent, color: "#fff", borderColor: V.accent,
  },
  previewBox: {
    width: "100%", height: 140,
    borderRadius: 10, overflow: "hidden",
    background: V.surface2,
    border: `0.5px solid ${V.border}`,
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  previewImg: {
    width: "100%", height: "100%", objectFit: "cover",
  },
  previewPlaceholder: {
    color: V.text3, fontSize: ".75rem",
  },
  urlRow: { display: "flex", flexDirection: "column", gap: 6 },
  urlLabel: { fontSize: ".72rem", color: V.text2 },
  urlInput: {
    background: V.surface2,
    border: `0.5px solid ${V.border2}`,
    borderRadius: 8, color: V.text,
    fontSize: ".78rem", padding: "10px 12px",
    outline: "none", fontFamily: "inherit",
    width: "100%", boxSizing: "border-box",
  },
  urlHint: {
    fontSize: ".62rem", color: V.text3, lineHeight: 1.5,
  },
  modalFooter: {
    display: "flex", gap: 8, justifyContent: "flex-end",
    padding: "14px 20px",
    borderTop: `0.5px solid ${V.border}`,
  },
  cancelBtn: {
    background: V.surface2, border: `0.5px solid ${V.border}`,
    borderRadius: 8, color: V.text2,
    padding: "8px 16px", cursor: "pointer",
    fontSize: ".75rem", fontWeight: 500,
  },
  applyBtn: {
    background: V.accent, border: "none",
    borderRadius: 8, color: "#fff",
    padding: "8px 20px", cursor: "pointer",
    fontSize: ".75rem", fontWeight: 600,
    letterSpacing: .3,
  },
};