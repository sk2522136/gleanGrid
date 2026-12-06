// client/src/components/home/Hero.jsx
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, CloudSun, Boxes } from 'lucide-react';
import { LogoMark } from '../Logo';

const chips = [
  { icon: ShieldCheck, text: 'Verified vendors' },
  { icon: Boxes, text: 'Oversell-proof stock' },
  { icon: CloudSun, text: '7-day farm forecast' },
];

export default function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#141B12]">
      <div className="absolute inset-0">
        <img
          src="https://media.base44.com/images/public/6b1478f2399edd5ccf5beaab/c7d8b9ec31396e3170badbc3216f1503_generated_9e4c79fa.png"
          alt="A green sprout breaking through dark soil in morning light"
          className="kenburns h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b1109]/90 via-[#0b1109]/65 to-[#0b1109]/25" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#F7F9F2] to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-6 pb-24 pt-32">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="mb-8 flex items-center gap-3"
        >
          <LogoMark className="h-12 w-12 floaty" />
          <span className="font-data text-xs uppercase tracking-[0.25em] text-[#86EF21]">
            Digital agronomy marketplace
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.15 }}
          className="max-w-3xl text-5xl font-semibold leading-[1.02] text-white sm:text-6xl lg:text-7xl"
        >
          Trade the harvest with <em className="text-[#86EF21]">trust</em>, not guesswork.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.45 }}
          className="mt-6 max-w-xl text-lg leading-relaxed text-white/80"
        >
          GleanGrid links verified farmers and buyers with clear grades, live stock, safe reservations and pickup slots, all backed by local weather context.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="mt-9 flex flex-wrap gap-3"
        >
          <Link
            to="/marketplace"
            className="group inline-flex items-center gap-2 rounded-full bg-[#86EF21] px-7 py-3.5 font-semibold text-[#141B12] transition-transform hover:scale-105"
          >
            Browse marketplace <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/register"
            className="rounded-full border border-white/40 px-7 py-3.5 font-medium text-white backdrop-blur transition-colors hover:bg-white/10"
          >
            Create account
          </Link>
        </motion.div>

       <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-7 flex flex-wrap gap-3"
        >
          {chips.map(({ icon: Icon, text }) => (
            <span
              key={text}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-white backdrop-blur-md hairline"
            >
              <Icon className="h-4 w-4 text-[#86EF21]" /> {text}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}