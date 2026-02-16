'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Download } from 'lucide-react';

export const QrCodeGenerator = () => {
    const [data, setData] = useState('https://example.com');
    const [size, setSize] = useState('200');
    const [color, setColor] = useState('000000');
    const [bgColor, setBgColor] = useState('ffffff');

    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(data)}&color=${color.replace('#', '')}&bgcolor=${bgColor.replace('#', '')}`;

    const handleDownload = async () => {
        try {
            const response = await fetch(qrUrl);
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `qrcode-${Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error downloading QR code:', error);
            alert('Failed to download QR code. You can try right-clicking the image and selecting "Save Image As".');
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Content (URL or Text)</Label>
                        <Input value={data} onChange={(e) => setData(e.target.value)} placeholder="Enter URL or text" />
                    </div>
                    <div className="space-y-2">
                        <Label>Size (px)</Label>
                        <Input type="number" value={size} onChange={(e) => setSize(e.target.value)} min="50" max="1000" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Foreground Color</Label>
                            <div className="flex gap-2">
                                <Input type="color" value={`#${color}`} onChange={(e) => setColor(e.target.value.substring(1))} className="w-12 p-1" />
                                <Input value={color} onChange={(e) => setColor(e.target.value.replace('#', ''))} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Background Color</Label>
                            <div className="flex gap-2">
                                <Input type="color" value={`#${bgColor}`} onChange={(e) => setBgColor(e.target.value.substring(1))} className="w-12 p-1" />
                                <Input value={bgColor} onChange={(e) => setBgColor(e.target.value.replace('#', ''))} />
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="h-fit">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-xl font-bold">Preview</CardTitle>
                    <Button size="sm" onClick={handleDownload}>
                        <Download className="mr-2 h-4 w-4" />
                        Download PNG
                    </Button>
                </CardHeader>
                <CardContent className="flex justify-center items-center bg-gray-50 dark:bg-zinc-800 rounded-lg p-8 min-h-[300px]">
                    {data ? (
                        <img src={qrUrl} alt="QR Code" className="shadow-lg max-w-full" style={{ width: `${size}px`, height: `${size}px` }} />
                    ) : (
                        <div className="text-gray-400">Enter content to generate QR Code</div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};
