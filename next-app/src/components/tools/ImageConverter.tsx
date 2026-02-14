"use client";

import { useState, useRef, useEffect, DragEvent } from "react";
import styles from "./ImageConverter.module.css";
import { cn } from "@/lib/utils";

export function ImageConverter({ from, to }: { from: "png" | "jpg" | "jpeg"; to: "png" | "jpg" | "jpeg" }) {
    const [file, setFile] = useState<File | null>(null);
    const [originalPreview, setOriginalPreview] = useState<string | null>(null);
    const [convertedPreview, setConvertedPreview] = useState<string | null>(null);
    const [quality, setQuality] = useState<number>(90);
    const [fileInfo, setFileInfo] = useState<{ name: string; originalSize: string; newSize: string } | null>(null);
    const [isDragOver, setIsDragOver] = useState(false);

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
        // Double check against User's strict requirement for 'png' if from is png
        if (from === 'png' && selectedFile.type !== 'image/png') {
            alert('Please upload a PNG file');
            return;
        }
        if (from !== 'png' && !validTypes.includes(selectedFile.type)) {
            alert(`Please upload a ${from.toUpperCase()} file`);
            return;
        }

        setFile(selectedFile);

        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result as string;
            setOriginalPreview(result);

            // Set initial file info
            setFileInfo({
                name: selectedFile.name,
                originalSize: formatFileSize(selectedFile.size),
                newSize: 'Calculating...'
            });

            convertImage(result, quality, selectedFile);
        };
        reader.readAsDataURL(selectedFile);
    };

    const convertImage = (imgSrc: string, qualityValue: number, currentFile: File) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;

            const ctx = canvas.getContext('2d');
            if (ctx) {
                // Draw white background if converting to JPG (transparency handling)
                // User code specifically does this for PNG->JPG
                if (to === 'jpg' || to === 'jpeg') {
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }

                ctx.drawImage(img, 0, 0);

                // Convert
                const mimeType = to === 'png' ? 'image/png' : 'image/jpeg';
                // quality valid for image/jpeg and image/webp - use proper quality for JPEG
                const quality = mimeType === 'image/jpeg' ? qualityValue / 100 : undefined;
                const dataUrl = canvas.toDataURL(mimeType, quality);
                setConvertedPreview(dataUrl);

                // Calculate new size
                const base64Length = dataUrl.length - `data:${mimeType};base64,`.length;
                const sizeInBytes = (base64Length * 3) / 4;

                setFileInfo(prev => prev ? ({
                    ...prev,
                    newSize: formatFileSize(sizeInBytes)
                }) : null);
            }
        };
        img.onerror = () => {
            alert('Failed to load image. Please try again.');
        };
        img.src = imgSrc;
    };

    // Re-convert when quality changes
    useEffect(() => {
        if (originalPreview && file) {
            const timer = setTimeout(() => {
                convertImage(originalPreview, quality, file);
            }, 50);
            return () => clearTimeout(timer);
        }
    }, [quality, originalPreview, file]);

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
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
        <div className={styles.container}>
            <div className={styles.converterBox}>
                <h1 className={styles.title}>{from.toUpperCase()} to {to.toUpperCase()} Converter</h1>
                <p className={styles.subtitle}>Convert your {from.toUpperCase()} images to {to.toUpperCase()} format with quality control</p>

                {!file ? (
                    <div
                        className={cn(styles.uploadArea, isDragOver && styles.dragover)}
                        id="uploadArea"
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        <div className={styles.uploadIcon}>📁</div>
                        <div className={styles.uploadText}>Click to upload or drag and drop</div>
                        <div className={styles.uploadHint}>{from.toUpperCase()} files only</div>
                        <input
                            type="file"
                            id="fileInput"
                            accept={from === 'png' ? ".png,image/png" : ".jpg,.jpeg,image/jpeg"}
                            ref={fileInputRef}
                            onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) processFile(f);
                            }}
                            className={styles.fileInput}
                        />
                    </div>
                ) : (
                    <div className={cn(styles.previewSection, styles.active)} id="previewSection">
                        <div className={styles.previewContainer}>
                            <div className={styles.previewBox}>
                                <div className={styles.previewLabel}>Original {from.toUpperCase()}</div>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    id="originalPreview"
                                    className={styles.previewImage}
                                    alt="Original"
                                    src={originalPreview || ''}
                                />
                            </div>
                            <div className={styles.previewBox}>
                                <div className={styles.previewLabel}>Converted {to.toUpperCase()}</div>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    id="convertedPreview"
                                    className={styles.previewImage}
                                    alt="Converted"
                                    src={convertedPreview || ''}
                                />
                            </div>
                        </div>

                        <div className={styles.qualityControl}>
                            <div className={styles.qualityLabel}>
                                <span>{to.toUpperCase()} Quality</span>
                                <span className={styles.qualityValue} id="qualityValue">{quality}%</span>
                            </div>
                            <input
                                type="range"
                                id="qualitySlider"
                                min="1"
                                max="100"
                                value={quality}
                                onChange={(e) => setQuality(Number(e.target.value))}
                                className={styles.rangeInput}
                            />
                        </div>

                        <div className={styles.fileInfo} id="fileInfo">
                            <div className={styles.fileInfoRow}>
                                <span className={styles.fileInfoLabel}>Original file:</span>
                                <span id="originalName">{fileInfo?.name}</span>
                            </div>
                            <div className={styles.fileInfoRow}>
                                <span className={styles.fileInfoLabel}>Original size:</span>
                                <span id="originalSize">{fileInfo?.originalSize}</span>
                            </div>
                            <div className={styles.fileInfoRow}>
                                <span className={styles.fileInfoLabel}>New size:</span>
                                <span id="newSize">{fileInfo?.newSize}</span>
                            </div>
                        </div>

                        <div className={styles.buttons}>
                            <button
                                className={cn(styles.btn, styles.btnConvert)}
                                id="downloadBtn"
                                onClick={handleDownload}
                            >
                                Download {to.toUpperCase()}
                            </button>
                            <button
                                className={cn(styles.btn, styles.btnReset)}
                                id="resetBtn"
                                onClick={handleReset}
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
