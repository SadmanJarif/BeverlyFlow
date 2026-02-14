"use client";

import { useState, useRef, ChangeEvent, useEffect, DragEvent } from "react";
import { Upload, Download, RefreshCw, X, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function ImageConverter({ from, to }: { from: "png" | "jpg" | "jpeg"; to: "png" | "jpg" | "jpeg" }) {
    const [file, setFile] = useState<File | null>(null);
    const [originalPreview, setOriginalPreview] = useState<string | null>(null);
    const [convertedPreview, setConvertedPreview] = useState<string | null>(null);
    const [quality, setQuality] = useState<number>(90);
    const [fileInfo, setFileInfo] = useState<{ originalSize: string; newSize: string } | null>(null);
    const [isConverting, setIsConverting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Format file size
    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    };

    const processFile = (selectedFile: File) => {
        // Validate file type
        const validTypes = from === 'png' ? ['image/png'] : ['image/jpeg', 'image/jpg'];
        if (!validTypes.includes(selectedFile.type)) {
            alert(`Please upload a ${from.toUpperCase()} file`);
            return;
        }

        setFile(selectedFile);

        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result as string;
            setOriginalPreview(result);
            convertImage(result, quality, selectedFile.size);
        };
        reader.readAsDataURL(selectedFile);
    };

    const convertImage = (imgSrc: string, qualityValue: number, originalSizeBytes: number) => {
        setIsConverting(true);
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;

            const ctx = canvas.getContext('2d');
            if (ctx) {
                // Draw white background for JPG (transparency handling)
                if (to === 'jpg' || to === 'jpeg') {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                ctx.drawImage(img, 0, 0);

                // Convert
                const mimeType = to === 'png' ? 'image/png' : 'image/jpeg';
                const dataUrl = canvas.toDataURL(mimeType, qualityValue / 100);
                setConvertedPreview(dataUrl);

                // Calculate new size
                const base64Length = dataUrl.length - `data:${mimeType};base64,`.length;
                const sizeInBytes = (base64Length * 3) / 4;

                setFileInfo({
                    originalSize: formatFileSize(originalSizeBytes),
                    newSize: formatFileSize(sizeInBytes)
                });
                setIsConverting(false);
            }
        };
        img.src = imgSrc;
    };

    // Re-convert when quality changes
    useEffect(() => {
        if (originalPreview && file) {
            // Debounce slightly for slider performance
            const timer = setTimeout(() => {
                convertImage(originalPreview, quality, file.size);
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [quality]);

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.currentTarget.classList.add('border-indigo-600', 'bg-indigo-50', 'dark:bg-indigo-900/20');
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.currentTarget.classList.remove('border-indigo-600', 'bg-indigo-50', 'dark:bg-indigo-900/20');
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.currentTarget.classList.remove('border-indigo-600', 'bg-indigo-50', 'dark:bg-indigo-900/20');
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) processFile(droppedFile);
    };

    const handleDownload = () => {
        if (convertedPreview && file) {
            const link = document.createElement('a');
            const fileName = file.name.replace(new RegExp(`\\.${from}$`, 'i'), `.${to}`);
            link.download = fileName;
            link.href = convertedPreview;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const handleReset = () => {
        setFile(null);
        setOriginalPreview(null);
        setConvertedPreview(null);
        setFileInfo(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <div className="w-full max-w-4xl mx-auto">
            {/* Main Card */}
            <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-xl ring-1 ring-gray-900/5 p-6 md:p-10 transition-all">

                {/* Upload Section */}
                {!file ? (
                    <div
                        className="group border-3 border-dashed border-indigo-300 dark:border-indigo-700 hover:border-indigo-500 dark:hover:border-indigo-500 bg-indigo-50/50 dark:bg-zinc-800/50 hover:bg-indigo-50 dark:hover:bg-zinc-800 rounded-2xl p-12 text-center cursor-pointer transition-all duration-300 transform hover:scale-[1.01]"
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) processFile(f);
                            }}
                            accept={from === 'png' ? ".png,image/png" : ".jpg,.jpeg,image/jpeg,image/jpg"}
                            className="hidden"
                        />
                        <div className="bg-white dark:bg-zinc-700 p-5 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6 shadow-md group-hover:scale-110 transition-transform">
                            <Upload className="h-10 w-10 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                            Click to upload or drag and drop
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 font-medium">
                            {from.toUpperCase()} files only
                        </p>
                    </div>
                ) : (
                    <div className="animate-in fade-in zoom-in duration-300 space-y-8">

                        {/* Previews Grid */}
                        <div className="grid md:grid-cols-2 gap-8">
                            {/* Original */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Original PNG</span>
                                    <span className="text-xs font-mono bg-gray-100 dark:bg-zinc-800 px-2 py-1 rounded text-gray-600 dark:text-gray-400">{fileInfo?.originalSize}</span>
                                </div>
                                <div className="aspect-[4/3] bg-gray-100 dark:bg-zinc-800 rounded-xl border-2 border-gray-200 dark:border-zinc-700 overflow-hidden flex items-center justify-center relative group">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={originalPreview || ''} alt="Original" className="max-w-full max-h-full object-contain p-2" />
                                </div>
                            </div>

                            {/* Converted */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold text-green-600 dark:text-green-400 uppercase tracking-wide">Converted JPG</span>
                                    <span className="text-xs font-mono bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded text-green-600 dark:text-green-400">
                                        {isConverting ? 'Calculating...' : fileInfo?.newSize}
                                    </span>
                                </div>
                                <div className="aspect-[4/3] bg-gray-100 dark:bg-zinc-800 rounded-xl border-2 border-green-200 dark:border-green-900/30 overflow-hidden flex items-center justify-center relative">
                                    {isConverting ? (
                                        <div className="flex flex-col items-center gap-3 text-indigo-600 dark:text-indigo-400">
                                            <RefreshCw className="h-8 w-8 animate-spin" />
                                            <span className="text-sm font-medium">Processing...</span>
                                        </div>
                                    ) : (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={convertedPreview || ''} alt="Converted" className="max-w-full max-h-full object-contain p-2" />
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Controls */}
                        <div className="bg-gray-50 dark:bg-zinc-800/50 rounded-xl p-6 border border-gray-100 dark:border-zinc-700/50">
                            <div className="flex items-center justify-between mb-4">
                                <span className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                    <ImageIcon className="h-4 w-4" /> Quality
                                </span>
                                <span className="text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 rounded-full text-sm">
                                    {quality}%
                                </span>
                            </div>
                            <input
                                type="range"
                                min="1"
                                max="100"
                                value={quality}
                                onChange={(e) => setQuality(Number(e.target.value))}
                                className="w-full h-2 bg-gray-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                            />
                        </div>

                        {/* Actions */}
                        <div className="flex gap-4 pt-4">
                            <button
                                onClick={handleDownload}
                                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                            >
                                <Download className="h-5 w-5" /> Download JPG
                            </button>
                            <button
                                onClick={handleReset}
                                className="flex-1 bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-gray-200 font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
                            >
                                <X className="h-5 w-5" /> Start Over
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}


