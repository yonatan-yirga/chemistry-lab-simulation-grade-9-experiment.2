// components/VideoGuideContainer.js
// Guidance avatar — fixed position, no arrow, stable even when panel scrolls.
// Panel steps  → fixed to the RIGHT edge of the left panel column, vertically
//                centered on the target section row (equipment or solutions).
// Workspace steps → positioned next to the actual workbench item using its
//                   absolute offset inside the workbench rect.
import { useEffect, useRef, useState, useCallback } from 'react';
import { useAvatarGuidance } from '../app/context/AvatarGuidanceContext';

const AVATAR_SIZE = 88; // px

// ── inject CSS once ──────────────────────────────────────────────────────────
const STYLES = `
  @keyframes vgFadeIn {
    from { opacity:0; transform:scale(0.65); }
    to   { opacity:1; transform:scale(1);    }
  }
  @keyframes vgTargetPulse {
    0%,100% { box-shadow:0 0 0 0   rgba(37,99,235,0.5); outline-color:rgba(37,99,235,0.85); }
    50%      { box-shadow:0 0 0 7px rgba(37,99,235,0);   outline-color:rgba(37,99,235,1);    }
  }
  .vg-target-active {
    outline: 2.5px solid rgba(37,99,235,0.85) !important;
    border-radius: 10px !important;
    animation: vgTargetPulse 1.3s ease-in-out infinite !important;
    position: relative;
    z-index: 5;
  }
  .vg-avatar-wrap {
    animation: vgFadeIn 0.28s cubic-bezier(0.34,1.56,0.64,1) both;
  }
`;
let _stylesInjected = false;
function injectStyles() {
  if (_stylesInjected) return;
  _stylesInjected = true;
  const s = document.createElement('style');
  s.textContent = STYLES;
  document.head.appendChild(s);
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(v, hi)); }

// ── DOM helpers ──────────────────────────────────────────────────────────────

/** The workbench drop zone inside ChlorousAcidComponents */
function getWorkbenchEl() {
  return document.querySelector('[data-workbench="true"]');
}

/**
 * The left-panel column wrapper.
 * In App.js layout the ChemicalsAndToolsPanel is in the first grid column.
 * We identify it by the panel's own root div which has the rounded-xl class
 * and is the parent of [data-section] elements.
 */
function getLeftPanelEl() {
  const sectionEl = document.querySelector('[data-section="equipment"]') ||
                    document.querySelector('[data-section="solutions"]');
  if (!sectionEl) return null;
  // Walk up to find the panel root (the grid cell div)
  let el = sectionEl.parentElement;
  while (el && el !== document.body) {
    // The grid cell wrapper is the direct child of <main>
    if (el.parentElement && el.parentElement.tagName === 'MAIN') return el;
    el = el.parentElement;
  }
  return sectionEl.closest('.rounded-xl') || null;
}

/** Get the bounding rect of the section row (equipment or solutions) */
function getSectionRect(section) {
  const el = document.querySelector(`[data-section="${section}"]`);
  return el ? el.getBoundingClientRect() : null;
}

// ── component ────────────────────────────────────────────────────────────────
export default function VideoGuideContainer() {
  const { guidance } = useAvatarGuidance();
  const { targetItemType, section, phase } = guidance;

  const [pos,      setPos]      = useState(null);   // { top, left } viewport px
  const [videoSrc, setVideoSrc] = useState('/assets/animations/right.mp4');

  const videoRef    = useRef(null);
  const prevTarget  = useRef(null);
  const rafRef      = useRef(null);
  const debounceRef = useRef(null);

  injectStyles();

  // ── core positioning ───────────────────────────────────────────────────────
  const reposition = useCallback(() => {
    if (phase === 'none') { setPos(null); return; }

    // ── PANEL steps ────────────────────────────────────────────────────────
    // Avatar is FIXED to the right edge of the left panel, vertically centred
    // on the target section row.  It never follows the horizontal scroll of
    // the panel's item list — it just knows which row (equipment / solutions).
    if (phase === 'panel') {
      const panelEl = getLeftPanelEl();
      const sectionRect = getSectionRect(section);

      if (panelEl && sectionRect) {
        const panelRect = panelEl.getBoundingClientRect();

        // Fixed X: just to the right of the left panel column
        const left = panelRect.right + 6;

        // Fixed Y: centre of the section row, clamped to viewport
        const sectionMidY = sectionRect.top + sectionRect.height / 2;
        const top = clamp(
          sectionMidY - AVATAR_SIZE / 2,
          panelRect.top  + 4,
          panelRect.bottom - AVATAR_SIZE - 4
        );

        setPos({ top, left });
        // Avatar is to the RIGHT of the panel → play left.mp4 (points left)
        setVideoSrc('/assets/animations/left.mp4');
        return;
      }

      // Fallback: use section row alone
      if (sectionRect) {
        setPos({
          top:  clamp(sectionRect.top + sectionRect.height / 2 - AVATAR_SIZE / 2, 4, window.innerHeight - AVATAR_SIZE - 4),
          left: clamp(sectionRect.right + 6, 4, window.innerWidth - AVATAR_SIZE - 4),
        });
        setVideoSrc('/assets/animations/left.mp4');
        return;
      }

      setPos(null);
      return;
    }

    // ── WORKSPACE & CONNECT steps ──────────────────────────────────────────
    // The workbench has overflow:hidden + position:relative.
    // WorkbenchItem elements have position:absolute with left/top = item.x/y
    // inside the workbench. Their getBoundingClientRect() gives viewport coords
    // correctly as long as they aren't clipped by overflow:hidden.
    // We compute position from wbRect + item's offsetLeft/offsetTop to be safe.
    const wbEl = getWorkbenchEl();
    if (!wbEl) { setPos(null); return; }
    const wbRect = wbEl.getBoundingClientRect();

    // Determine which workbench item to anchor to
    let anchorType = null;
    if (phase === 'workspace') {
      // For cleaning steps, anchor to sandpaper or the rod/key being cleaned
      // For drag-into-beaker steps, anchor to the rod or key
      anchorType = targetItemType; // set by ChlorousAcidComponents guidance effect
    } else if (phase === 'connect') {
      anchorType = 'battery';
    }

    if (anchorType) {
      const itemEl = wbEl.querySelector(`[data-wbitem="${anchorType}"]`);
      if (itemEl) {
        let itemViewportLeft, itemViewportTop, iWidth, iHeight;
        if (itemEl.offsetLeft !== undefined && !isNaN(itemEl.offsetLeft) && !(itemEl instanceof SVGElement)) {
          const iLeft   = itemEl.offsetLeft;
          const iTop    = itemEl.offsetTop;
          iWidth  = itemEl.offsetWidth;
          iHeight = itemEl.offsetHeight;
          itemViewportLeft = wbRect.left + iLeft;
          itemViewportTop  = wbRect.top  + iTop;
        } else {
          const itemRect = itemEl.getBoundingClientRect();
          iWidth = itemRect.width;
          iHeight = itemRect.height;
          itemViewportLeft = itemRect.left;
          itemViewportTop  = itemRect.top;
        }

        // Try placing avatar to the right of the item first
        let left = itemViewportLeft + iWidth + 12;
        let top  = itemViewportTop + iHeight / 2 - AVATAR_SIZE / 2;

        let vid = '/assets/animations/left.mp4'; // avatar right of item → points left

        // If overflows right edge of workbench, go to the left of the item instead
        if (left + AVATAR_SIZE > wbRect.right - 4) {
          left = itemViewportLeft - AVATAR_SIZE - 12;
          vid  = '/assets/animations/right.mp4';
        }

        setPos({
          top:  clamp(top,  wbRect.top  + 4, wbRect.bottom - AVATAR_SIZE - 4),
          left: clamp(left, wbRect.left + 4, wbRect.right  - AVATAR_SIZE - 4),
        });
        setVideoSrc(vid);
        return;
      }
    }

    // No specific item found → sit at top-right corner of workbench
    setPos({
      top:  wbRect.top  + 12,
      left: wbRect.right - AVATAR_SIZE - 12,
    });
    setVideoSrc('/assets/animations/left.mp4');
  }, [phase, section, targetItemType]);

  // ── highlight panel target item ────────────────────────────────────────────
  useEffect(() => {
    if (prevTarget.current) {
      prevTarget.current.classList.remove('vg-target-active');
      prevTarget.current = null;
    }
    if (!targetItemType || phase === 'none') return;
    const el = document.querySelector(`[data-item="${targetItemType}"]`);
    if (el) {
      el.classList.add('vg-target-active');
      prevTarget.current = el;
    }
    return () => {
      if (prevTarget.current) {
        prevTarget.current.classList.remove('vg-target-active');
        prevTarget.current = null;
      }
    };
  }, [targetItemType, phase]);

  // ── reposition when guidance changes ──────────────────────────────────────
  useEffect(() => {
    if (phase === 'none') { setPos(null); return; }
    // Wait for DOM to settle after state change
    const id = setTimeout(reposition, 250);
    return () => clearTimeout(id);
  }, [phase, section, targetItemType, reposition]);

  // ── For workspace items: continuously track their position via rAF ─────────
  // WorkbenchItems can be dragged so we need to follow them.
  useEffect(() => {
    if (phase !== 'workspace' && phase !== 'connect') {
      cancelAnimationFrame(rafRef.current);
      return;
    }
    let lastLeft = -1, lastTop = -1;
    const tick = () => {
      const anchorType = phase === 'connect' ? 'battery' : targetItemType;
      if (!anchorType) { rafRef.current = requestAnimationFrame(tick); return; }

      const wbEl = getWorkbenchEl();
      if (!wbEl) { rafRef.current = requestAnimationFrame(tick); return; }
      const itemEl = wbEl.querySelector(`[data-wbitem="${anchorType}"]`);
      if (!itemEl) { rafRef.current = requestAnimationFrame(tick); return; }

      const wbRect  = wbEl.getBoundingClientRect();
      let itemVL, itemVT, iWidth, iHeight;
      if (itemEl.offsetLeft !== undefined && !isNaN(itemEl.offsetLeft) && !(itemEl instanceof SVGElement)) {
        const iLeft   = itemEl.offsetLeft;
        const iTop    = itemEl.offsetTop;
        iWidth  = itemEl.offsetWidth;
        iHeight = itemEl.offsetHeight;
        itemVL = wbRect.left + iLeft;
        itemVT = wbRect.top  + iTop;
      } else {
        const itemRect = itemEl.getBoundingClientRect();
        iWidth = itemRect.width;
        iHeight = itemRect.height;
        itemVL = itemRect.left;
        itemVT = itemRect.top;
      }

      let left = itemVL + iWidth + 12;
      let top  = itemVT + iHeight / 2 - AVATAR_SIZE / 2;
      let vid  = '/assets/animations/left.mp4';

      if (left + AVATAR_SIZE > wbRect.right - 4) {
        left = itemVL - AVATAR_SIZE - 12;
        vid  = '/assets/animations/right.mp4';
      }

      left = clamp(left, wbRect.left + 4, wbRect.right  - AVATAR_SIZE - 4);
      top  = clamp(top,  wbRect.top  + 4, wbRect.bottom - AVATAR_SIZE - 4);

      // Only update state if position actually changed (avoid render spam)
      if (Math.abs(left - lastLeft) > 1 || Math.abs(top - lastTop) > 1) {
        lastLeft = left; lastTop = top;
        setPos({ top, left });
        setVideoSrc(vid);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase, targetItemType]);

  // ── reposition on resize (panel steps need this) ───────────────────────────
  useEffect(() => {
    const handler = () => {
      clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(reposition, 120);
    };
    window.addEventListener('resize', handler);
    // For panel steps we intentionally do NOT listen to scroll — position is
    // fixed to the panel edge regardless of the item list scroll state.
    return () => {
      window.removeEventListener('resize', handler);
      clearTimeout(debounceRef.current);
    };
  }, [reposition]);

  // ── play video on src change ───────────────────────────────────────────────
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.load();
    v.play().catch(() => {});
  }, [videoSrc]);

  // ── cleanup ────────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (prevTarget.current) prevTarget.current.classList.remove('vg-target-active');
      clearTimeout(debounceRef.current);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  if (!pos || phase === 'none') return null;

  return (
    <div
      className="vg-avatar-wrap"
      style={{
        position:      'fixed',
        zIndex:        9990,
        pointerEvents: 'none',
        top:           pos.top,
        left:          pos.left,
        width:         AVATAR_SIZE,
        height:        AVATAR_SIZE,
        // Only animate position changes for panel steps (smooth section switches).
        // For workspace rAF tracking we want no transition so it follows the item.
        transition: phase === 'panel'
          ? 'top 0.3s cubic-bezier(0.34,1.56,0.64,1), left 0.3s cubic-bezier(0.34,1.56,0.64,1)'
          : 'none',
      }}
    >
      {/* ── circular video avatar — no arrow ─────────────────────────────── */}
      <div style={{
        width:        AVATAR_SIZE,
        height:       AVATAR_SIZE,
        borderRadius: '50%',
        overflow:     'hidden',
        border:       '3px solid #2563eb',
        boxShadow:    '0 4px 20px rgba(37,99,235,0.5), 0 2px 6px rgba(0,0,0,0.2)',
        background:   'linear-gradient(135deg,#1d4ed8,#3b82f6)',
        position:     'relative',
      }}>
        <video
          ref={videoRef}
          key={videoSrc}
          src={videoSrc}
          muted
          loop
          playsInline
          autoPlay
          style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}
          onError={e => { e.currentTarget.style.display = 'none'; }}
        />
        {/* fallback behind video */}
        <div style={{
          position:'absolute', inset:0, display:'flex',
          alignItems:'center', justifyContent:'center',
          fontSize:36, zIndex:-1,
        }}>🧪</div>
      </div>
    </div>
  );
}
