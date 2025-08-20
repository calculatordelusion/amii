'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Upload, Save, Settings, Plus, Sparkles } from 'lucide-react';

interface MobileNavProps {
  isVisible: boolean;
  canSave: boolean;
  onUpload: () => void;
  onSave: () => void;
  onAddText: () => void;
}

const MobileNav: React.FC<MobileNavProps> = ({
  isVisible,
  canSave,
  onUpload,
  onSave,
  onAddText
}) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div 
          className="md:hidden fixed bottom-0 left-0 right-0 bg-gradient-to-t from-background/95 via-background/90 to-background/80 backdrop-blur-xl border-t border-border/30 z-50 shadow-2xl"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <div className="flex items-center justify-around p-4 relative">
            {/* Animated background glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-pink-500/5 rounded-t-3xl" />
            
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={onUpload}
                className="flex flex-col items-center gap-1 relative bg-gradient-to-br from-blue-500/10 to-purple-500/10 hover:from-blue-500/20 hover:to-purple-500/20 border border-blue-200/20 dark:border-blue-800/20 rounded-2xl h-16 w-16 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Upload size={20} className="text-blue-600 dark:text-blue-400" />
                </motion.div>
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">Upload</span>
              </Button>
            </motion.div>
            
            <AnimatePresence>
              {canSave && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                >
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={onSave}
                    className="flex flex-col items-center gap-1 relative bg-gradient-to-br from-green-500/10 to-emerald-500/10 hover:from-green-500/20 hover:to-emerald-500/20 border border-green-200/20 dark:border-green-800/20 rounded-2xl h-16 w-16 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <motion.div
                      animate={{ y: [0, -2, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Save size={20} className="text-green-600 dark:text-green-400" />
                    </motion.div>
                    <span className="text-xs font-medium text-green-600 dark:text-green-400">Save</span>
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
            
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={onAddText}
                className="flex flex-col items-center gap-1 relative bg-gradient-to-br from-purple-500/10 to-pink-500/10 hover:from-purple-500/20 hover:to-pink-500/20 border border-purple-200/20 dark:border-purple-800/20 rounded-2xl h-16 w-16 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <motion.div
                  animate={{ rotate: [0, 90, 180, 270, 360] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                >
                  <Plus size={20} className="text-purple-600 dark:text-purple-400" />
                </motion.div>
                <span className="text-xs font-medium text-purple-600 dark:text-purple-400">Add Text</span>
              </Button>
            </motion.div>

            {/* Floating sparkle effects */}
            <motion.div
              className="absolute top-2 left-1/4 w-1 h-1 bg-blue-400 rounded-full"
              animate={{
                y: [0, -10, 0],
                opacity: [0.3, 1, 0.3],
                scale: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            <motion.div
              className="absolute top-3 right-1/3 w-1.5 h-1.5 bg-purple-400 rounded-full"
              animate={{
                y: [0, -8, 0],
                opacity: [0.2, 0.8, 0.2],
                scale: [0.3, 1.2, 0.3],
              }}
              transition={{
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5,
              }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MobileNav; 