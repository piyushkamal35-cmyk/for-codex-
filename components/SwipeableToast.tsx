import React, { useState } from 'react';
import { motion, PanInfo, useMotionValue, useTransform, animate } from 'motion/react';
import { Toast, ToastBar, toast } from 'react-hot-toast';

interface SwipeableToastProps {
  t: Toast;
}

const SWIPE_DISTANCE_THRESHOLD = 48;
const SWIPE_VELOCITY_THRESHOLD = 320;

export const SwipeableToast: React.FC<SwipeableToastProps> = ({ t }) => {
  const x = useMotionValue(0);
  const opacity = useTransform(x, [-150, 0, 150], [0.2, 1, 0.2]);
  const [isSwipedOut, setIsSwipedOut] = useState(false);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ): void => {
    if (isSwipedOut) return;

    const absOffset = Math.abs(info.offset.x);
    const absVelocity = Math.abs(info.velocity.x);

    if (absOffset > SWIPE_DISTANCE_THRESHOLD || absVelocity > SWIPE_VELOCITY_THRESHOLD) {
      const direction =
        info.offset.x !== 0
          ? Math.sign(info.offset.x)
          : Math.sign(info.velocity.x) || 1;

      setIsSwipedOut(true);
      void animate(x, direction * 320, {
        duration: 0.18,
        ease: [0.42, 0, 0.58, 1],
      }).then(() => {
        toast.remove(t.id);
      });
      return;
    }

    void animate(x, 0, {
      type: 'spring',
      stiffness: 420,
      damping: 28,
    });
  };

  return (
    <motion.div
      drag={isSwipedOut ? false : 'x'}
      dragMomentum={false}
      dragElastic={0.85}
      onDragEnd={handleDragEnd}
      style={{
        x,
        opacity,
        pointerEvents: 'auto',
        touchAction: 'pan-y',
      }}
      className="cursor-grab active:cursor-grabbing select-none"
    >
      <ToastBar
        toast={t}
        position="top-center"
        style={{
          animation:
            t.visible || isSwipedOut
              ? 'toastPopIn 0.38s cubic-bezier(0.42, 0, 0.58, 1) forwards'
              : 'toastPopOut 0.28s cubic-bezier(0.42, 0, 0.58, 1) forwards',
        }}
      />
    </motion.div>
  );
};
