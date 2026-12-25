type CSSVarStyle = Record<string, string | number>;

type PaperSpec = {
  dx: number;
  dy: number;
  rot: number;
  delay: number;
  duration: number;
  tone: 'cream' | 'gold' | 'coral' | 'mint' | 'violet';
  scale: number;
};

const ROUND_PAPERS: PaperSpec[] = [
  { dx: -135, dy: -110, rot: -38, delay: 0.0, duration: 2.8, tone: 'cream', scale: 1.0 },
  { dx: -95, dy: -145, rot: 28, delay: 0.08, duration: 3.1, tone: 'gold', scale: 0.92 },
  { dx: -62, dy: -125, rot: -22, delay: 0.14, duration: 2.7, tone: 'coral', scale: 0.88 },
  { dx: -30, dy: -160, rot: 42, delay: 0.04, duration: 3.2, tone: 'mint', scale: 0.95 },
  { dx: 0, dy: -170, rot: -18, delay: 0.1, duration: 3.0, tone: 'cream', scale: 1.05 },
  { dx: 34, dy: -155, rot: 32, delay: 0.16, duration: 2.9, tone: 'violet', scale: 0.9 },
  { dx: 68, dy: -130, rot: -44, delay: 0.06, duration: 3.1, tone: 'gold', scale: 0.96 },
  { dx: 102, dy: -145, rot: 26, delay: 0.12, duration: 2.8, tone: 'coral', scale: 0.88 },
  { dx: 140, dy: -112, rot: 40, delay: 0.03, duration: 3.0, tone: 'mint', scale: 1.0 },
  { dx: -118, dy: -82, rot: 54, delay: 0.25, duration: 3.1, tone: 'violet', scale: 0.84 },
  { dx: -76, dy: -98, rot: -52, delay: 0.32, duration: 2.9, tone: 'cream', scale: 0.9 },
  { dx: -42, dy: -138, rot: 18, delay: 0.22, duration: 3.2, tone: 'gold', scale: 0.86 },
  { dx: 18, dy: -142, rot: -30, delay: 0.28, duration: 3.0, tone: 'coral', scale: 0.92 },
  { dx: 54, dy: -102, rot: 48, delay: 0.36, duration: 2.8, tone: 'cream', scale: 0.85 },
  { dx: 88, dy: -92, rot: -36, delay: 0.24, duration: 3.1, tone: 'mint', scale: 0.9 },
  { dx: 124, dy: -78, rot: 60, delay: 0.3, duration: 2.9, tone: 'gold', scale: 0.84 },
  { dx: -14, dy: -116, rot: 24, delay: 0.42, duration: 3.0, tone: 'violet', scale: 0.86 },
  { dx: 12, dy: -126, rot: -26, delay: 0.48, duration: 3.1, tone: 'cream', scale: 0.92 }
];

type BurstSpec = {
  x: string;
  y: string;
  delay: number;
  scale: number;
  colors: [string, string, string];
};

const FIREWORK_BURSTS: BurstSpec[] = [
  { x: '50%', y: '18%', delay: 0.0, scale: 1.15, colors: ['#ffd166', '#ff5e7e', '#ffffff'] },
  { x: '20%', y: '24%', delay: 0.28, scale: 0.95, colors: ['#4cc9f0', '#ffd166', '#c084fc'] },
  { x: '80%', y: '22%', delay: 0.45, scale: 1.0, colors: ['#34d399', '#ffd166', '#ff7b54'] },
  { x: '34%', y: '12%', delay: 0.78, scale: 0.9, colors: ['#ff5e7e', '#4cc9f0', '#ffd166'] },
  { x: '68%', y: '14%', delay: 0.95, scale: 0.95, colors: ['#c084fc', '#34d399', '#ffffff'] },
  { x: '15%', y: '44%', delay: 1.25, scale: 0.85, colors: ['#ffd166', '#fb923c', '#ff5e7e'] },
  { x: '86%', y: '42%', delay: 1.4, scale: 0.88, colors: ['#4cc9f0', '#34d399', '#ffd166'] },
  { x: '50%', y: '32%', delay: 1.65, scale: 1.1, colors: ['#ffd166', '#ff5e7e', '#4cc9f0'] }
];

const SPARK_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

export function RoundPapersCelebration() {
  return (
    <div className="papers-stage" aria-hidden="true">
      {ROUND_PAPERS.map((p, idx) => (
        <span
          key={idx}
          className={`flying-paper tone-${p.tone}`}
          style={
            {
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
              '--rot': `${p.rot}deg`,
              '--delay': `${p.delay}s`,
              '--dur': `${p.duration}s`,
              '--scale': p.scale
            } as CSSVarStyle
          }
        />
      ))}
    </div>
  );
}

export function FireworksCelebration() {
  return (
    <div className="fireworks-stage" aria-hidden="true">
      {FIREWORK_BURSTS.map((burst, bIdx) => (
        <div
          key={bIdx}
          className="firework-burst"
          style={
            {
              left: burst.x,
              top: burst.y,
              '--burst-delay': `${burst.delay}s`,
              '--burst-scale': burst.scale
            } as CSSVarStyle
          }
        >
          <span className="firework-core" style={{ background: burst.colors[0] }} />
          {SPARK_ANGLES.map((angle, sIdx) => (
            <span
              key={angle}
              className="firework-spark"
              style={
                {
                  '--angle': `${angle}deg`,
                  '--spark-color': burst.colors[sIdx % burst.colors.length],
                  '--dist': sIdx % 2 === 0 ? '68px' : '48px'
                } as CSSVarStyle
              }
            />
          ))}
        </div>
      ))}
    </div>
  );
}
