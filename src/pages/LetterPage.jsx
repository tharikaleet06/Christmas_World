import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Sparkles,
  Mail,
  Trash2,
  CheckCircle2,
  Share2,
  Copy,
  Check,
  Heart,
  Inbox,
} from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { SEAL_STAMPS } from '../data/christmasData';
import { buildShareUrl, copyText } from '../utils/shareCodec';
import { soundEngine } from '../utils/soundEngine';

export function LetterPage({ showToast, incomingShare, onConsumeShare }) {
  const [santaLetters, setSantaLetters] = useLocalStorage('wonderland-santa-letters-v1', []);
  const [friendLetters, setFriendLetters] = useLocalStorage('wonderland-friend-letters-v1', []);
  const [myProfile, setMyProfile] = useLocalStorage('wonderland-profile-v1', {
    name: '',
    note: 'Write me a holiday note or secret Christmas wish! ✨',
  });

  // 'santa' | 'friend' | 'share'
  const [mode, setMode] = useState('santa');

  // Incoming invite context
  const [inviteInfo, setInviteInfo] = useState(null);

  // Incoming wax-sealed friend letter waiting to be opened
  const [pendingIncoming, setPendingIncoming] = useState(null);

  // Letter form fields
  const [name, setName] = useState('');
  const [recipient, setRecipient] = useState('');
  const [wish, setWish] = useState('');
  const [message, setMessage] = useState('');
  const [stamp, setStamp] = useState(SEAL_STAMPS[0]);
  const [error, setError] = useState('');

  // Animation stages: 'writing' | 'folding' | 'flying' | 'sent'
  const [stage, setStage] = useState('writing');
  const [lastSent, setLastSent] = useState(null);
  const [replyLink, setReplyLink] = useState('');

  // Share link state
  const [inviteLink, setInviteLink] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    if (!incomingShare) return;

    if (incomingShare.type === 'invite') {
      setInviteInfo({
        recipient: incomingShare.recipient,
        note: incomingShare.note || 'Leave a festive holiday letter or secret note!',
      });
      setRecipient(incomingShare.recipient);
      setMode('friend');
      setStage('writing');
      onConsumeShare?.();
    } else if (incomingShare.type === 'reply') {
      setPendingIncoming(incomingShare.data);
      setMode('share');
      onConsumeShare?.();
    }
  }, [incomingShare, onConsumeShare]);

  useEffect(() => {
    if (myProfile.name.trim()) {
      setInviteLink(
        buildShareUrl('invite', {
          to: myProfile.name.trim(),
          note: myProfile.note.trim(),
        })
      );
    } else {
      setInviteLink('');
    }
  }, [myProfile]);

  const handleCopy = async (text, id, msg = 'Link copied to clipboard!') => {
    const ok = await copyText(text);
    if (ok) {
      setCopiedId(id);
      showToast(msg);
      soundEngine.playSparkle();
      setTimeout(() => setCopiedId(null), 2200);
    }
  };

  const handleOpenIncomingLetter = () => {
    if (!pendingIncoming) return;
    const saved = {
      id: `inbox-${Date.now()}`,
      from: pendingIncoming.from,
      to: pendingIncoming.to || myProfile.name || 'You',
      hint: pendingIncoming.hint || '',
      message: pendingIncoming.message,
      stamp: pendingIncoming.stamp || '★',
      receivedAt: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    setFriendLetters((prev) => [saved, ...prev]);
    setPendingIncoming(null);
    soundEngine.playGiftOpen();
    showToast(`Saved letter from ${saved.from} to your inbox! 💌`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const isFriendMode = mode === 'friend';

    if (!name.trim() || !message.trim() || (isFriendMode && !recipient.trim()) || (!isFriendMode && !wish.trim())) {
      setError(
        isFriendMode
          ? 'Please enter your name, who this letter is for, and your holiday message.'
          : 'Please fill in your name, Christmas wish, and message to Santa.'
      );
      return;
    }

    setError('');
    const sentAt = new Date().toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    if (isFriendMode) {
      const friendPayload = {
        from: name.trim(),
        to: recipient.trim(),
        hint: wish.trim(),
        message: message.trim(),
        stamp,
      };
      const shareBackUrl = buildShareUrl('reply', friendPayload);
      setReplyLink(shareBackUrl);
      setLastSent({ ...friendPayload, sentAt, isFriend: true });
    } else {
      const newSantaLetter = {
        id: `letter-${Date.now()}`,
        name: name.trim(),
        wish: wish.trim(),
        message: message.trim(),
        stamp,
        sentAt,
      };
      setReplyLink('');
      setLastSent({ ...newSantaLetter, isFriend: false });
      setTimeout(() => {
        setSantaLetters((prev) => [newSantaLetter, ...prev]);
      }, 2200);
    }

    setStage('folding');
    soundEngine.playSendLetter();

    setTimeout(() => setStage('flying'), 950);
    setTimeout(() => {
      setStage('sent');
      if (isFriendMode) {
        showToast(`Sealed your letter for ${recipient.trim()}! Share the link to deliver it 💌`);
      } else {
        showToast(`Letter from ${name.trim()} delivered to the North Pole! 🎅`);
      }
      setName('');
      setWish('');
      setMessage('');
    }, 2250);
  };

  const handleSwitchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setStage('writing');
  };

  const archiveList = mode === 'santa' ? santaLetters : friendLetters;

  return (
    <motion.section
      className="letter-page"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45 }}
    >
      <div className="section-header">
        <span className="section-eyebrow">
          <Mail size={13} /> North Pole & Friends Post
        </span>
        <h1 className="section-title">
          {mode === 'friend'
            ? `Write a Letter${recipient ? ` to ${recipient}` : ''}`
            : mode === 'share'
              ? 'Share Your Link & Inbox'
              : 'Letter to Santa'}
        </h1>
        <p className="section-subtitle">
          {mode === 'share'
            ? 'Create your personal link so friends can send you sealed holiday letters right inside Christmas Wonderland.'
            : mode === 'friend'
              ? 'Write a heartfelt holiday note, pick a wax seal, and generate a magic delivery link they can unwrap.'
              : 'Seal your holiday wishes on enchanted parchment and watch your envelope soar straight to Santa’s workshop.'}
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="mode-tabs" role="tablist" aria-label="Letter mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'santa'}
            className={`mode-tab-btn ${mode === 'santa' ? 'active' : ''}`}
            onClick={() => handleSwitchMode('santa')}
          >
            <Mail size={15} />
            <span>To Santa</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'friend'}
            className={`mode-tab-btn ${mode === 'friend' ? 'active' : ''}`}
            onClick={() => handleSwitchMode('friend')}
          >
            <Heart size={15} />
            <span>To a Friend</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'share'}
            className={`mode-tab-btn ${mode === 'share' ? 'active' : ''}`}
            onClick={() => handleSwitchMode('share')}
          >
            <Share2 size={15} />
            <span>Share My Link</span>
            {(friendLetters.length > 0 || pendingIncoming) && (
              <span className="badge-count">
                {friendLetters.length + (pendingIncoming ? 1 : 0)}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Personalized Invite Greeting when opened via shared link */}
      {inviteInfo && mode === 'friend' && (
        <motion.div
          className="invite-banner glass-panel"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Sparkles size={22} color="#ffe08a" style={{ flexShrink: 0 }} />
          <div>
            <strong style={{ color: '#ffe08a', display: 'block', marginBottom: 2 }}>
              {inviteInfo.recipient} invited you to leave a Christmas letter!
            </strong>
            <span style={{ fontSize: '0.88rem', color: '#e4eefc' }}>
              {inviteInfo.note}
            </span>
          </div>
        </motion.div>
      )}

      {/* Incoming Sealed Letter Reveal Card (from #reply=... link) */}
      <AnimatePresence>
        {pendingIncoming && (
          <motion.div
            className="incoming-seal-card glass-panel-gold"
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <div className="wax-seal" style={{ margin: '0 auto 1rem', width: 58, height: 58, fontSize: '1.5rem' }}>
              {pendingIncoming.stamp || '★'}
            </div>
            <h2 className="section-title" style={{ fontSize: '1.75rem' }}>
              You’ve Got Christmas Mail!
            </h2>
            <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.3rem', color: '#eaf2ff', marginBottom: '1.3rem' }}>
              A wax-sealed holiday letter arrived from{' '}
              <strong style={{ color: '#ffe08a' }}>{pendingIncoming.from}</strong>.
            </p>
            <button type="button" className="btn-magic" onClick={handleOpenIncomingLetter}>
              <Mail size={17} />
              <span>Break the Wax Seal & Read</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Grid */}
      <div className="letter-layout">
        {mode === 'share' ? (
          <motion.div
            key="share-panel"
            className="share-card-panel glass-panel-gold"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <Share2 size={19} color="#ffe08a" />
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: '#ffe08a' }}>
                Invite Friends to Write You
              </h2>
            </div>

            <p style={{ fontSize: '0.88rem', color: '#c8d7ee', lineHeight: 1.55 }}>
              Type your name below to create your personal link. Share it on WhatsApp, Instagram, or text — when friends write back, they get a sealed reply link that saves right into your inbox!
            </p>

            <div>
              <label htmlFor="my-wonderland-name">Your Name</label>
              <input
                id="my-wonderland-name"
                type="text"
                placeholder="e.g., Tharika"
                value={myProfile.name}
                onChange={(e) => setMyProfile((p) => ({ ...p, name: e.target.value }))}
                maxLength={50}
              />
            </div>

            <div>
              <label htmlFor="my-wonderland-note">Short Greeting for Friends</label>
              <textarea
                id="my-wonderland-note"
                rows={2}
                placeholder="Leave me a holiday note or secret wish!"
                value={myProfile.note}
                onChange={(e) => setMyProfile((p) => ({ ...p, note: e.target.value }))}
                maxLength={180}
              />
            </div>

            {inviteLink ? (
              <div>
                <label>Your Personal Shareable Link</label>
                <div className="share-link-box">
                  <input
                    className="share-link-input"
                    readOnly
                    value={inviteLink}
                    aria-label="Your shareable Wonderland invite link"
                  />
                  <button
                    type="button"
                    className="btn-magic"
                    style={{ padding: '0.62rem 1.2rem' }}
                    onClick={() =>
                      handleCopy(inviteLink, 'invite', 'Invite link copied! Share it with friends 🎄')
                    }
                  >
                    {copiedId === 'invite' ? <Check size={16} /> : <Copy size={16} />}
                    <span>{copiedId === 'invite' ? 'Copied!' : 'Copy Link'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: '0.82rem', color: '#ffe08a', opacity: 0.85 }}>
                Enter your name above to generate your shareable link.
              </p>
            )}
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            {stage === 'writing' && (
              <motion.form
                key={`form-${mode}`}
                className="parchment-card"
                onSubmit={handleSubmit}
                initial={{ opacity: 0, rotateX: 8, y: 16 }}
                animate={{ opacity: 1, rotateX: 0, y: 0 }}
                exit={{ opacity: 0, scaleY: 0.25, y: 40 }}
                transition={{ duration: 0.45 }}
              >
                <div className="parchment-header">
                  <h2 className="parchment-title">
                    {mode === 'friend'
                      ? `Dear ${recipient.trim() || 'Friend'},`
                      : 'Dear Santa Claus,'}
                  </h2>
                  <span className="north-pole-stamp">
                    {mode === 'friend' ? 'Holiday Mail' : 'North Pole • 2026'}
                  </span>
                </div>

                {mode === 'friend' && (
                  <div className="letter-field">
                    <label htmlFor="letter-recipient">To (Recipient’s Name)</label>
                    <input
                      id="letter-recipient"
                      type="text"
                      placeholder="e.g., Tharika"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      maxLength={60}
                    />
                  </div>
                )}

                <div className="letter-field">
                  <label htmlFor="santa-name">From (Your Name)</label>
                  <input
                    id="santa-name"
                    type="text"
                    placeholder="e.g., Clara"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={60}
                  />
                </div>

                <div className="letter-field">
                  <label htmlFor="santa-wish">
                    {mode === 'friend'
                      ? 'Secret Gift Idea / Wish (optional)'
                      : 'My Christmas Wish'}
                  </label>
                  <input
                    id="santa-wish"
                    type="text"
                    placeholder={
                      mode === 'friend'
                        ? 'e.g., Warm scarf or a fun movie night!'
                        : 'e.g., A telescope to watch the stars'
                    }
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    maxLength={120}
                  />
                </div>

                <div className="letter-field">
                  <label htmlFor="santa-message">
                    {mode === 'friend' ? 'Your Holiday Message' : 'Message to Santa'}
                  </label>
                  <textarea
                    id="santa-message"
                    placeholder={
                      mode === 'friend'
                        ? 'Write a sweet memory, thank-you note, or Christmas wish for them...'
                        : 'Tell Santa about your year, your favorite memories, or who you want to send holiday cheer to...'
                    }
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={600}
                  />
                </div>

                <div className="letter-field">
                  <label>Choose Your Wax Seal</label>
                  <div className="stamp-picker">
                    {SEAL_STAMPS.map((symbol) => (
                      <button
                        key={symbol}
                        type="button"
                        className={`stamp-btn ${stamp === symbol ? 'active' : ''}`}
                        onClick={() => setStamp(symbol)}
                        aria-label={`Select wax seal ${symbol}`}
                      >
                        {symbol}
                      </button>
                    ))}
                  </div>
                </div>

                {error && <p className="letter-error" role="alert">{error}</p>}

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <button type="submit" className="btn-festive">
                    <Send size={17} />
                    <span>
                      {mode === 'friend'
                        ? `Seal Letter for ${recipient.trim() || 'Friend'}`
                        : 'Send to Santa'}
                    </span>
                  </button>
                </div>
              </motion.form>
            )}

            {(stage === 'folding' || stage === 'flying') && (
              <motion.div
                key="flight"
                className="glass-panel-gold envelope-flight-stage"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  className="envelope-object"
                  initial={{ scale: 0.7, y: 20, rotate: 0 }}
                  animate={
                    stage === 'folding'
                      ? { scale: 1, y: 0, rotate: -2 }
                      : { scale: 0.3, x: 260, y: -260, rotate: 24, opacity: 0 }
                  }
                  transition={{
                    duration: stage === 'folding' ? 0.65 : 1.25,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <motion.div
                    className="envelope-flap"
                    initial={{ rotateX: 180 }}
                    animate={{ rotateX: 0 }}
                    transition={{ duration: 0.55 }}
                  />
                  <motion.div
                    className="wax-seal"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.42, type: 'spring', stiffness: 300, damping: 16 }}
                  >
                    {stamp}
                  </motion.div>
                </motion.div>

                <p
                  style={{
                    marginTop: '1.8rem',
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.45rem',
                    color: '#ffe08a',
                  }}
                >
                  {stage === 'folding'
                    ? 'Folding your letter & stamping the wax seal...'
                    : mode === 'friend'
                      ? 'Preparing your magical delivery link... ✨'
                      : 'Whoosh! Soaring past the moon toward the North Pole! ✨'}
                </p>
              </motion.div>
            )}

            {stage === 'sent' && lastSent && (
              <motion.div
                key="sent"
                className="glass-panel-gold envelope-flight-stage"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 20 }}
              >
                <CheckCircle2 size={52} color="#34d399" style={{ marginBottom: '0.8rem' }} />
                <h2 className="section-title" style={{ fontSize: '1.8rem' }}>
                  {lastSent.isFriend
                    ? `Sealed for ${lastSent.to}!`
                    : 'Received at the North Pole!'}
                </h2>

                {lastSent.isFriend ? (
                  <>
                    <p
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.22rem',
                        color: '#eef5ff',
                        lineHeight: 1.5,
                        maxWidth: 440,
                        marginBottom: '1rem',
                      }}
                    >
                      Send this magic link to <strong style={{ color: '#ffe08a' }}>{lastSent.to}</strong> so they can break the wax seal and save your letter in their Wonderland!
                    </p>
                    <div className="share-link-box" style={{ width: '100%', maxWidth: 460, marginBottom: '1.1rem' }}>
                      <input
                        className="share-link-input"
                        readOnly
                        value={replyLink}
                        aria-label="Shareable sealed letter link"
                      />
                      <button
                        type="button"
                        className="btn-magic"
                        style={{ padding: '0.6rem 1.15rem' }}
                        onClick={() =>
                          handleCopy(replyLink, 'reply', 'Sealed letter link copied! 💌')
                        }
                      >
                        {copiedId === 'reply' ? <Check size={16} /> : <Copy size={16} />}
                        <span>{copiedId === 'reply' ? 'Copied!' : 'Copy Link'}</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <p
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '1.3rem',
                      color: '#eef5ff',
                      lineHeight: 1.55,
                      maxWidth: 420,
                      marginBottom: '1.5rem',
                    }}
                  >
                    Thank you, <strong style={{ color: '#ffe08a' }}>{lastSent.name}</strong>! Santa’s elves have safely filed your wish for{' '}
                    <em>“{lastSent.wish}”</em> by the warm fireplace.
                  </p>
                )}

                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setStage('writing')}
                >
                  <Sparkles size={16} />
                  <span>Write Another Letter</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* Right Column Archive / Friends Inbox */}
        <aside className="saved-letters-card glass-panel" aria-label="Saved letters archive">
          <div className="control-group-title" style={{ marginBottom: 0 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Inbox size={14} />
              {mode === 'santa' ? 'Sent to Santa' : 'Letters From Friends'}
            </span>
            <span style={{ color: '#c8d7ee', fontWeight: 600 }}>{archiveList.length}</span>
          </div>

          {archiveList.length === 0 ? (
            <p style={{ marginTop: '1rem', fontSize: '0.88rem', color: '#c8d7ee', lineHeight: 1.55 }}>
              {mode === 'santa'
                ? 'Letters you send to Santa are saved privately right here in your browser.'
                : 'When someone sends you a sealed letter link and you break the wax seal, it will appear right here forever!'}
            </p>
          ) : (
            <div className="saved-letters-list">
              {archiveList.map((item) => (
                <div key={item.id} className="saved-letter-item">
                  <div className="saved-letter-top">
                    <span className="saved-letter-name">
                      {item.stamp ? `${item.stamp} ` : ''}From {mode === 'santa' ? item.name : item.from}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (mode === 'santa') {
                          setSantaLetters((prev) => prev.filter((x) => x.id !== item.id));
                        } else {
                          setFriendLetters((prev) => prev.filter((x) => x.id !== item.id));
                        }
                        showToast('Letter removed.');
                      }}
                      aria-label="Delete letter"
                      style={{ color: 'rgba(255, 160, 170, 0.8)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {(item.wish || item.hint) && (
                    <div className="saved-letter-wish">
                      {mode === 'santa' ? `Wish: ${item.wish}` : `Idea: ${item.hint}`}
                    </div>
                  )}
                  <div className="saved-letter-msg">{item.message}</div>
                  <div className="saved-letter-date">
                    {mode === 'santa' ? `Sent ${item.sentAt}` : `Received ${item.receivedAt}`}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </motion.section>
  );
}
