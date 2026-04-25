'use client';

import React from 'react';
import { HomeIcon, ScrollText } from 'lucide-react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { useNewDocument } from '../context/NewDocumentContext';

const Navbar = ({ isDark = true }) => {
  const router = useRouter();
  const newDoc = useNewDocument();

  const isDocumentPage = router.pathname === '/DocumentGenerate';

  const goHome = () => {
    router.push('/');
  };

  const goNewDocument = () => {
    if (isDocumentPage && newDoc?.requestNewDocument) {
      newDoc.requestNewDocument();
    } else {
      router.push('/DocumentGenerate');
    }
  };

  const data = [
      {
      title: 'Home',
      icon: <HomeIcon className={`h-5 w-5 ${isDark ? 'text-slate-100' : 'text-slate-800'}`} aria-hidden />,
      action: goHome,
      active: router.pathname === '/',
    },
    {
      title: 'New Document',
      icon: <ScrollText className={`h-5 w-5 ${isDark ? 'text-slate-100' : 'text-slate-800'}`} aria-hidden />,
      action: goNewDocument,
      active: isDocumentPage,
    },
  ];

  return (
    <motion.nav
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className={`flex items-center gap-3 rounded-full border px-3 py-2 shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-xl ${
        isDark ? 'border-white/10 bg-slate-950/90' : 'border-slate-200 bg-white/90 shadow-slate-200/50'
      }`}
      aria-label="Primary bottom navigation"
    >
      {data.map((item, idx) => (
        <motion.button
          key={idx}
          type="button"
          className={`group relative flex cursor-pointer items-center justify-center rounded-full border px-3 py-3 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 ${
            item.active
              ? isDark
                ? 'border-cyan-300/30 bg-cyan-300/10'
                : 'border-sky-300/40 bg-sky-100'
              : isDark
                ? 'border-transparent bg-white/5 hover:border-white/15 hover:bg-white/10'
                : 'border-transparent bg-slate-50 hover:border-slate-200 hover:bg-white'
          }`}
          onClick={() => item.action()}
          whileHover={{ scale: 1.08, y: -2 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 320, damping: 20 }}
          aria-label={item.title}
        >
          <span className={`flex h-10 w-10 items-center justify-center rounded-full ring-1 transition ${
            isDark ? 'bg-white/10 ring-white/10 group-hover:bg-white/15' : 'bg-slate-100 ring-slate-200 group-hover:bg-white'
          }`}>
            {item.icon}
          </span>
          <span className={`pointer-events-none absolute top-[-34px] left-1/2 z-[70] -translate-x-1/2 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 ${
            isDark ? 'border-white/10 bg-slate-950/90 text-white shadow-black/20' : 'border-slate-200 bg-white text-slate-800 shadow-slate-200/50'
          }`}>
            {item.title}
          </span>
        </motion.button>
      ))}
    </motion.nav>
  );
};

export default Navbar;
