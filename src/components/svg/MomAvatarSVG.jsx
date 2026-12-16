import React from 'react';
import { MOM_PERSONAS } from '../../data/momPersonas';

/**
 * Refined, natural illustrated regional Indian Mom portrait
 * Moods: 'idle' | 'listening' | 'teaching' | 'alert'
 */
export function MomAvatarSVG({
  momId = 'mataji',
  mood = 'idle',
  size = 96,
  className = '',
}) {
  const persona = MOM_PERSONAS.find((m) => m.id === momId) || MOM_PERSONAS[0];
  const v = persona.visual;
  const strokeInk = '#3A2618';

  const isAlert = mood === 'alert';
  const isListening = mood === 'listening';
  const isTeaching = mood === 'teaching';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      role="img"
      aria-label={`${persona.fullName} (${mood})`}
    >
      {/* Warm Soft Medallion Backdrop */}
      <circle
        cx="60"
        cy="60"
        r="55"
        fill={persona.accentColor}
        fillOpacity="0.22"
        stroke={strokeInk}
        strokeOpacity="0.3"
        strokeWidth="2"
      />
      <circle
        cx="60"
        cy="60"
        r="50"
        fill="#FBF6EE"
        fillOpacity="0.88"
      />

      {/* Subtle Listening Soundwaves */}
      {isListening && (
        <g stroke="#B64126" strokeWidth="2" strokeLinecap="round">
          <path d="M13 48 C10 54, 10 62, 13 68" className="animate-soundwave" />
          <path d="M18 52 C16 56, 16 60, 18 64" className="animate-soundwave" />
          <path d="M107 48 C110 54, 110 62, 107 68" className="animate-soundwave" />
          <path d="M102 52 C104 56, 104 60, 102 64" className="animate-soundwave" />
        </g>
      )}

      {/* Subtle Warm Glow Dot on Teaching */}
      {isTeaching && (
        <g fill="#E2A642">
          <circle cx="22" cy="28" r="2.5" />
          <circle cx="98" cy="26" r="2" />
        </g>
      )}

      {/* Hair bun behind head */}
      <circle
        cx="82"
        cy="47"
        r="11.5"
        fill={v.hairColor}
        stroke={strokeInk}
        strokeWidth="1.6"
      />

      {/* Jasmine Mallige / Gajra for Kannada Amma & Marathi Aai */}
      {v.gajra && (
        <g>
          <path
            d="M74 39 C81 37, 89 43, 90 50"
            stroke="#FFFDF9"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M74 39 C81 37, 89 43, 90 50"
            stroke="#7F9E82"
            strokeWidth="1.2"
            strokeDasharray="2 3"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Shoulders / Blouse */}
      <path
        d="M32 108 C35 86, 45 80, 60 80 C75 80, 85 86, 88 108 Z"
        fill={v.blouseColor}
        stroke={strokeInk}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Saree / Mekhela / Phulkari / Leheriya drape */}
      <path
        d="M34 108 C42 90, 56 83, 84 89 L88 108 Z"
        fill={v.sareeColor}
        stroke={strokeInk}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M38 107 C45 92, 58 86, 82 91"
        stroke={v.borderColor}
        strokeWidth="4"
        strokeLinecap="round"
      />

      {v.accessory === 'bandhani-dots' && (
        <g fill="#FBF6EE" fillOpacity="0.9">
          <circle cx="52" cy="100" r="1.5" />
          <circle cx="62" cy="96" r="1.5" />
          <circle cx="71" cy="102" r="1.5" />
        </g>
      )}

      {v.accessory === 'mekhela-motif' && (
        <path
          d="M58 95 L63 100 L58 105 L53 100 Z"
          fill="#B64126"
        />
      )}

      {v.accessory === 'phulkari-dupatta' && (
        <g stroke="#E2A642" strokeWidth="1.6" strokeLinecap="round">
          <line x1="55" y1="96" x2="61" y2="102" />
          <line x1="61" y1="96" x2="55" y2="102" />
          <line x1="70" y1="98" x2="76" y2="104" />
          <line x1="76" y1="98" x2="70" y2="104" />
        </g>
      )}

      {/* Neck & Necklace */}
      <rect
        x="53"
        y="69"
        width="14"
        height="13"
        rx="5"
        fill={v.skinColor}
      />
      <path d="M50 81 Q60 88 70 81" stroke={strokeInk} strokeWidth="1.5" fill="none" />
      <circle cx="60" cy="85" r="2" fill="#E2A642" stroke={strokeInk} strokeWidth="0.9" />

      {/* Ears & Jhumkas */}
      <circle cx="38" cy="54" r="4" fill={v.skinColor} />
      <circle cx="82" cy="54" r="4" fill={v.skinColor} />
      <circle cx="37.5" cy="59.5" r="2.2" fill="#E2A642" stroke={strokeInk} strokeWidth="0.9" />
      <circle cx="82.5" cy="59.5" r="2.2" fill="#E2A642" stroke={strokeInk} strokeWidth="0.9" />

      {/* Natural Softly Contoured Face */}
      <ellipse
        cx="60"
        cy="51"
        rx="21"
        ry="22.5"
        fill={v.skinColor}
        stroke={strokeInk}
        strokeWidth="1.7"
      />

      {/* Natural Hair Parting */}
      <path
        d="M39 47 C39 30, 52 24, 60 25 C68 24, 81 30, 81 47 C75 37, 67 34, 60 36 C53 34, 45 37, 39 47 Z"
        fill={v.hairColor}
      />
      <line x1="60" y1="27" x2="60" y2="34" stroke="#B64126" strokeWidth="1.8" strokeLinecap="round" />

      {/* Bindi */}
      {v.bindiType === 'crescent-maroon' ? (
        <path
          d="M56.8 41.2 C58.6 43.8, 61.4 43.8, 63.2 41.2 C61.4 42.4, 58.6 42.4, 56.8 41.2 Z"
          fill="#8F1D2C"
        />
      ) : (
        <circle
          cx="60"
          cy="41.5"
          r={v.bindiType === 'large-red' ? 2.9 : 2.2}
          fill={v.bindiType === 'small-maroon' ? '#8F1D2C' : '#B64126'}
        />
      )}

      {/* Gentle Natural Eyebrows */}
      {isAlert ? (
        <g stroke={strokeInk} strokeWidth="1.8" strokeLinecap="round">
          <line x1="46" y1="44.5" x2="54" y2="46.5" />
          <line x1="74" y1="44.5" x2="66" y2="46.5" />
        </g>
      ) : (
        <g stroke={strokeInk} strokeWidth="1.7" strokeLinecap="round">
          <path d="M46 46 Q50 44 54 46" />
          <path d="M66 46 Q70 44 74 46" />
        </g>
      )}

      {/* Warm Natural Eyes */}
      <g>
        <ellipse cx="50.5" cy="51.5" rx="2.6" ry="2.7" fill="#2A1D13" />
        <ellipse cx="69.5" cy="51.5" rx="2.6" ry="2.7" fill="#2A1D13" />
        <circle cx="51.3" cy="50.6" r="0.9" fill="#FBF6EE" />
        <circle cx="70.3" cy="50.6" r="0.9" fill="#FBF6EE" />
      </g>

      {/* Round Glasses for Baa */}
      {v.glasses && (
        <g stroke={strokeInk} strokeWidth="1.4" fill="none">
          <circle cx="50.5" cy="51.5" r="5.6" />
          <circle cx="69.5" cy="51.5" r="5.6" />
          <line x1="56.1" y1="51.5" x2="63.9" y2="51.5" />
        </g>
      )}

      {/* Soft Blush */}
      <circle cx="44.5" cy="56.5" r="3" fill="#C87D4B" fillOpacity="0.24" />
      <circle cx="75.5" cy="56.5" r="3" fill="#C87D4B" fillOpacity="0.24" />

      {/* Natural Nose & optional Nath */}
      <path d="M59.5 53 L58.7 57.2 L61 57.8" stroke={strokeInk} strokeWidth="1.4" strokeLinecap="round" />
      {v.accessory === 'nath-pearl' && (
        <circle cx="55.8" cy="57.2" r="2" fill="#FBF6EE" stroke={strokeInk} strokeWidth="1" />
      )}

      {/* Natural Warm Smile */}
      {isAlert ? (
        <ellipse cx="60" cy="63.5" rx="3.2" ry="2.4" fill="#B64126" />
      ) : isListening ? (
        <circle cx="60" cy="63" r="2.2" fill="#B64126" />
      ) : isTeaching ? (
        <path
          d="M53.5 62 Q60 67.5 66.5 62"
          stroke={strokeInk}
          strokeWidth="1.9"
          strokeLinecap="round"
          fill="none"
        />
      ) : (
        <path
          d="M54 62 Q60 66.5 66 62"
          stroke={strokeInk}
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </svg>
  );
}
