'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Accordion } from '@/components/ui/accordion';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ModeToggle } from '@/components/mode-toggle';
import TextCustomizer from '@/components/editor/text-customizer';
import MobileNav from '@/components/ui/mobile-nav';

import { PlusIcon, ReloadIcon, Sparkles, Upload, Download } from '@radix-ui/react-icons';
import { Menu } from 'lucide-react';

import { removeBackground } from "@imgly/background-removal";

import '@/app/fonts.css';

const Page = () => {
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isImageSetupDone, setIsImageSetupDone] = useState<boolean>(false);
    const [removedBgImageUrl, setRemovedBgImageUrl] = useState<string | null>(null);
    const [textSets, setTextSets] = useState<Array<any>>([]);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const handleUploadImage = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setSelectedImage(imageUrl);
            await setupImage(imageUrl);
        }
    };

    const setupImage = async (imageUrl: string) => {
        try {
            const imageBlob = await removeBackground(imageUrl);
            const url = URL.createObjectURL(imageBlob);
            setRemovedBgImageUrl(url);
            setIsImageSetupDone(true);
        } catch (error) {
            console.error(error);
        }
    };

    const addNewTextSet = () => {
        const newId = Math.max(...textSets.map(set => set.id), 0) + 1;
        setTextSets(prev => [...prev, {
            id: newId,
            text: 'edit',
            fontFamily: 'Inter',
            top: 0,
            left: 0,
            color: 'white',
            fontSize: 200,
            fontWeight: 800,
            opacity: 1,
            shadowColor: 'rgba(0, 0, 0, 0.8)',
            shadowSize: 4,
            rotation: 0,
            tiltX: 0,
            tiltY: 0,
            letterSpacing: 0
        }]);
    };

    const handleAttributeChange = (id: number, attribute: string, value: any) => {
        setTextSets(prev => prev.map(set => 
            set.id === id ? { ...set, [attribute]: value } : set
        ));
    };

    const duplicateTextSet = (textSet: any) => {
        const newId = Math.max(...textSets.map(set => set.id), 0) + 1;
        setTextSets(prev => [...prev, { ...textSet, id: newId }]);
    };

    const removeTextSet = (id: number) => {
        setTextSets(prev => prev.filter(set => set.id !== id));
    };

    const saveCompositeImage = () => {
        if (!canvasRef.current || !isImageSetupDone) return;
    
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
    
        const bgImg = new (window as any).Image();
        bgImg.crossOrigin = "anonymous";
        bgImg.onload = () => {
            canvas.width = bgImg.width;
            canvas.height = bgImg.height;
    
            ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
    
            textSets.forEach(textSet => {
                ctx.save();
                
                ctx.font = `${textSet.fontWeight} ${textSet.fontSize * 3}px ${textSet.fontFamily}`;
                ctx.fillStyle = textSet.color;
                ctx.globalAlpha = textSet.opacity;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.letterSpacing = `${textSet.letterSpacing}px`;
    
                const x = canvas.width * (textSet.left + 50) / 100;
                const y = canvas.height * (50 - textSet.top) / 100;
    
                ctx.translate(x, y);
                
                const tiltXRad = (-textSet.tiltX * Math.PI) / 180;
                const tiltYRad = (-textSet.tiltY * Math.PI) / 180;
    
                ctx.transform(
                    Math.cos(tiltYRad),
                    Math.sin(0),
                    -Math.sin(0),
                    Math.cos(tiltXRad),
                    0,
                    0
                );
    
                ctx.rotate((textSet.rotation * Math.PI) / 180);
    
                if (textSet.letterSpacing === 0) {
                    ctx.fillText(textSet.text, 0, 0);
                } else {
                    const chars = textSet.text.split('');
                    let currentX = 0;
                    const totalWidth = chars.reduce((width, char, i) => {
                        const charWidth = ctx.measureText(char).width;
                        return width + charWidth + (i < chars.length - 1 ? textSet.letterSpacing : 0);
                    }, 0);
                    
                    currentX = -totalWidth / 2;
                    
                    chars.forEach((char, i) => {
                        const charWidth = ctx.measureText(char).width;
                        ctx.fillText(char, currentX + charWidth / 2, 0);
                        currentX += charWidth + textSet.letterSpacing;
                    });
                }
                ctx.restore();
            });
    
            if (removedBgImageUrl) {
                const removedBgImg = new (window as any).Image();
                removedBgImg.crossOrigin = "anonymous";
                removedBgImg.onload = () => {
                    ctx.drawImage(removedBgImg, 0, 0, canvas.width, canvas.height);
                    triggerDownload();
                };
                removedBgImg.src = removedBgImageUrl;
            } else {
                triggerDownload();
            }
        };
        bgImg.src = selectedImage || '';
    
        function triggerDownload() {
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = 'text-behind-image.png';
            link.href = dataUrl;
            link.click();
        }
    };
    
    return ( 
        <>
            <div className='flex flex-col h-[calc(100vh-56px)] relative overflow-hidden'>
                {/* Animated Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 via-purple-50/20 to-pink-50/30 dark:from-blue-950/20 dark:via-purple-950/10 dark:to-pink-950/20" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100/20 via-transparent to-transparent dark:from-blue-900/10" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-purple-100/20 via-transparent to-transparent dark:from-purple-900/10" />
                
                {/* Floating Elements */}
                <motion.div
                    className="absolute top-20 left-10 w-2 h-2 bg-blue-400/30 rounded-full"
                    animate={{
                        y: [0, -20, 0],
                        opacity: [0.3, 0.8, 0.3],
                    }}
                    transition={{
                        duration: 4,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                />
                <motion.div
                    className="absolute top-40 right-20 w-3 h-3 bg-purple-400/30 rounded-full"
                    animate={{
                        y: [0, 15, 0],
                        x: [0, 10, 0],
                        opacity: [0.2, 0.6, 0.2],
                    }}
                    transition={{
                        duration: 6,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 1,
                    }}
                />
                <motion.div
                    className="absolute bottom-40 left-1/4 w-1.5 h-1.5 bg-pink-400/40 rounded-full"
                    animate={{
                        y: [0, -25, 0],
                        opacity: [0.4, 0.9, 0.4],
                    }}
                    transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 2,
                    }}
                />

                <motion.header 
                    className='sticky top-0 z-10 bg-background/80 backdrop-blur-xl border-b border-border/20 flex flex-row items-center justify-between p-3 md:p-5 px-4 md:px-10 shadow-sm'
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                >
                    <motion.h2 
                        className="text-xl md:text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        whileHover={{ scale: 1.02 }}
                    >
                        <span className="block md:hidden flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-purple-500" />
                            Text Behind Image
                        </span>
                        <span className="hidden md:flex items-center gap-2">
                            <Sparkles className="w-6 h-6 text-purple-500" />
                            Text Behind Image Editor
                        </span>
                    </motion.h2>
                    
                    <motion.div 
                        className='flex gap-2 md:gap-4 items-center'
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            onChange={handleFileChange}
                            accept=".jpg, .jpeg, .png"
                        />
                        
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <Button 
                                onClick={handleUploadImage} 
                                size="sm" 
                                className="hidden md:flex md:size-default bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                            >
                                <Upload className="w-4 h-4 mr-2" />
                                Upload
                            </Button>
                        </motion.div>
                        
                        <AnimatePresence>
                            {selectedImage && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <Button 
                                        onClick={saveCompositeImage} 
                                        size="sm" 
                                        className="hidden md:flex md:size-default bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                                    >
                                        <Download className="w-4 h-4 mr-2" />
                                        Save
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                        
                        <motion.div
                            whileHover={{ rotate: 180 }}
                            transition={{ duration: 0.3 }}
                        >
                            <ModeToggle />
                        </motion.div>
                    </motion.div>
                </motion.header>
                
                <motion.div
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    transition={{ duration: 0.5, delay: 0.6 }}
                >
                    <Separator className="bg-gradient-to-r from-transparent via-border to-transparent" /> 
                </motion.div>
                
                <AnimatePresence mode="wait">
                    {selectedImage ? (
                        <motion.div 
                            className='flex flex-col md:flex-row items-start justify-start gap-4 md:gap-10 w-full h-full px-4 md:px-10 mt-2 pb-16 md:pb-4 overflow-auto relative z-10'
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.6 }}
                        >
                            <motion.div 
                                className="flex flex-col items-center md:items-start justify-start w-full md:w-1/2 gap-4"
                                initial={{ opacity: 0, x: -50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                            >
                                <canvas ref={canvasRef} style={{ display: 'none' }} />
                                
                                <motion.div 
                                    className="min-h-[300px] w-full max-w-[500px] p-2 md:p-4 border border-border/30 rounded-2xl relative overflow-hidden bg-gradient-to-br from-white/50 to-gray-50/30 dark:from-gray-900/50 dark:to-gray-800/30 backdrop-blur-sm shadow-2xl hover:shadow-3xl transition-all duration-500"
                                    whileHover={{ scale: 1.02, rotateY: 2 }}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                >
                                    <AnimatePresence>
                                        {isImageSetupDone ? (
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ duration: 0.6 }}
                                            >
                                                <Image
                                                    src={selectedImage} 
                                                    alt="Uploaded"
                                                    layout="fill"
                                                    objectFit="contain" 
                                                    objectPosition="center" 
                                                />
                                            </motion.div>
                                        ) : (
                                            <motion.div 
                                                className='absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-50/90 via-purple-50/80 to-pink-50/90 dark:from-blue-950/90 dark:via-purple-950/80 dark:to-pink-950/90 backdrop-blur-md'
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                            >
                                                <motion.div 
                                                    className="flex flex-col items-center gap-4 text-base md:text-lg font-semibold text-center px-4"
                                                    animate={{ y: [0, -10, 0] }}
                                                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                                >
                                                    <motion.div
                                                        animate={{ rotate: 360 }}
                                                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                                    >
                                                        <ReloadIcon className='h-8 w-8 text-purple-500' /> 
                                                    </motion.div>
                                                    <motion.span
                                                        className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
                                                        animate={{ opacity: [0.5, 1, 0.5] }}
                                                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                                    >
                                                        Analyzing picture...
                                                    </motion.span>
                                                    <div className="flex gap-1">
                                                        {[0, 1, 2].map((i) => (
                                                            <motion.div
                                                                key={i}
                                                                className="w-2 h-2 bg-purple-500 rounded-full"
                                                                animate={{ y: [0, -10, 0] }}
                                                                transition={{
                                                                    duration: 1,
                                                                    repeat: Infinity,
                                                                    delay: i * 0.2,
                                                                    ease: "easeInOut"
                                                                }}
                                                            />
                                                        ))}
                                                    </div>
                                                </motion.div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                    
                                    <AnimatePresence>
                                        {isImageSetupDone && textSets.map((textSet, index) => (
                                            <motion.div
                                                key={textSet.id}
                                                initial={{ opacity: 0, scale: 0.5 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.5 }}
                                                transition={{ duration: 0.4, delay: index * 0.1 }}
                                                style={{
                                                    position: 'absolute',
                                                    top: `${50 - textSet.top}%`,
                                                    left: `${textSet.left + 50}%`,
                                                    transform: `
                                                        translate(-50%, -50%) 
                                                        rotate(${textSet.rotation}deg)
                                                        perspective(1000px)
                                                        rotateX(${textSet.tiltX}deg)
                                                        rotateY(${textSet.tiltY}deg)
                                                    `,
                                                    color: textSet.color,
                                                    textAlign: 'center',
                                                    fontSize: `${textSet.fontSize}px`,
                                                    fontWeight: textSet.fontWeight,
                                                    fontFamily: textSet.fontFamily,
                                                    opacity: textSet.opacity,
                                                    letterSpacing: `${textSet.letterSpacing}px`,
                                                    transformStyle: 'preserve-3d',
                                                    textShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                                }}
                                            >
                                                {textSet.text}
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                    
                                    {removedBgImageUrl && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ duration: 0.6, delay: 0.3 }}
                                        >
                                            <Image
                                                src={removedBgImageUrl}
                                                alt="Removed bg"
                                                layout="fill"
                                                objectFit="contain" 
                                                objectPosition="center" 
                                                className="absolute top-0 left-0 w-full h-full"
                                            /> 
                                        </motion.div>
                                    )}
                                </motion.div>
                            </motion.div>

                            <motion.div 
                                className='flex flex-col w-full md:w-1/2'
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8, delay: 0.4 }}
                            >
                                <motion.div
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <Button 
                                        variant={'secondary'} 
                                        onClick={addNewTextSet} 
                                        className="mb-4 hidden md:flex bg-gradient-to-r from-purple-500/10 to-pink-500/10 hover:from-purple-500/20 hover:to-pink-500/20 border-purple-200/30 dark:border-purple-800/30 shadow-lg hover:shadow-xl transition-all duration-300"
                                    >
                                        <motion.div
                                            animate={{ rotate: [0, 90, 0] }}
                                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                        >
                                            <PlusIcon className='mr-2 w-4 h-4'/>
                                        </motion.div>
                                        Add New Text
                                    </Button>
                                </motion.div>
                                
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.6 }}
                                >
                                    <ScrollArea className="h-[calc(100vh-240px)] md:h-[calc(100vh-200px)] rounded-2xl border border-border/30 p-4 bg-gradient-to-br from-white/30 to-gray-50/20 dark:from-gray-900/30 dark:to-gray-800/20 backdrop-blur-sm shadow-xl">
                                        <Accordion type="single" collapsible className="w-full space-y-2">
                                            <AnimatePresence>
                                                {textSets.map((textSet, index) => (
                                                    <motion.div
                                                        key={textSet.id}
                                                        initial={{ opacity: 0, x: 20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: -20 }}
                                                        transition={{ duration: 0.4, delay: index * 0.1 }}
                                                    >
                                                        <TextCustomizer 
                                                            textSet={textSet}
                                                            handleAttributeChange={handleAttributeChange}
                                                            removeTextSet={removeTextSet}
                                                            duplicateTextSet={duplicateTextSet}
                                                        />
                                                    </motion.div>
                                                ))}
                                            </AnimatePresence>
                                        </Accordion>
                                    </ScrollArea>
                                </motion.div>
                            </motion.div>
                        </motion.div>
                    ) : (
                        <motion.div 
                            className='flex items-center justify-center flex-1 w-full p-4 text-center relative z-10'
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.8 }}
                        >
                            <motion.div 
                                className="max-w-lg space-y-6 p-8 rounded-3xl bg-gradient-to-br from-white/60 via-blue-50/40 to-purple-50/60 dark:from-gray-900/60 dark:via-blue-950/40 dark:to-purple-950/60 backdrop-blur-xl border border-white/20 shadow-2xl"
                                whileHover={{ scale: 1.02, rotateY: 5 }}
                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            >
                                <motion.div
                                    animate={{ 
                                        rotate: [0, 5, -5, 0],
                                        scale: [1, 1.1, 1]
                                    }}
                                    transition={{ 
                                        duration: 4, 
                                        repeat: Infinity,
                                        ease: "easeInOut"
                                    }}
                                >
                                    <Sparkles className="w-16 h-16 mx-auto text-purple-500 mb-4" />
                                </motion.div>
                                
                                <motion.h2 
                                    className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.2 }}
                                >
                                    Welcome to Text Behind Image Editor
                                </motion.h2>
                                
                                <motion.p 
                                    className="text-muted-foreground text-lg leading-relaxed"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.4 }}
                                >
                                    Upload an image to get started creating beautiful text-behind-image designs with stunning animations and effects.
                                </motion.p>
                                
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6, delay: 0.6 }}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <Button 
                                        onClick={handleUploadImage} 
                                        size="lg" 
                                        className="mt-6 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-white border-0 shadow-xl hover:shadow-2xl transition-all duration-500 text-lg px-8 py-6"
                                    >
                                        <Upload className="w-5 h-5 mr-2" />
                                        Upload an Image
                                    </Button>
                                </motion.div>
                            </motion.div>
                        </motion.div> 
                    )}
                </AnimatePresence> 
            </div>
            
            <MobileNav 
                isVisible={!!selectedImage}
                canSave={!!selectedImage && isImageSetupDone}
                onUpload={handleUploadImage}
                onSave={saveCompositeImage}
                onAddText={addNewTextSet}
            />
        </>
    );
}

export default Page;