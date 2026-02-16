'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Copy, Download } from 'lucide-react';

export const CookiePolicyGenerator = () => {
    const [companyName, setCompanyName] = useState('My Company');
    const [websiteName, setWebsiteName] = useState('My Website');
    const [websiteUrl, setWebsiteUrl] = useState('https://example.com');
    const [email, setEmail] = useState('support@example.com');

    const iframeRef = useRef<HTMLIFrameElement>(null);

    const generateHTML = useCallback(() => {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cookie Policy</title>
    <style>body{font-family:sans-serif;line-height:1.6;color:#333;max-width:800px;margin:0 auto;padding:20px}h1{color:#111}h2{color:#444;margin-top:30px}</style>
</head>
<body>
    <h1>Cookie Policy for ${websiteName}</h1>
    <p>This is the Cookie Policy for ${websiteName}, accessible from ${websiteUrl}</p>
    
    <h2>What Are Cookies</h2>
    <p>As is common practice with almost all professional websites this site uses cookies, which are tiny files that are downloaded to your computer, to improve your experience. This page describes what information they gather, how we use it and why we sometimes need to store these cookies. We will also share how you can prevent these cookies from being stored however this may downgrade or 'break' certain elements of the sites functionality.</p>
    
    <h2>How We Use Cookies</h2>
    <p>We use cookies for a variety of reasons detailed below. Unfortunately in most cases there are no industry standard options for disabling cookies without completely disabling the functionality and features they add to this site. It is recommended that you leave on all cookies if you are not sure whether you need them or not in case they are used to provide a service that you use.</p>
    
    <h2>Disabling Cookies</h2>
    <p>You can prevent the setting of cookies by adjusting the settings on your browser (see your browser Help for how to do this). Be aware that disabling cookies will affect the functionality of this and many other websites that you visit. Disabling cookies will usually result in also disabling certain functionality and features of the this site. Therefore it is recommended that you do not disable cookies.</p>
    
    <h2>The Cookies We Set</h2>
    <ul>
        <li>
            <p><strong>Site preferences cookies</strong></p>
            <p>In order to provide you with a great experience on this site we provide the functionality to set your preferences for how this site runs when you use it. In order to remember your preferences we need to set cookies so that this information can be called whenever you interact with a page is affected by your preferences.</p>
        </li>
    </ul>

    <h2>Third Party Cookies</h2>
    <p>In some special cases we also use cookies provided by trusted third parties. The following section details which third party cookies you might encounter through this site.</p>
    <ul>
        <li>
            <p>This site uses Google Analytics which is one of the most widespread and trusted analytics solution on the web for helping us to understand how you use the site and ways that we can improve your experience. These cookies may track things such as how long you spend on the site and the pages that you visit so we can continue to produce engaging content.</p>
        </li>
    </ul>

    <h2>More Information</h2>
    <p>Hopefully that has clarified things for you and as was previously mentioned if there is something that you aren't sure whether you need or not it's usually safer to leave cookies enabled in case it does interact with one of the features you use on our site.</p>
    
    <p>However if you are still looking for more information then you can contact us through one of our preferred contact methods:</p>
    <ul>
        <li>By email: ${email}</li>
        <li>By visiting this link: <a href="${websiteUrl}">${websiteUrl}</a></li>
    </ul>
</body>
</html>`;
    }, [companyName, websiteName, websiteUrl, email]);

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
        link.download = 'cookie-policy.html';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Information</CardTitle>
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
                        <Label>Contact Email</Label>
                        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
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
