import { useEffect, useRef } from 'react';
import { useSignal } from '@preact/signals-react';
import { useSignals } from '@preact/signals-react/runtime';
import { KaTeX } from '../../utils/katex.jsx';
import { submitAnswer, nextQuestion } from '../../signals/appSignals.js';

// ── Drawing utilities ─────────────────────────────────────────────────────────

function drawGrid(ctx, W, H, xRange, yRange) {
  const [x0, x1] = xRange;
  const [y0, y1] = yRange;
  const toCanvasX = (x) => ((x - x0) / (x1 - x0)) * W;
  const toCanvasY = (y) => H - ((y - y0) / (y1 - y0)) * H;

  ctx.strokeStyle = 'rgba(37,99,235,0.08)';
  ctx.lineWidth = 0.5;

  // grid lines
  for (let x = Math.ceil(x0); x <= x1; x++) {
    ctx.beginPath();
    ctx.moveTo(toCanvasX(x), 0);
    ctx.lineTo(toCanvasX(x), H);
    ctx.stroke();
  }
  for (let y = Math.ceil(y0); y <= y1; y++) {
    ctx.beginPath();
    ctx.moveTo(0, toCanvasY(y));
    ctx.lineTo(W, toCanvasY(y));
    ctx.stroke();
  }

  // axes
  ctx.strokeStyle = 'rgba(13,27,62,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, toCanvasY(0));
  ctx.lineTo(W, toCanvasY(0));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(toCanvasX(0), 0);
  ctx.lineTo(toCanvasX(0), H);
  ctx.stroke();

  // labels
  ctx.fillStyle = 'rgba(13,27,62,0.38)';
  ctx.font = '11px Heebo, sans-serif';
  ctx.textAlign = 'center';
  for (let x = Math.ceil(x0); x <= x1; x += 1) {
    if (x === 0) continue;
    ctx.fillText(String(x), toCanvasX(x), toCanvasY(0) + 14);
  }
  ctx.textAlign = 'right';
  for (let y = Math.ceil(y0); y <= y1; y += 1) {
    if (y === 0) continue;
    ctx.fillText(String(y), toCanvasX(0) - 4, toCanvasY(y) + 4);
  }

  return { toCanvasX, toCanvasY };
}

function drawParabola(ctx, cfg, W, H) {
  const { a, b, c, xRange, yRange } = cfg;
  const { toCanvasX, toCanvasY } = drawGrid(ctx, W, H, xRange, yRange);

  ctx.beginPath();
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, '#2563eb');
  grad.addColorStop(1, '#06b6d4');
  ctx.strokeStyle = grad;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = 'rgba(37,99,235,0.35)';
  ctx.shadowBlur = 6;
  let first = true;
  for (let px = 0; px <= W; px++) {
    const x = xRange[0] + (px / W) * (xRange[1] - xRange[0]);
    const y = a * x * x + b * x + c;
    const cy = toCanvasY(y);
    if (cy < -H || cy > 2 * H) { first = true; continue; }
    if (first) { ctx.moveTo(px, cy); first = false; }
    else ctx.lineTo(px, cy);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function drawCubic(ctx, cfg, W, H) {
  const { a, b, c, d, xRange, yRange } = cfg;
  const { toCanvasX, toCanvasY } = drawGrid(ctx, W, H, xRange, yRange);

  ctx.beginPath();
  const gradC = ctx.createLinearGradient(0, 0, W, 0);
  gradC.addColorStop(0, '#7c3aed');
  gradC.addColorStop(1, '#4f46e5');
  ctx.strokeStyle = gradC;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = 'rgba(124,58,237,0.35)';
  ctx.shadowBlur = 6;
  let first = true;
  for (let px = 0; px <= W; px++) {
    const x = xRange[0] + (px / W) * (xRange[1] - xRange[0]);
    const y = a * x ** 3 + b * x ** 2 + c * x + d;
    const cy = toCanvasY(y);
    if (cy < -H || cy > 2 * H) { first = true; continue; }
    if (first) { ctx.moveTo(px, cy); first = false; }
    else ctx.lineTo(px, cy);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function drawIntegral(ctx, cfg, W, H) {
  const { a, b, c, xFrom, xTo, xRange, yRange } = cfg;
  const { toCanvasX, toCanvasY } = drawGrid(ctx, W, H, xRange, yRange);

  const fn = (x) => a * x * x + b * x + c;

  // shaded area
  ctx.beginPath();
  ctx.fillStyle = 'rgba(37,99,235,0.10)';
  ctx.moveTo(toCanvasX(xFrom), toCanvasY(0));
  for (let px = toCanvasX(xFrom); px <= toCanvasX(xTo); px++) {
    const x = xRange[0] + (px / W) * (xRange[1] - xRange[0]);
    ctx.lineTo(px, toCanvasY(fn(x)));
  }
  ctx.lineTo(toCanvasX(xTo), toCanvasY(0));
  ctx.closePath();
  ctx.fill();

  // curve
  ctx.beginPath();
  const gradI = ctx.createLinearGradient(0, 0, W, 0);
  gradI.addColorStop(0, '#2563eb');
  gradI.addColorStop(1, '#06b6d4');
  ctx.strokeStyle = gradI;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = 'rgba(37,99,235,0.3)';
  ctx.shadowBlur = 5;
  let first = true;
  for (let px = 0; px <= W; px++) {
    const x = xRange[0] + (px / W) * (xRange[1] - xRange[0]);
    const y = fn(x);
    const cy = toCanvasY(y);
    if (cy < -H || cy > 2 * H) { first = true; continue; }
    if (first) { ctx.moveTo(px, cy); first = false; }
    else ctx.lineTo(px, cy);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;

  // integration bounds labels
  ctx.fillStyle = '#1d4ed8';
  ctx.font = 'bold 13px Heebo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('a=' + xFrom, toCanvasX(xFrom), toCanvasY(0) + 18);
  ctx.fillText('b=' + xTo, toCanvasX(xTo), toCanvasY(0) + 18);
}

function drawSine(ctx, cfg, W, H) {
  const { a, b, c, d, xRange, yRange } = cfg;
  const { toCanvasX, toCanvasY } = drawGrid(ctx, W, H, xRange, yRange);
  const toRad = (deg) => (deg * Math.PI) / 180;

  ctx.beginPath();
  const gradS = ctx.createLinearGradient(0, 0, W, 0);
  gradS.addColorStop(0, '#059669');
  gradS.addColorStop(1, '#06b6d4');
  ctx.strokeStyle = gradS;
  ctx.lineWidth = 2.5;
  ctx.shadowColor = 'rgba(16,185,129,0.3)';
  ctx.shadowBlur = 5;
  let first = true;
  for (let px = 0; px <= W; px++) {
    const xDeg = xRange[0] + (px / W) * (xRange[1] - xRange[0]);
    const y = a * Math.sin(b * toRad(xDeg) + c) + d;
    const cy = toCanvasY(y);
    if (first) { ctx.moveTo(px, cy); first = false; }
    else ctx.lineTo(px, cy);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function drawCircle(ctx, cfg, W, H) {
  const { cx, cy, r, xRange, yRange } = cfg;
  const { toCanvasX, toCanvasY } = drawGrid(ctx, W, H, xRange, yRange);
  const scaleX = W / (xRange[1] - xRange[0]);

  ctx.beginPath();
  ctx.arc(toCanvasX(cx), toCanvasY(cy), r * scaleX, 0, Math.PI * 2);
  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth = 2.5;
  ctx.shadowColor = 'rgba(37,99,235,0.3)';
  ctx.shadowBlur = 8;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(37,99,235,0.06)';
  ctx.fill();
}

function drawTriangle(ctx, cfg, W, H) {
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = '#4f46e5';
  ctx.lineWidth = 2;
  ctx.fillStyle = 'rgba(79,70,229,0.08)';

  const pts = [[W * 0.1, H * 0.9], [W * 0.9, H * 0.9], [W * 0.1, H * 0.1]];
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  pts.forEach((p) => ctx.lineTo(p[0], p[1]));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#3730a3';
  ctx.font = 'bold 14px Heebo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('90°', pts[0][0] + 22, pts[0][1] - 10);
  ctx.fillText('30°', pts[1][0] - 25, pts[1][1] - 10);
  ctx.fillText('?', pts[2][0] + 20, pts[2][1] + 20);

  // right angle marker
  ctx.strokeStyle = '#4f46e5';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pts[0][0], pts[0][1] - 16, 16, 16);
}

function drawSquare(ctx, cfg, W, H) {
  ctx.clearRect(0, 0, W, H);
  const s = Math.min(W, H) * 0.6;
  const ox = (W - s) / 2, oy = (H - s) / 2;
  ctx.strokeStyle = '#4f46e5';
  ctx.lineWidth = 2;
  ctx.fillStyle = 'rgba(79,70,229,0.07)';
  ctx.fillRect(ox, oy, s, s);
  ctx.strokeRect(ox, oy, s, s);

  // diagonal
  ctx.beginPath();
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.moveTo(ox, oy);
  ctx.lineTo(ox + s, oy + s);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#1d4ed8';
  ctx.font = '13px Heebo, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('a = ' + cfg.side, W / 2, oy - 8);
  ctx.fillText('d = ?', W / 2 + 20, H / 2 - 10);
}

const DRAWERS = {
  parabola: drawParabola,
  cubic: drawCubic,
  integral: drawIntegral,
  sine: drawSine,
  circle: drawCircle,
  triangle: drawTriangle,
  square: drawSquare,
};

// ── Component ─────────────────────────────────────────────────────────────────

export function CanvasQuestion({ question }) {
  useSignals();
  const canvasRef = useRef(null);
  const selected = useSignal(null);
  const revealed = useSignal(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#f6f9ff');
    bgGrad.addColorStop(1, '#eef3ff');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);
    const draw = DRAWERS[question.canvasType];
    if (draw) draw(ctx, question.canvasConfig, W, H);
  }, [question]);

  function handleSelect(option) {
    if (revealed.value) return;
    selected.value = option;
    revealed.value = true;
    submitAnswer(question.id, option, option === question.answer);
  }

  const selected$ = selected.value;
  const revealed$ = revealed.value;

  return (
    <div className="question-body">
      <div className="question-text">
        <p>{question.question}</p>
        {question.latex && (
          <div className="latex-display">
            <KaTeX latex={question.latex} display />
          </div>
        )}
      </div>

      <div className="canvas-wrapper">
        <canvas
          ref={canvasRef}
          width={480}
          height={300}
          className="math-canvas"
        />
      </div>

      <div className="options-grid">
        {question.options.map((option, i) => {
          const isSelected = selected$ === option;
          const isCorrect = option === question.answer;
          let cls = 'option-btn';
          if (revealed$) {
            if (isCorrect) cls += ' correct';
            else if (isSelected && !isCorrect) cls += ' wrong';
            else cls += ' dimmed';
          }
          return (
            <button key={i} className={cls} onClick={() => handleSelect(option)} disabled={revealed$}>
              <span className="option-letter">{String.fromCharCode(65 + i)}</span>
              <span className="option-text">{option}</span>
              {revealed$ && isCorrect && <span className="option-icon">✓</span>}
              {revealed$ && isSelected && !isCorrect && <span className="option-icon">✗</span>}
            </button>
          );
        })}
      </div>

      {revealed$ && (
        <div className={`explanation ${selected$ === question.answer ? 'explanation-correct' : 'explanation-wrong'}`}>
          <strong>{selected$ === question.answer ? '✓ נכון!' : '✗ לא נכון'}</strong>
          <p>{question.explanation}</p>
          <button className="next-btn" onClick={() => nextQuestion()}>
            שאלה הבאה ←
          </button>
        </div>
      )}
    </div>
  );
}
