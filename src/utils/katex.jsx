import { useEffect, useRef } from 'react';
import katex from 'katex';

export function KaTeX({ latex, display = false, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current && latex) {
      try {
        katex.render(latex, ref.current, {
          throwOnError: false,
          displayMode: display,
        });
      } catch (e) {
        ref.current.textContent = latex;
      }
    }
  }, [latex, display]);

  return <span ref={ref} className={className} dir="ltr" style={{ display: display ? 'block' : 'inline' }} />;
}
