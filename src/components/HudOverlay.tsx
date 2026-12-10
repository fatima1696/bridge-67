import React from 'react';
import { useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import { CALLOUTS, getActivePhraseWords, CalloutSpec } from '../scriptData';

const TONE_COLORS: Record<CalloutSpec['tone'], { bg: string; border: string; accent: string }> = {
  neutral: { bg: 'rgba(15, 23, 42, 0.88)', border: '#94A3B8', accent: '#E2E8F0' },
  gold: { bg: 'rgba(24, 20, 8, 0.90)', border: '#F5B700', accent: '#F5B700' },
  red: { bg: 'rgba(32, 10, 14, 0.92)', border: '#E63946', accent: '#FF6B78' },
  green: { bg: 'rgba(8, 28, 26, 0.92)', border: '#2EC4B6', accent: '#4ADE80' },
  cyan: { bg: 'rgba(6, 26, 34, 0.90)', border: '#00F5D4', accent: '#00F5D4' },
};

const WORD_HIGHLIGHTS: Record<string, string> = {
  gold: '#F5B700',
  red: '#FF4D5E',
  green: '#34D399',
  cyan: '#00F5D4',
};

export const HudOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeCallouts = CALLOUTS.filter(
    (c) => frame >= c.startFrame && frame <= c.endFrame
  );
  const phraseState = getActivePhraseWords(frame);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: "'Inter', 'Montserrat', system-ui, -apple-system, sans-serif",
        overflow: 'hidden',
      }}
    >
      {/* Subtle Paper Grain & Studio Vignette (still-to-film finishing layer) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 42%, rgba(255,255,255,0) 58%, rgba(15,23,42,0.28) 100%)',
        }}
      />

      {/* Top Engineering Telemetry Bar */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 48,
          right: 48,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.85)',
            border: '2px solid #334155',
            borderRadius: 10,
            padding: '8px 16px',
            color: '#F8FAFC',
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '0.08em',
          }}
        >
          STRUCTURAL DYNAMICS • CASE #2000
        </div>
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.85)',
            border: '2px solid #334155',
            borderRadius: 10,
            padding: '8px 16px',
            color: '#94A3B8',
            fontSize: 22,
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {(frame / fps).toFixed(1)}s
        </div>
      </div>

      {/* Dual-Unit Engineering Callout Badges (Upper Two-Thirds Safe Zone) */}
      {activeCallouts.map((callout) => {
        const entry = spring({
          frame: frame - callout.startFrame,
          fps,
          config: { damping: 14, stiffness: 180 },
        });
        const exitOpacity = interpolate(
          frame,
          [callout.endFrame - 8, callout.endFrame],
          [1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        );
        const theme = TONE_COLORS[callout.tone];

        return (
          <div
            key={callout.id}
            style={{
              position: 'absolute',
              left: `${callout.xPercent}%`,
              top: `${callout.yPercent}%`,
              transform: `translate(-50%, -50%) scale(${0.85 + entry * 0.15})`,
              opacity: entry * exitOpacity,
              background: theme.bg,
              border: `3px solid ${theme.border}`,
              borderRadius: 16,
              padding: '16px 28px',
              boxShadow: '0 14px 32px rgba(0,0,0,0.35)',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              maxWidth: '88%',
            }}
          >
            <div>
              <div
                style={{
                  color: '#CBD5E1',
                  fontSize: 21,
                  fontWeight: 800,
                  letterSpacing: '0.07em',
                  marginBottom: 4,
                }}
              >
                {callout.title}
              </div>
              <div
                style={{
                  color: theme.accent,
                  fontSize: 31,
                  fontWeight: 900,
                  letterSpacing: '0.02em',
                }}
              >
                {callout.metric}
              </div>
            </div>

            {callout.badge && (
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: callout.badge === 'pass' ? '#2EC4B6' : '#E63946',
                  color: '#0F172A',
                  fontSize: 32,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {callout.badge === 'pass' ? '✓' : '✗'}
              </div>
            )}
          </div>
        );
      })}

      {/* Lower-Third Bold Word-by-Word Outlined Captions */}
      {phraseState && (
        <div
          style={{
            position: 'absolute',
            left: 54,
            right: 54,
            bottom: 155,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '10px 14px',
            textAlign: 'center',
          }}
        >
          {phraseState.words.map((item, idx) => {
            const isCurrent = idx === phraseState.activeIndex;
            const isSpoken = idx <= phraseState.activeIndex;
            const fillColor = item.highlight
              ? WORD_HIGHLIGHTS[item.highlight]
              : isCurrent
              ? '#FFFFFF'
              : isSpoken
              ? '#F1F5F9'
              : 'rgba(241, 245, 249, 0.55)';

            return (
              <span
                key={idx}
                style={{
                  fontSize: 52,
                  fontWeight: 900,
                  lineHeight: 1.18,
                  color: fillColor,
                  transform: isCurrent ? 'scale(1.08)' : 'scale(1.0)',
                  transition: 'transform 60ms ease-out',
                  textShadow:
                    '-3px -3px 0 #0B0F19, 3px -3px 0 #0B0F19, -3px 3px 0 #0B0F19, 3px 3px 0 #0B0F19, 0 6px 14px rgba(0,0,0,0.75)',
                }}
              >
                {item.word}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};
