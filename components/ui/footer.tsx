'use client';

import React from 'react';
import { motion } from 'framer-motion';

const Footer = () => {
  return (
    <motion.footer 
      className="w-full border-t border-border/20 py-6 px-6 md:px-10 bg-gradient-to-r from-background via-background/95 to-background backdrop-blur-sm"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
    >
      <div className="container flex items-center justify-center">
        <motion.div 
          className="text-sm text-muted-foreground/80 font-medium"
          whileHover={{ scale: 1.05 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        >
          © {new Date().getFullYear()} Text Behind Image - Crafted with ❤️
        </motion.div>
      </div>
    </motion.footer>
  );
};

export default Footer; 