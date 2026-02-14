"use client";

import { useState, useRef, ChangeEvent } from "react";
import { Upload, Download, RefreshCw, X, ArrowRightLeft } from "lucide-react";

import { cn } from "@/lib/utils";



export function ImageConverter({ from, to }: { from: "png" | "jpg" | "jpeg"; to: "png" | "jpg" | "jpeg" }) {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [convertedImage, setConvertedImage] = useState<string | null>(null);
    const [isConverting, setIsConverting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            handleFileSelect(selectedFile);
        }
    };

    const handleFileSelect = (selectedFile: File) => {
        // Validate file type
        const validTypes = from === 'png' ? ['image/png'] : ['image/jpeg', 'image/jpg'];
        if (!validTypes.includes(selectedFile.type)) {
            alert(`Please select a ${from.toUpperCase()} file.`);
            return;
        }

        setFile(selectedFile);
        setConvertedImage(null);

        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
            setPreview(e.target?.result as string);
        };
        reader.readAsDataURL(selectedFile);
    };

    const handleConvert = async () => {
        if (!file || !preview) return;

        setIsConverting(true);

        // Simulate a small delay for better UX (optional)
        await new Promise(resolve => setTimeout(resolve, 500));

        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext("2d");

            if (ctx) {
                // If converting to JPG, fill background with white (since PNG transparency becomes black in JPG)
                if (to === 'jpg' || to === 'jpeg') {
                    ctx.fillStyle = "#FFFFFF";
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }

                ctx.drawImage(img, 0, 0);

                const mimeType = to === 'png' ? 'image/png' : 'image/jpeg';
                const quality = 0.9; // High quality JPG

                const dataUrl = canvas.toDataURL(mimeType, quality);
                setConvertedImage(dataUrl);
                setIsConverting(false);
            }
        };
        img.src = preview;
    };

    const handleDownload = () => {
        if (!convertedImage) return;

        const link = document.createElement("a");
        link.href = convertedImage;
        link.download = `converted-image.${to}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleReset = () => {
        setFile(null);
        setPreview(null);
        setConvertedImage(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    return (
        <div className="w-full max-w-3xl mx-auto">
            {!file ? (
                <div
                    className="border-2 border-dashed border-gray-300 dark:border-zinc-700 rounded-2xl p-12 text-center hover:border-indigo-500 dark:hover:border-indigo-500 transition-colors cursor-pointer bg-gray-50 dark:bg-zinc-900"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept={from === 'png' ? ".png" : ".jpg,.jpeg"}
                        className="hidden"
                    />
                    <div className="bg-indigo-100 dark:bg-indigo-900/30 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 text-indigo-600 dark:text-indigo-400">
                        <Upload className="h-8 w-8" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        Upload your {from.toUpperCase()} file
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400">
                        Drag & drop or click to select
                    </p>
                </div>
            ) : (
                <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg ring-1 ring-gray-900/5 overflow-hidden">
                    <div className="p-6 md:p-8 grid md:grid-cols-2 gap-8 items-center">
                        {/* Source Image */}
                        <div className="text-center">
                            <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Original ({from.toUpperCase()})</h4>
                            <div className="relative aspect-video bg-gray-100 dark:bg-zinc-800 rounded-lg overflow-hidden flex items-center justify-center border border-gray-200 dark:border-zinc-700">
                                {preview && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={preview} alt="Original" className="max-w-full max-h-full object-contain" />
                                )}
                            </div>
                            <button
                                onClick={handleReset}
                                className="mt-4 text-sm text-red-600 hover:text-red-700 font-medium flex items-center justify-center gap-1"
                            >
                                <X className="h-4 w-4" /> Remove
                            </button>
                        </div>

                        {/* Actions / Result */}
                        <div className="flex flex-col items-center justify-center">
                            {!convertedImage ? (
                                <div className="text-center w-full">
                                    <div className="mb-6 flex items-center justify-center text-gray-400">
                                        <ArrowRightLeft className="h-8 w-8" />
                                    </div>
                                    <button
                                        onClick={handleConvert}
                                        disabled={isConverting}
                                        className={cn(
                                            "w-full py-3 px-6 rounded-xl font-semibold text-white shadow-sm transition-all flex items-center justify-center gap-2",
                                            isConverting
                                                ? "bg-indigo-400 cursor-not-allowed"
                                                : "bg-indigo-600 hover:bg-indigo-500 hover:scale-105 active:scale-95"
                                        )}
                                    >
                                        {isConverting ? (
                                            <>
                                                <RefreshCw className="h-5 w-5 animate-spin" /> Converting...
                                            </>
                                        ) : (
                                            <>
                                                Convert to {to.toUpperCase()}
                                            </>
                                        )}
                                    </button>
                                </div>
                            ) : (
                                <div className="text-center w-full animate-in fade-in zoom-in duration-300">
                                    <h4 className="text-sm font-medium text-green-600 uppercase tracking-wider mb-4">Converted ({to.toUpperCase()})</h4>
                                    <div className="relative aspect-video bg-gray-100 dark:bg-zinc-800 rounded-lg overflow-hidden flex items-center justify-center border border-green-200 dark:border-green-900/30 mb-6">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={convertedImage} alt="Converted" className="max-w-full max-h-full object-contain" />
                                    </div>
                                    <button
                                        onClick={handleDownload}
                                        className="w-full py-3 px-6 rounded-xl font-semibold text-white bg-green-600 hover:bg-green-500 shadow-sm transition-all flex items-center justify-center gap-2 hover:scale-105 active:scale-95"
                                    >
                                        <Download className="h-5 w-5" /> Download {to.toUpperCase()}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Supported Formats Info */}
            <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
                <p>Secure client-side conversion. Your images are processed in your browser and are never uploaded to our servers.</p>
            </div>
        </div>
    );
}


