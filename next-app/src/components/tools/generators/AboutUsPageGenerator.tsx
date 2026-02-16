'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Copy, Download } from 'lucide-react';

export const AboutUsPageGenerator = () => {
    const [companyName, setCompanyName] = useState('My Company');
    const [websiteName, setWebsiteName] = useState('My Website');
    const [websiteUrl, setWebsiteUrl] = useState('https://example.com');
    const [mission, setMission] = useState('To provide the best services to our customers.');
    const [history, setHistory] = useState('Founded in 2023, we have been serving our community with dedication.');
    const [team, setTeam] = useState('Our team is made up of experienced professionals passionate about what they do.');

    const iframeRef = useRef<HTMLIFrameElement>(null);

    const generateHTML = useCallback(() => {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>About Us - ${companyName}</title>
    <style>
        body { font-family: sans-serif; line-height: 1.6; color: #333; margin: 0; }
        .hero { background: #f4f4f4; padding: 60px 20px; text-align: center; }
        .hero h1 { margin: 0; font-size: 40px; }
        .container { max-width: 800px; margin: 0 auto; padding: 40px 20px; }
        .section { margin-bottom: 40px; }
        .section h2 { border-bottom: 2px solid #eee; padding-bottom: 10px; color: #444; }
    </style>
</head>
<body>
    <div class="hero">
        <h1>About ${companyName}</h1>
        <p>Welcome to ${websiteName}</p>
    </div>
    <div class="container">
        <div class="section">
            <h2>Our Mission</h2>
            <p>${mission}</p>
        </div>
        
        <div class="section">
            <h2>Our History</h2>
            <p>${history}</p>
        </div>
        
        <div class="section">
            <h2>Our Team</h2>
            <p>${team}</p>
        </div>

        <div class="section">
            <h2>Contact Us</h2>
            <p>Visit us at <a href="${websiteUrl}">${websiteUrl}</a></p>
        </div>
    </div>
</body>
</html>`;
    }, [companyName, websiteName, websiteUrl, mission, history, team]);

    useEffect(() => {
        if (iframeRef.current) {
            iframeRef.current.srcdoc = generateHTML();
        }
    }, [generateHTML]);

    const handleCopy = () => {
        navigator.clipboard.writeText(generateHTML());
        alert('Code copied to clipboard!');
    };

    const handleDownload = () => {
        const html = generateHTML();
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'about-us.html';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Content Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Company Name</Label>
                        <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Website Name</Label>
                        <Input value={websiteName} onChange={(e) => setWebsiteName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Website URL</Label>
                        <Input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Mission Statement</Label>
                        <textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={mission} onChange={(e) => setMission(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Our History</Label>
                        <textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={history} onChange={(e) => setHistory(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Our Team</Label>
                        <textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={team} onChange={(e) => setTeam(e.target.value)} />
                    </div>
                </CardContent>
            </Card>

            <Card className="h-fit sticky top-4">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-xl font-bold">Preview</CardTitle>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={handleCopy}>
                            <Copy className="mr-2 h-4 w-4" />
                            Copy
                        </Button>
                        <Button size="sm" onClick={handleDownload}>
                            <Download className="mr-2 h-4 w-4" />
                            Download
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="border rounded-lg overflow-hidden bg-gray-50 h-[600px]">
                        <iframe ref={iframeRef} className="w-full h-full border-0" title="Preview" />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
