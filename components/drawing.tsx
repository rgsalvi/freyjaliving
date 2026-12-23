import type { ReactNode } from "react";

/** Drawn like the logo: a brick outline, coral shapes and one touch of gold. */
const drawings = {
  lamp: (
    <>
      <path className="glow" d="M148 150 62 292H338L252 150Z" />
      <path d="M200 0V62" />
      <path
        className="coral"
        d="M118 150C118 98 154 62 200 62S282 98 282 150C256 141 228 137 200 137S144 141 118 150Z"
      />
      <path d="M166 139C164 110 176 80 200 62M234 139C236 110 224 80 200 62" />
      <path
        className="gold"
        d="M176 138C176 172 224 172 224 138C208 136 192 136 176 138Z"
      />
      <path
        className="paper"
        d="M124 262 200 274V292L112 280ZM276 262 200 274V292L288 280Z"
      />
      <path
        className="paper"
        d="M124 262C150 246 180 250 200 274C220 250 250 246 276 262C250 258 222 262 200 274C178 262 150 258 124 262Z"
      />
      <path d="M62 292H338" />
    </>
  ),
  linen: (
    <>
      <path
        className="paper"
        d="M96 236H296C312 236 318 246 318 260S312 284 296 284H96C80 284 74 274 74 260S80 236 96 236Z"
      />
      <path d="M318 260H112" />
      <path
        className="coral"
        d="M104 188H300C316 188 322 198 322 212S316 236 300 236H104C88 236 82 226 82 212S88 188 104 188Z"
      />
      <path d="M82 212H288" />
      <path
        className="paper"
        d="M108 140H288C304 140 310 150 310 164S304 188 288 188H108C92 188 86 178 86 164S92 140 108 140Z"
      />
      <path d="M310 164H122" />
      <g transform="translate(206 104)">
        {[0, 72, 144, 216, 288].map((turn) => (
          <path
            key={turn}
            className="blush"
            transform={`rotate(${turn})`}
            d="M0 0C-30 -12 -34 -50 -6 -62C18 -56 24 -24 0 0Z"
          />
        ))}
        <circle className="gold" r="9" />
      </g>
      <path d="M52 284H348" />
    </>
  ),
  thread: (
    <>
      <path d="M0 214C40 236 70 214 84 176C102 126 168 110 184 150C200 194 116 232 96 188C78 146 134 92 180 112C228 134 202 216 150 214C98 210 104 128 158 130C216 134 214 196 172 208C140 216 116 176 142 152C172 126 222 160 236 196C246 222 262 224 278 206" />
      <path
        className="coral"
        d="M278 206C246 200 226 166 240 146C258 126 284 160 278 206Z"
      />
      <path
        className="coral"
        d="M278 206C278 160 308 128 326 146C340 166 314 200 278 206Z"
      />
      <path d="M278 206C270 234 262 250 244 264M278 206C288 236 318 246 400 238" />
      <circle className="gold" cx="278" cy="206" r="10" />
    </>
  ),
  breakfast: (
    <>
      <path d="M128 112C108 92 146 78 128 52M164 112C144 92 182 78 164 52" />
      <path
        className="coral"
        d="M78 140H214C214 204 190 244 146 244S78 204 78 140Z"
      />
      <path d="M210 164C254 152 256 212 200 212" />
      <path
        className="paper"
        d="M44 244H246C240 262 226 270 208 270H82C64 270 50 262 44 244Z"
      />
      <path
        className="paper"
        d="M222 252H386C380 264 370 270 356 270H252C238 270 228 264 222 252Z"
      />
      <path
        className="crust"
        d="M236 252C222 222 256 200 304 200S386 222 372 252Z"
      />
      <path d="M256 236 262 232M276 244 283 241M344 240 351 243M352 224 358 228M322 246H329" />
      <path
        className="gold"
        d="M276 192 306 182 336 192V206C330 210 330 224 323 224S316 212 306 212 290 210 276 206Z"
      />
      <path d="M276 192 306 200 336 192M306 200V212" />
      <path d="M20 270H392" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type DrawingName = keyof typeof drawings;

/** Decoration only, so it is hidden from screen readers. */
export function Drawing({ name }: { name: DrawingName }) {
  return (
    <svg
      className="drawing"
      viewBox="0 0 400 320"
      aria-hidden="true"
      focusable="false"
    >
      {drawings[name]}
    </svg>
  );
}
