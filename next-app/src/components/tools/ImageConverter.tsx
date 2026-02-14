"use client";

import { useState, useRef, ChangeEvent, useEffect, DragEvent } from "react";
import { cn } from "@/lib/utils";

export function ImageConverter({ from, to }: { from: "png" | "jpg" | "jpeg"; to: "png" | "jpg" | "jpeg" }) {
    const [file, setFile] = useState<File | null>(null);
    const [originalPreview, setOriginalPreview] = useState<string | null>(null);
    const [convertedPreview, setConvertedPreview] = useState<string | null>(null);
    const [quality, setQuality] = useState<number>(90);
    const [fileInfo, setFileInfo] = useState<{ name: string; originalSize: string; newSize: string } | null>(null);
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
            convertImage(result, quality, selectedFile);
        };
        reader.readAsDataURL(selectedFile);
    };

    const convertImage = (imgSrc: string, qualityValue: number, currentFile: File) => {
        setIsConverting(true);
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;

            const ctx = canvas.getContext('2d');
            if (ctx) {
                // Draw white background for JPG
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
                    name: currentFile.name,
                    originalSize: formatFileSize(currentFile.size),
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
            const timer = setTimeout(() => {
                convertImage(originalPreview, quality, file);
            }, 50); // Faster debounce
            return () => clearTimeout(timer);
        }
    }, [quality]);

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.currentTarget.classList.add('border-[#764ba2]', 'bg-[#e8e9ff]', 'scale-[1.02]');
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.currentTarget.classList.remove('border-[#764ba2]', 'bg-[#e8e9ff]', 'scale-[1.02]');
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.currentTarget.classList.remove('border-[#764ba2]', 'bg-[#e8e9ff]', 'scale-[1.02]');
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
        <div className="flex justify-center items-center p-5 font-[family-name:var(--font-geist-sans)]">
            <style jsx>{`
                input[type="range"]::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    appearance: none;
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    background: #667eea;
                    cursor: pointer;
                }
                input[type="range"]::-moz-range-thumb {
                    width: 20px;
                    height: 20px;
                    border-radius: 50%;
                    background: #667eea;
                    cursor: pointer;
                    border: none;
                }
            `}</style>

            <div className="bg-white rounded-[20px] shadow-[0_20px_60px_rgba(0,0,0,0.3)] p-[40px] max-w-[600px] w-full text-black">
                <h1 className="text-[#333] text-center mb-[10px] text-[28px] font-bold">
                    {from.toUpperCase()} to {to.toUpperCase()} Converter
                </h1>
                <p className="text-center text-[#666] mb-[30px] text-[14px]">
                    Convert your {from.toUpperCase()} images to {to.toUpperCase()} format with quality control
                </p>

                {!file ? (
                    <div
                        className="border-[3px] border-dashed border-[#667eea] rounded-[15px] py-[50px] px-[20px] text-center cursor-pointer transition-all duration-300 bg-[#f8f9ff] hover:border-[#764ba2] hover:bg-[#f0f1ff]"
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        <div className="text-[48px] mb-[15px] text-[#667eea]">📁</div>
                        <div className="text-[#666] text-[16px] mb-[10px]">Click to upload or drag and drop</div>
                        <div className="text-[#999] text-[13px]">{from.toUpperCase()} files only</div>
                        <input
                            type="file"
                            id="fileInput"
                            ref={fileInputRef}
                            onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) processFile(f);
                            }}
                            accept={from === 'png' ? ".png" : ".jpg,.jpeg"}
                            style={{ display: 'none' }}
                        />
                    </div>
                ) : (
                    <div className="mt-[30px] block animate-in fade-in duration-300">
                        <div className="flex gap-[20px] mb-[20px] flex-wrap sm:flex-nowrap">
                            <div className="flex-1 min-w-[200px]">
                                <div className="font-[600] text-[#333] mb-[10px] text-[14px]">Original {from.toUpperCase()}</div>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={originalPreview || ''}
                                    alt="Original"
                                    className="w-full h-[200px] object-contain rounded-[10px] bg-[#f5f5f5] border-[2px] border-[#e0e0e0]"
                                />
                            </div>
                            <div className="flex-1 min-w-[200px]">
                                <div className="font-[600] text-[#333] mb-[10px] text-[14px]">Converted {to.toUpperCase()}</div>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={convertedPreview || ''}
                                    alt="Converted"
                                    className="w-full h-[200px] object-contain rounded-[10px] bg-[#f5f5f5] border-[2px] border-[#e0e0e0]"
                                />
                            </div>
                        </div>

                        <div className="my-[20px]">
                            <div className="flex justify-between mb-[10px] font-[600] text-[#333] text-[14px]">
                                <span>JPG Quality</span>
                                <span className="text-[#667eea]">{quality}%</span>
                            </div>
                            <input
                                type="range"
                                min="1"
                                max="100"
                                value={quality}
                                onChange={(e) => setQuality(Number(e.target.value))}
                                className="w-full h-[8px] rounded-[5px] bg-[#e0e0e0] outline-none appearance-none"
                            />
                        </div>

                        <div className="bg-[#f8f9ff] p-[15px] rounded-[10px] my-[20px] text-[13px] text-[#666]">
                            <div className="flex justify-between mb-[8px]">
                                <span className="font-[600]">Original file:</span>
                                <span>{fileInfo?.name}</span>
                            </div>
                            <div className="flex justify-between mb-[8px]">
                                <span className="font-[600]">Original size:</span>
                                <span>{fileInfo?.originalSize}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="font-[600]">New size:</span>
                                <span>{isConverting ? 'Calculating...' : fileInfo?.newSize}</span>
                            </div>
                        </div>

                        <div className="flex gap-[10px] mt-[20px] flex-col sm:flex-row">
                            <button
                                onClick={handleDownload}
                                className="flex-1 p-[15px_30px] border-none rounded-[10px] text-[16px] font-[600] cursor-pointer transition-all duration-300 bg-[linear-gradient(135deg,#667eea_0%,#764ba2_100%)] text-white hover:-translate-y-[2px] hover:shadow-[0_5px_20px_rgba(102,126,234,0.4)]"
                            >
                                Download {to.toUpperCase()}
                            </button>
                            <button
                                onClick={handleReset}
                                className="flex-1 p-[15px_30px] border-none rounded-[10px] text-[16px] font-[600] cursor-pointer transition-all duration-300 bg-[#f0f0f0] text-[#666] hover:bg-[#e0e0e0]"
                            >
                                Upload New Image
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
