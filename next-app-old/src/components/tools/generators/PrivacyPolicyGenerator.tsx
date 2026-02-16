'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Copy, Download } from 'lucide-react';

export const PrivacyPolicyGenerator = () => {
    // State
    const [siteName, setSiteName] = useState('My Awesome Website');
    const [siteUrl, setSiteUrl] = useState('https://example.com');
    const [contactEmail, setContactEmail] = useState('support@example.com');
    const [effectiveDate, setEffectiveDate] = useState(new Date().toISOString().split('T')[0]);

    // Checkboxes
    const [collectEmail, setCollectEmail] = useState(true);
    const [collectNames, setCollectNames] = useState(true);
    const [collectPhone, setCollectPhone] = useState(false);
    const [collectAddress, setCollectAddress] = useState(false);
    const [collectPayment, setCollectPayment] = useState(false);
    const [collectSocial, setCollectSocial] = useState(false);

    const [useCookies, setUseCookies] = useState(true);
    const [useAnalytics, setUseAnalytics] = useState(true);
    const [showAds, setShowAds] = useState(false);
    const [allowThirdParties, setAllowThirdParties] = useState(false);

    const [compliesGDPR, setCompliesGDPR] = useState(true);
    const [compliesCCPA, setCompliesCCPA] = useState(true);
    const [protectChildren, setProtectChildren] = useState(true);

    const iframeRef = useRef<HTMLIFrameElement>(null);

    const generateHTML = useCallback(() => {
        const collectedList = [];
        if (collectNames) collectedList.push('<li><strong>Identity Data:</strong> First name, last name, username or similar identifier.</li>');
        if (collectEmail || collectPhone || collectAddress) {
            const contactDetails = [];
            if (collectEmail) contactDetails.push('email address');
            if (collectPhone) contactDetails.push('telephone number');
            if (collectAddress) contactDetails.push('delivery address');
            collectedList.push(`<li><strong>Contact Data:</strong> Includes ${contactDetails.join(', ')}.</li>`);
        }
        if (collectPayment) collectedList.push('<li><strong>Financial Data:</strong> Bank account and payment card details.</li>');
        if (collectSocial) collectedList.push('<li><strong>Social Media Data:</strong> Information shared from social media profiles.</li>');
        collectedList.push('<li><strong>Technical Data:</strong> IP address, browser type, operating system, and usage data.</li>');

        const gdprSection = compliesGDPR ? `<h2>GDPR Data Protection Rights</h2><p>We would like to make sure you are fully aware of all of your data protection rights. Every user is entitled to the following:</p><ul><li>The right to access – You have the right to request copies of your personal data.</li><li>The right to rectification – You have the right to request that we correct any information you believe is inaccurate.</li><li>The right to erasure – You have the right to request that we erase your personal data.</li><li>The right to restrict processing – You have the right to request that we restrict the processing of your personal data.</li><li>The right to object to processing – You have the right to object to our processing of your personal data.</li><li>The right to data portability – You have the right to request that we transfer the data that we have collected to another organization, or directly to you.</li></ul>` : '';

        const ccpaSection = compliesCCPA ? `<h2>CCPA Privacy Rights (Do Not Sell My Personal Information)</h2><p>Under the CCPA, among other rights, California consumers have the right to:</p><ul><li>Request that a business that collects a consumer's personal data disclose the categories and specific pieces of personal data that a business has collected about consumers.</li><li>Request that a business delete any personal data about the consumer that a business has collected.</li><li>Request that a business that sells a consumer's personal data, not sell the consumer's personal data.</li></ul>` : '';

        const analyticsSection = useAnalytics ? `<p>We use Google Analytics to analyze the use of our website. Google Analytics gathers information about website use by means of cookies. The information gathered relating to our website is used to create reports about the use of our website.</p>` : '';
        const adsSection = showAds ? `<p>We use third-party advertising companies to serve ads when you visit the Site. These companies may use information about your visits to the Site and other websites that are contained in web cookies in order to provide advertisements about goods and services of interest to you.</p>` : '';

        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Privacy Policy for ${siteName}</title>
    <style>body{font-family:sans-serif;line-height:1.6;color:#333;max-width:800px;margin:0 auto;padding:20px}h1{color:#111}h2{color:#444;margin-top:30px}ul{padding-left:20px}li{margin-bottom:10px}</style>
</head>
<body>
    <h1>Privacy Policy for ${siteName}</h1>
    <p>Effective Date: ${effectiveDate}</p>
    <p>At ${siteName}, accessible from ${siteUrl}, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by ${siteName} and how we use it.</p>
    
    <h2>Information We Collect</h2>
    <p>We collect several different types of information for various purposes to provide and improve our Service to you.</p>
    <ul>${collectedList.join('')}</ul>

    ${useCookies ? `<h2>Cookies and Web Beacons</h2><p>Like any other website, ${siteName} uses 'cookies'. These cookies are used to store information including visitors' preferences, and the pages on the website that the visitor accessed or visited. The information is used to optimize the users' experience by customizing our web page content based on visitors' browser type and/or other information.</p>` : ''}
    
    ${analyticsSection}
    ${adsSection}

    <h2>How We Use Your Information</h2>
    <p>We use the information we collect in various ways, including to:</p>
    <ul>
        <li>Provide, operate, and maintain our website</li>
        <li>Improve, personalize, and expand our website</li>
        <li>Understand and analyze how you use our website</li>
        <li>Develop new products, services, features, and functionality</li>
        <li>Communicate with you to provide you with updates and other information relating to the website</li>
        <li>Send you emails</li>
        <li>Find and prevent fraud</li>
    </ul>

    ${gdprSection}
    ${ccpaSection}
    
    ${protectChildren ? `<h2>Children's Information</h2><p>Another part of our priority is adding protection for children while using the internet. We encourage parents and guardians to observe, participate in, and/or monitor and guide their online activity.</p><p>${siteName} does not knowingly collect any Personal Identifiable Information from children under the age of 13. If you think that your child provided this kind of information on our website, we strongly encourage you to contact us immediately and we will do our best efforts to promptly remove such information from our records.</p>` : ''}

    <h2>Contact Us</h2>
    <p>If you have any questions about this Privacy Policy, You can contact us:</p>
    <ul>
        <li>By email: ${contactEmail}</li>
        <li>By visiting this page on our website: <a href="${siteUrl}">${siteUrl}</a></li>
    </ul>
</body>
</html>`;
    }, [
        collectAddress,
        collectEmail,
        collectNames,
        collectPayment,
        collectPhone,
        collectSocial,
        compliesCCPA,
        compliesGDPR,
        contactEmail,
        effectiveDate,
        protectChildren,
        showAds,
        siteName,
        siteUrl,
        useAnalytics,
        useCookies,
    ]);

    useEffect(() => {
        if (iframeRef.current) {
            const html = generateHTML();
            iframeRef.current.srcdoc = html;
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
        link.download = 'privacy-policy.html';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const Checkbox = ({ label, checked, onChange }: { label: string, checked: boolean, onChange: (c: boolean) => void }) => (
        <label className="flex items-center space-x-2 p-2 rounded hover:bg-gray-100 cursor-pointer text-sm">
            <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600" />
            <span>{label}</span>
        </label>
    );

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Policy Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        <Label className="text-base text-indigo-600 border-b pb-1 block">General Information</Label>
                        <div className="space-y-2">
                            <Label>Website Name</Label>
                            <Input value={siteName} onChange={(e) => setSiteName(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Website URL</Label>
                            <Input value={siteUrl} onChange={(e) => setSiteUrl(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Contact Email</Label>
                            <Input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Effective Date</Label>
                            <Input type="date" value={effectiveDate} onChange={(e) => setEffectiveDate(e.target.value)} />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <Label className="text-base text-indigo-600 border-b pb-1 block">Data Collection</Label>
                        <div className="grid grid-cols-2 gap-2">
                            <Checkbox label="Email Addresses" checked={collectEmail} onChange={setCollectEmail} />
                            <Checkbox label="First/Last Names" checked={collectNames} onChange={setCollectNames} />
                            <Checkbox label="Phone Numbers" checked={collectPhone} onChange={setCollectPhone} />
                            <Checkbox label="Address/Location" checked={collectAddress} onChange={setCollectAddress} />
                            <Checkbox label="Payment Info" checked={collectPayment} onChange={setCollectPayment} />
                            <Checkbox label="Social Media Data" checked={collectSocial} onChange={setCollectSocial} />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <Label className="text-base text-indigo-600 border-b pb-1 block">Tracking & Third Parties</Label>
                        <div className="grid grid-cols-1 gap-2">
                            <Checkbox label="We use Cookies" checked={useCookies} onChange={setUseCookies} />
                            <Checkbox label="We use Google Analytics" checked={useAnalytics} onChange={setUseAnalytics} />
                            <Checkbox label="We show Ads (AdSense, etc)" checked={showAds} onChange={setShowAds} />
                            <Checkbox label="Allow third-party tracking" checked={allowThirdParties} onChange={setAllowThirdParties} />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <Label className="text-base text-indigo-600 border-b pb-1 block">Legal Compliance</Label>
                        <div className="grid grid-cols-1 gap-2">
                            <Checkbox label="Include GDPR Rights (Europe)" checked={compliesGDPR} onChange={setCompliesGDPR} />
                            <Checkbox label="Include CCPA Rights (California)" checked={compliesCCPA} onChange={setCompliesCCPA} />
                            <Checkbox label="Children's Privacy Clause (<13)" checked={protectChildren} onChange={setProtectChildren} />
                        </div>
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
