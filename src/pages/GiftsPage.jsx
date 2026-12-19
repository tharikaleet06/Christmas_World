import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gift,
  Sparkles,
  RotateCcw,
  X,
  Plus,
  Copy,
  Check,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import {
  MYSTERY_GIFTS,
  GIFT_WRAP_PRESETS,
  VOUCHER_PRESETS,
} from '../data/christmasData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { buildShareUrl, copyText } from '../utils/shareCodec';
import { soundEngine } from '../utils/soundEngine';

const CONFETTI_COLORS = ['#f5c542', '#e63946', '#34d399', '#38bdf8', '#fff7e6', '#c084fc'];

function safeExternalUrl(raw) {
  if (!raw || !raw.trim()) return '';
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

export function GiftsPage({ showToast, incomingShare, onConsumeShare }) {
  const [personalGifts, setPersonalGifts] = useLocalStorage('wonderland-personal-gifts-v1', []);
  const [openedIds, setOpenedIds] = useState([]);
  const [activeGift, setActiveGift] = useState(null);
  const [confetti, setConfetti] = useState([]);
  const [wobbleId, setWobbleId] = useState(null);

  // Wrap custom gift modal state
  const [wrapOpen, setWrapOpen] = useState(false);
  const [toName, setToName] = useState('');
  const [fromName, setFromName] = useState('');
  const [wrapPreset, setWrapPreset] = useState(GIFT_WRAP_PRESETS[0]);
  const [voucherId, setVoucherId] = useState(VOUCHER_PRESETS[0].id);
  const [customMsg, setCustomMsg] = useState(VOUCHER_PRESETS[0].sample);
  const [surpriseUrl, setSurpriseUrl] = useState('');
  const [wrapError, setWrapError] = useState('');
  const [createdLink, setCreatedLink] = useState('');
  const [copied, setCopied] = useState(false);

  // Detect incoming shared custom gift link (#gift=...)
  useEffect(() => {
    if (!incomingShare || incomingShare.type !== 'gift') return;
    const data = incomingShare.data;
    const theme =
      GIFT_WRAP_PRESETS.find((w) => w.id === data.wrap) || GIFT_WRAP_PRESETS[0];
    const incomingGift = {
      id: `personal-${Date.now()}`,
      isPersonal: true,
      title: data.to ? `For ${data.to}` : 'A Special Gift For You',
      from: data.from || 'A Secret Santa',
      to: data.to || 'You',
      boxColor: theme.boxColor,
      lidColor: theme.lidColor,
      ribbonColor: theme.ribbonColor,
      category: data.category || 'Personal Gift',
      badge: data.badge || '🎁 Just For You',
      content: data.message,
      link: safeExternalUrl(data.link),
    };
    setPersonalGifts((prev) => [incomingGift, ...prev]);
    setWobbleId(incomingGift.id);
    showToast?.(`🎁 A special gift from ${incomingGift.from} appeared beneath the tree!`);
    soundEngine.playChime([523.25, 659.25, 783.99, 1046.5], 0.06);
    onConsumeShare?.();
    setTimeout(() => setWobbleId(null), 1200);
  }, [incomingShare, onConsumeShare, setPersonalGifts, showToast]);

  const launchConfetti = (originX = window.innerWidth / 2, originY = window.innerHeight / 2) => {
    const batchId = Date.now();
    const pieces = Array.from({ length: 38 }).map((_, i) => {
      const angle = (Math.PI * 2 * i) / 38 + Math.random() * 0.3;
      const dist = 120 + Math.random() * 220;
      return {
        id: `${batchId}-${i}`,
        x: originX,
        y: originY,
        cx: `${Math.cos(angle) * dist}px`,
        cy: `${Math.sin(angle) * dist + 90}px`,
        rot: `${(Math.random() - 0.5) * 720}deg`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        round: Math.random() > 0.55,
      };
    });
    setConfetti((prev) => [...prev, ...pieces]);
    setTimeout(() => {
      setConfetti((prev) => prev.filter((p) => !p.id.startsWith(`${batchId}-`)));
    }, 1350);
  };

  const openGift = (gift, event) => {
    const rect = event?.currentTarget?.getBoundingClientRect();
    const ox = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const oy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

    setWobbleId(gift.id);
    soundEngine.playGiftOpen();

    setTimeout(() => {
      setOpenedIds((prev) => (prev.includes(gift.id) ? prev : [...prev, gift.id]));
      setActiveGift(gift);
      launchConfetti(ox, oy);
      setWobbleId(null);
    }, 320);
  };

  const handleSurpriseMe = () => {
    const allGifts = [...personalGifts, ...MYSTERY_GIFTS];
    const unopened = allGifts.filter((g) => !openedIds.includes(g.id));
    const pool = unopened.length > 0 ? unopened : allGifts;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openGift(pick, null);
  };

  const handleRewrapAll = () => {
    setOpenedIds([]);
    setActiveGift(null);
    soundEngine.playSparkle();
  };

  const handleSelectVoucher = (voucher) => {
    setVoucherId(voucher.id);
    setCustomMsg(voucher.sample);
  };

  const handleWrapSubmit = (e) => {
    e.preventDefault();
    if (!customMsg.trim()) {
      setWrapError('Please write a message or voucher reveal inside the gift.');
      return;
    }
    const cleanedLink = surpriseUrl.trim() ? safeExternalUrl(surpriseUrl) : '';
    if (surpriseUrl.trim() && !cleanedLink) {
      setWrapError('Optional surprise link must start with https:// or http://');
      return;
    }

    setWrapError('');
    const voucher = VOUCHER_PRESETS.find((v) => v.id === voucherId) || VOUCHER_PRESETS[0];
    const payload = {
      to: toName.trim() || 'Someone Special',
      from: fromName.trim() || 'Secret Santa',
      wrap: wrapPreset.id,
      badge: voucher.badge,
      category: voucher.label,
      message: customMsg.trim(),
      link: cleanedLink || undefined,
    };

    const shareUrl = buildShareUrl('gift', payload);
    setCreatedLink(shareUrl);

    const localCopy = {
      id: `created-${Date.now()}`,
      isPersonal: true,
      title: `For ${payload.to}`,
      from: payload.from,
      to: payload.to,
      boxColor: wrapPreset.boxColor,
      lidColor: wrapPreset.lidColor,
      ribbonColor: wrapPreset.ribbonColor,
      badge: payload.badge,
      category: payload.category,
      content: payload.message,
      link: cleanedLink,
    };
    setPersonalGifts((prev) => [localCopy, ...prev]);
    soundEngine.playStarPlaced();
    showToast?.(`Custom gift wrapped for ${payload.to}! Share the link 🎁`);
  };

  const handleCopyGiftLink = async () => {
    const ok = await copyText(createdLink);
    if (ok) {
      setCopied(true);
      soundEngine.playSparkle();
      showToast?.('Gift link copied! Send it to your friend 🎄');
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const renderGiftCard = (gift) => {
    const isOpened = openedIds.includes(gift.id);
    const isWobbling = wobbleId === gift.id;
    return (
      <motion.div
        key={gift.id}
        className={`gift-slot glass-panel ${gift.isPersonal ? 'is-personal' : ''} ${isOpened ? 'opened' : ''} ${isWobbling ? 'anim-wobble' : ''}`}
        whileTap={{ scale: 0.96 }}
        onClick={(e) => openGift(gift, e)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openGift(gift, e);
          }
        }}
        aria-label={`Open ${gift.title}`}
      >
        {gift.isPersonal && (
          <>
            <span className="personal-gift-tag">From {gift.from}</span>
            <button
              type="button"
              aria-label={`Remove gift ${gift.title}`}
              onClick={(e) => {
                e.stopPropagation();
                setPersonalGifts((prev) => prev.filter((item) => item.id !== gift.id));
                showToast?.('Gift removed.');
              }}
              style={{
                position: 'absolute',
                top: 12,
                left: 12,
                color: 'rgba(255, 190, 200, 0.72)',
              }}
            >
              <Trash2 size={14} />
            </button>
          </>
        )}

        <div className="gift-box-visual">
          <motion.div
            className="gift-lid-wrap"
            animate={
              isOpened
                ? { y: -26, x: -16, rotate: -34, opacity: 0.92 }
                : { y: 0, x: 0, rotate: 0, opacity: 1 }
            }
            transition={{ type: 'spring', stiffness: 210, damping: 16 }}
          >
            <div className="gift-bow" style={{ '--ribbon-color': gift.ribbonColor }}>
              <span className="gift-bow-loop" />
              <span className="gift-bow-loop right" />
            </div>
            <div className="gift-lid" style={{ background: gift.lidColor }}>
              <span className="gift-lid-ribbon" style={{ background: gift.ribbonColor }} />
            </div>
          </motion.div>

          {isOpened && (
            <motion.span
              className="gift-glow-core"
              initial={{ scale: 0, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: -12, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            >
              ✨
            </motion.span>
          )}

          <div className="gift-body" style={{ background: gift.boxColor }}>
            <span className="gift-ribbon-v" style={{ background: gift.ribbonColor }} />
          </div>
        </div>

        <div>
          <div className="gift-title">{gift.title}</div>
          <div className="gift-status-label">
            {isOpened ? `${gift.badge} • Tap to re-read` : 'Tap to unwrap'}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <motion.section
      className="gifts-page"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45 }}
    >
      <div className="section-header">
        <span className="section-eyebrow">
          <Gift size={13} /> Under the Tree
        </span>
        <h1 className="section-title">Mystery Gift Boxes</h1>
        <p className="section-subtitle">
          Unwrap festive surprises, or wrap a personalized virtual voucher, secret note, or surprise link to send to someone you love.
        </p>
      </div>

      <div className="gifts-toolbar">
        <button type="button" className="btn-magic" onClick={handleSurpriseMe}>
          <Sparkles size={18} />
          <span>Surprise Me</span>
        </button>
        <button
          type="button"
          className="btn-festive"
          onClick={() => {
            setCreatedLink('');
            setWrapError('');
            setWrapOpen(true);
          }}
        >
          <Plus size={18} />
          <span>Wrap a Custom Gift</span>
        </button>
        <button type="button" className="btn-ghost" onClick={handleRewrapAll}>
          <RotateCcw size={16} />
          <span>Re-wrap All</span>
        </button>
      </div>

      {/* Special Custom / Shared Gifts Section */}
      {personalGifts.length > 0 && (
        <div className="personal-gifts-section">
          <h2 className="personal-gifts-heading">
            <Sparkles size={18} />
            <span>Personal & Shared Gifts</span>
          </h2>
          <div className="gifts-grid">{personalGifts.map(renderGiftCard)}</div>
        </div>
      )}

      {/* Classic Mystery Gifts */}
      <div className="gifts-grid">{MYSTERY_GIFTS.map(renderGiftCard)}</div>

      {/* Confetti burst overlay */}
      <div className="confetti-layer" aria-hidden="true">
        {confetti.map((piece) => (
          <span
            key={piece.id}
            className="confetti-piece"
            style={{
              left: piece.x,
              top: piece.y,
              background: piece.color,
              borderRadius: piece.round ? '50%' : '2px',
              '--cx': piece.cx,
              '--cy': piece.cy,
              '--rot': piece.rot,
            }}
          />
        ))}
      </div>

      {/* Reveal Modal */}
      <AnimatePresence>
        {activeGift && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveGift(null)}
          >
            <motion.div
              className="gift-reveal-modal glass-panel-gold"
              initial={{ opacity: 0, scale: 0.85, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 18 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="gift-modal-title"
            >
              <button
                type="button"
                aria-label="Close gift message"
                onClick={() => setActiveGift(null)}
                style={{ position: 'absolute', top: 16, right: 16, color: '#c8d7ee' }}
              >
                <X size={20} />
              </button>

              <span className="gift-reveal-badge">
                {activeGift.badge} • {activeGift.category}
              </span>
              <h2
                id="gift-modal-title"
                className="section-title"
                style={{ fontSize: '1.65rem', marginBottom: '0.5rem' }}
              >
                {activeGift.title}
              </h2>
              {activeGift.isPersonal && (
                <p style={{ fontSize: '0.88rem', color: '#ffe08a', marginBottom: '0.9rem' }}>
                  Wrapped with love by <strong>{activeGift.from}</strong>
                </p>
              )}
              <p className="gift-reveal-text">“{activeGift.content}”</p>

              {activeGift.link && (
                <div>
                  <a
                    href={activeGift.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gift-link-cta"
                  >
                    <ExternalLink size={16} />
                    <span>Open Attached Surprise Link</span>
                  </a>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-magic"
                  onClick={() => {
                    setActiveGift(null);
                    setTimeout(handleSurpriseMe, 220);
                  }}
                >
                  <Sparkles size={16} />
                  <span>Open Another</span>
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setActiveGift(null)}
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Wrap a Custom Gift Modal */}
      <AnimatePresence>
        {wrapOpen && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWrapOpen(false)}
          >
            <motion.div
              className="wrap-modal-card glass-panel-gold"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="wrap-modal-heading"
            >
              <button
                type="button"
                aria-label="Close gift wrapper"
                onClick={() => setWrapOpen(false)}
                style={{ position: 'absolute', top: 16, right: 16, color: '#c8d7ee' }}
              >
                <X size={20} />
              </button>

              <h2
                id="wrap-modal-heading"
                className="section-title"
                style={{ fontSize: '1.65rem', marginBottom: '0.4rem' }}
              >
                Wrap a Custom Gift
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#c8d7ee', marginBottom: '1.25rem' }}>
                Create a shareable mystery gift box with a secret note, holiday voucher, or surprise link!
              </p>

              {createdLink ? (
                <div style={{ textAlign: 'center', padding: '0.8rem 0' }}>
                  <Sparkles size={40} color="#ffe08a" style={{ marginBottom: '0.7rem' }} />
                  <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', color: '#fff8e6', marginBottom: '0.85rem' }}>
                    Your custom gift for <strong>{toName || 'Someone Special'}</strong> is wrapped and ready!
                  </p>
                  <div className="share-link-box" style={{ marginBottom: '1.25rem' }}>
                    <input
                      className="share-link-input"
                      readOnly
                      value={createdLink}
                      aria-label="Shareable custom gift link"
                    />
                    <button
                      type="button"
                      className="btn-magic"
                      style={{ padding: '0.62rem 1.15rem' }}
                      onClick={handleCopyGiftLink}
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                      <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      setCreatedLink('');
                      setToName('');
                      setSurpriseUrl('');
                    }}
                  >
                    Wrap Another Gift
                  </button>
                </div>
              ) : (
                <form onSubmit={handleWrapSubmit}>
                  <div className="wrap-modal-row">
                    <div>
                      <label htmlFor="gift-to">To (Friend’s Name)</label>
                      <input
                        id="gift-to"
                        type="text"
                        placeholder="e.g., Maya"
                        value={toName}
                        onChange={(e) => setToName(e.target.value)}
                        maxLength={40}
                      />
                    </div>
                    <div>
                      <label htmlFor="gift-from">From (Your Name)</label>
                      <input
                        id="gift-from"
                        type="text"
                        placeholder="e.g., Tharika"
                        value={fromName}
                        onChange={(e) => setFromName(e.target.value)}
                        maxLength={40}
                      />
                    </div>
                  </div>

                  <label>Wrapping Paper & Ribbon</label>
                  <div className="wrap-preset-grid">
                    {GIFT_WRAP_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className={`wrap-color-chip ${wrapPreset.id === preset.id ? 'active' : ''}`}
                        onClick={() => setWrapPreset(preset)}
                      >
                        <span
                          className="wrap-swatch-pair"
                          style={{ '--b-color': preset.boxColor, '--r-color': preset.ribbonColor }}
                        />
                        <span>{preset.label}</span>
                      </button>
                    ))}
                  </div>

                  <label>Quick Surprise Type</label>
                  <div className="voucher-pill-grid">
                    {VOUCHER_PRESETS.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        className={`voucher-pill ${voucherId === v.id ? 'active' : ''}`}
                        onClick={() => handleSelectVoucher(v)}
                      >
                        {v.badge}
                      </button>
                    ))}
                  </div>

                  <div style={{ marginBottom: '0.9rem' }}>
                    <label htmlFor="gift-msg">Secret Message / Voucher Reveal</label>
                    <textarea
                      id="gift-msg"
                      value={customMsg}
                      onChange={(e) => setCustomMsg(e.target.value)}
                      maxLength={320}
                      placeholder="Write the surprise revealed when they unwrap it..."
                    />
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label htmlFor="gift-link">Optional Surprise Link (playlist, video, photo album...)</label>
                    <input
                      id="gift-link"
                      type="url"
                      placeholder="https://..."
                      value={surpriseUrl}
                      onChange={(e) => setSurpriseUrl(e.target.value)}
                    />
                  </div>

                  {wrapError && (
                    <p style={{ color: '#ff8a95', fontSize: '0.84rem', marginBottom: '0.8rem' }}>
                      {wrapError}
                    </p>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                    <button type="button" className="btn-ghost" onClick={() => setWrapOpen(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-magic">
                      <Gift size={16} />
                      <span>Wrap & Get Share Link</span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
