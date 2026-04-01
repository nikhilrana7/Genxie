'use client';

import React from 'react';
import { HomeIcon, ScrollText } from 'lucide-react';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import { useNewDocument } from '../context/NewDocumentContext';

const Navbar = () => {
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
      icon: <HomeIcon className="h-6 w-6 text-slate-900" aria-hidden />,
      action: goHome,
    },
    {
      title: 'New Document',
      icon: <ScrollText className="h-6 w-6 text-slate-900" aria-hidden />,
      action: goNewDocument,
    },
  ];

  return (
    <motion.nav
      className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 transform items-center space-x-3 rounded-full bg-black/90 px-3 py-2 shadow-lg backdrop-blur-lg"
      aria-label="Primary bottom navigation"
    >
      {data.map((item, idx) => (
        <motion.button
          key={idx}
          type="button"
          className="group relative flex cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          onClick={() => item.action()}
          whileHover={{ scale: 1.12 }}
          transition={{ type: 'spring', stiffness: 300 }}
          aria-label={item.title}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white transition-colors group-hover:bg-slate-200">
            {item.icon}
          </span>
          <span className="pointer-events-none absolute top-[-30px] left-1/2 z-[70] -translate-x-1/2 whitespace-nowrap rounded-md bg-black/80 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            {item.title}
          </span>
        </motion.button>
      ))}
    </motion.nav>
  );
};

export default Navbar;
