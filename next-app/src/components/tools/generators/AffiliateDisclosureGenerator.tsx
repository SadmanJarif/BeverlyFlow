'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Copy, Download } from 'lucide-react';

export const AffiliateDisclosureGenerator = () => {
    const [websiteName, setWebsiteName] = useState('My Website');
    const [websiteUrl, setWebsiteUrl] = useState('https://example.com');
    const [affiliateProgram, setAffiliateProgram] = useState('Amazon Services LLC Associates Program');

    const iframeRef = useRef<HTMLIFrameElement>(null);

    const generateHTML = useCallback(() => {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Affiliate Disclosure</title>
    <style>body{font-family:sans-serif;line-height:1.6;color:#333;max-width:800px;margin:0 auto;padding:20px}h1{color:#111}h2{color:#444;margin-top:30px}</style>
</head>
<body>
    <h1>Affiliate Disclosure for ${websiteName}</h1>
    <p>This Affiliate Disclosure has been provided for your protection and to fully disclose any relationship between this site's product or service recommendations and the owners of those product or services.</p>
    
    <h2>Affiliate Links</h2>
    <p>The owner of ${websiteUrl} is a participant in the ${affiliateProgram}, an affiliate advertising program designed to provide a means for sites to earn advertising fees by advertising and linking to affiliate offers.</p>
    
    <p>As an affiliate, we earn from qualifying purchases. This means that if you click on an affiliate link on our site and make a purchase, we may receive a small commission at no extra cost to you.</p>
    
    <h2>Integrity/Opinion</h2>
    <p>The opinions expressed here are those of our own and are not necessarily the opinions of nor reflect the views of any merchants we are affiliated with. We have chosen to only recommend products and services on ${websiteName} that we use or have thoroughly researched.</p>
    
    <p>Use your own judgment in conjunction with your own personal circumstances before making any purchases online.</p>
    
    <p>Last Updated: ${new Date().toLocaleDateString()}</p>
</body>
</html>`;
    }, [websiteName, websiteUrl, affiliateProgram]);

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
        link.download = 'affiliate-disclosure.html';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Disclosure Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Website Name</Label>
                        <Input value={websiteName} onChange={(e) => setWebsiteName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Website URL</Label>
                        <Input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Affiliate Program Name</Label>
                        <Input value={affiliateProgram} onChange={(e) => setAffiliateProgram(e.target.value)} placeholder="e.g. Amazon Associates" />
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
