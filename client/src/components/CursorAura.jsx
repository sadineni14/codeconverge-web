import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function CursorAura({ accent = 'indigo' }) {
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [label, setLabel] = useState('');

  const cursorX = useMotionValue(-200);
  const cursorY = useMotionValue(-200);

  const dotX = useSpring(cursorX, { stiffness: 900, damping: 45, mass: 0.2 });
  const dotY = useSpring(cursorY, { stiffness: 900, damping: 45, mass: 0.2 });

  const ringX = useSpring(cursorX, { stiffness: 260, damping: 28, mass: 0.55 });
  const ringY = useSpring(cursorY, { stiffness: 260, damping: 28, mass: 0.55 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    const onMove = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);

      const target = e.target instanceof Element
        ? e.target.closest('a, button, [data-cursor]')
        : null;

      setActive(Boolean(target));
      setLabel(target?.getAttribute('data-cursor') || '');
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => {
      cursorX.set(-200);
      cursorY.set(-200);
      setActive(false);
      setLabel('');
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [cursorX, cursorY]);

  if (!enabled) return null;

  const ringBorder =
    accent === 'amber'
      ? 'border-amber-400/75 bg-amber-400/10'
      : 'border-indigo-500/70 bg-indigo-500/10';

  const dotColor = accent === 'amber' ? 'bg-amber-400' : 'bg-indigo-500';

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* Soft ambient spotlight following cursor */}
      <motion.div
        style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
        className={`w-64 h-64 rounded-full blur-3xl opacity-20 ${
          accent === 'amber' ? 'bg-amber-400' : 'bg-indigo-500'
        }`}
      />

      {/* Trailing magnetic ring */}
      <motion.div
        style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          width: label ? 76 : active ? 44 : 28,
          height: label ? 28 : active ? 44 : 28,
          scale: pressed ? 0.84 : 1,
          borderRadius: label ? 999 : 999,
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        className={`fixed top-0 left-0 border flex items-center justify-center backdrop-blur-[1px] ${ringBorder}`}
      >
        {label && (
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white">
            {label}
          </span>
        )}
      </motion.div>

      {/* Crisp inner pointer dot */}
      <motion.div
        style={{ x: dotX, y: dotY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          scale: active ? 0.45 : pressed ? 1.4 : 1,
          opacity: label ? 0 : 1,
        }}
        transition={{ duration: 0.14 }}
        className={`fixed top-0 left-0 w-2 h-2 rounded-full ${dotColor}`}
      />
    </div>
  );
}
