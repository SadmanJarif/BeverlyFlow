'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Copy, Download } from 'lucide-react';

export const DmcaPolicyGenerator = () => {
    const [companyName, setCompanyName] = useState('My Company');
    const [websiteName, setWebsiteName] = useState('My Website');
    const [websiteUrl, setWebsiteUrl] = useState('https://example.com');
    const [email, setEmail] = useState('dmca@example.com');
    const [agentName, setAgentName] = useState('Copyright Agent');

    const iframeRef = useRef<HTMLIFrameElement>(null);

    const generateHTML = useCallback(() => {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DMCA Policy</title>
    <style>body{font-family:sans-serif;line-height:1.6;color:#333;max-width:800px;margin:0 auto;padding:20px}h1{color:#111}h2{color:#444;margin-top:30px}</style>
</head>
<body>
    <h1>DMCA Policy for ${websiteName}</h1>
    <p>This Digital Millennium Copyright Act policy ("Policy") applies to the ${websiteUrl} website ("Website" or "Service") and any of its related products and services (collectively, "Services") and outlines how this Website operator ("Operator", "we", "us" or "our") addresses copyright infringement notifications and how you ("you" or "your") may submit a copyright infringement complaint.</p>
    
    <p>Protection of intellectual property is of utmost importance to us and we ask our users and their authorized agents to do the same. It is our policy to expeditiously respond to clear notifications of alleged copyright infringement that comply with the United States Digital Millennium Copyright Act ("DMCA") of 1998, the text of which can be found at the U.S. Copyright Office website.</p>
    
    <h2>What to consider before submitting a copyright complaint</h2>
    <p>Before submitting a copyright complaint to us, consider whether the use could be considered fair use. Fair use states that brief excerpts of copyrighted material may, under certain circumstances, be quoted verbatim for purposes such as criticism, news reporting, teaching, and research, without the need for permission from or payment to the copyright holder.</p>
    
    <h2>Notifications of infringement</h2>
    <p>If you represent that you are a copyright owner or an agent thereof, and you believe that any material available on our Services infringes your copyrights, then you may submit a written copyright infringement notification ("Notification") using the contact details described below. All such Notifications must comply with the DMCA requirements.</p>
    
    <p>Filing a DMCA complaint is the start of a pre-defined legal process. Your complaint will be reviewed for accuracy, validity, and completeness. If your complaint has satisfied these requirements, our response may include the removal or restriction of access to allegedly infringing material.</p>
    
    <h2>Counter-notifications</h2>
    <p>A user who receives a copyright infringement Notification may make a counter-Notification pursuant to sections 512(g)(2) and (3) of the US Copyright Act. If you receive a copyright infringement Notification, it means that the material described in the Notification has been removed from our Services or access to the material has been restricted.</p>
    
    <h2>Changes and amendments</h2>
    <p>We reserve the right to modify this Policy or its terms relating to the Website and Services at any time, effective upon posting of an updated version of this Policy on the Website. When we do, we will repost the updated date at the bottom of this page.</p>
    
    <h2>Reporting copyright infringement</h2>
    <p>If you would like to notify us of the infringing material or activity, you may do so via the email address below:</p>
    
    <p><strong>Designated Agent:</strong> ${agentName}</p>
    <p><strong>Email:</strong> ${email}</p>
    <p><strong>Website:</strong> <a href="${websiteUrl}">${websiteUrl}</a></p>
    
    <p>Last Updated: ${new Date().toLocaleDateString()}</p>
</body>
</html>`;
    }, [companyName, websiteName, websiteUrl, email, agentName]);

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
        link.download = 'dmca-policy.html';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Organization Info</CardTitle>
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
                        <Label>DMCA Email</Label>
                        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Agent Name</Label>
                        <Input value={agentName} onChange={(e) => setAgentName(e.target.value)} />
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
