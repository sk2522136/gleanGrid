import { motion, useScroll, useSpring } from 'framer-motion';

export default function GrowthLine() {
  const { scrollYProgress } = useScroll();
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return (
    <motion.div
      style={{ scaleY, transformOrigin: 'top' }}
      className="fixed right-0 top-0 z-[60] h-screen w-[3px] bg-[#86EF21]"
    />
  );
}