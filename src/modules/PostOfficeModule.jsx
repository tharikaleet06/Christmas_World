import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Gift } from 'lucide-react';
import { LetterPage } from '../pages/LetterPage';
import { GiftsPage } from '../pages/GiftsPage';

export function PostOfficeModule({ showToast, incomingShare, onConsumeShare }) {
  const [tab, setTab] = useState('letters');

  useEffect(() => {
    if (!incomingShare) return;
    if (incomingShare.type === 'gift') setTab('gifts');
    if (incomingShare.type === 'invite' || incomingShare.type === 'reply') setTab('letters');
  }, [incomingShare]);

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
        <div className="mode-tabs" role="tablist" aria-label="Post Office tabs">
          <button
            type="button"
            className={`mode-tab-btn ${tab === 'letters' ? 'active' : ''}`}
            onClick={() => setTab('letters')}
          >
            <Mail size={15} /> Santa & Shareable Friend Letters
          </button>
          <button
            type="button"
            className={`mode-tab-btn ${tab === 'gifts' ? 'active' : ''}`}
            onClick={() => setTab('gifts')}
          >
            <Gift size={15} /> Mystery & Custom Gift Wrapper
          </button>
        </div>
      </div>

      {tab === 'letters' ? (
        <LetterPage
          showToast={showToast}
          incomingShare={incomingShare}
          onConsumeShare={onConsumeShare}
        />
      ) : (
        <GiftsPage
          showToast={showToast}
          incomingShare={incomingShare}
          onConsumeShare={onConsumeShare}
        />
      )}
    </motion.section>
  );
}
