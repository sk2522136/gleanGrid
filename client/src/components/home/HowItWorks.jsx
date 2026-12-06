// client/src/components/home/HowItWorks.jsx
import { UserPlus, BadgeCheck, Search, Boxes, CalendarClock, PackageCheck } from 'lucide-react';
import Reveal from '../Reveal';

const steps = [
  { icon: UserPlus, title: 'Register', text: 'Vendors and buyers sign up with email. Verifiers and admins are created by the platform.' },
  { icon: BadgeCheck, title: 'Get verified', text: 'Vendors upload documents and a verifier approves or rejects them with a note.' },
  { icon: Search, title: 'List and search', text: 'Verified vendors publish produce. Buyers filter by grade, price, quantity and area.' },
  { icon: Boxes, title: 'Reserve stock', text: 'Reservations are checked against available stock, so nothing is oversold.' },
  { icon: CalendarClock, title: 'Book pickup', text: 'Buyers choose one pickup slot per order after the vendor accepts.' },
  { icon: PackageCheck, title: 'Collect', text: 'Vendor marks the order complete. Every stock change is logged in the ledger.' },
];

export default function HowItWorks() {
  return (
    <section id="how" className="bg-[#EEF2E6]/70 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <p className="font-data text-xs uppercase tracking-[0.25em] text-slate-500">How it works</p>
        <h2 className="mt-3 max-w-2xl text-4xl font-semibold sm:text-5xl">
          From farm gate to pickup in six steps
        </h2>
        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.08}>
              <div className="plate h-full rounded-3xl bg-white p-7 transition-transform hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#141B12] text-[#86EF21]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-data text-sm text-slate-400">0{i + 1}</span>
                </div>
                <h3 className="mt-6 text-xl font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}