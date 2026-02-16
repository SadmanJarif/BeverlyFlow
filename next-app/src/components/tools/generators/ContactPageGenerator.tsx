'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Copy, Download } from 'lucide-react';

export const ContactPageGenerator = () => {
    // State
    const [businessName, setBusinessName] = useState('Your Company Name');
    const [tagline, setTagline] = useState("We'd love to hear from you!");
    const [description, setDescription] = useState('Feel free to reach out to us for any inquiries, support, or feedback.');
    const [email, setEmail] = useState('contact@company.com');
    const [phone, setPhone] = useState('+1 (555) 123-4567');
    const [address, setAddress] = useState('123 Business Street, Suite 100\nNew York, NY 10001');

    // social
    const [facebook, setFacebook] = useState('');
    const [twitter, setTwitter] = useState('');
    const [linkedin, setLinkedin] = useState('');
    const [instagram, setInstagram] = useState('');

    // config
    const [businessHours, setBusinessHours] = useState('Monday - Friday: 9:00 AM - 6:00 PM\nSaturday: 10:00 AM - 4:00 PM\nSunday: Closed');
    const [primaryColor, setPrimaryColor] = useState('#6366f1');
    const [secondaryColor, setSecondaryColor] = useState('#8b5cf6');
    const [showMap, setShowMap] = useState(true);
    const [showForm, setShowForm] = useState(true);

    const iframeRef = useRef<HTMLIFrameElement>(null);

    const generateHTML = useCallback(() => {
        const socialLinks = [];
        if (facebook) socialLinks.push({ icon: '📘', url: facebook });
        if (twitter) socialLinks.push({ icon: '🐦', url: twitter });
        if (linkedin) socialLinks.push({ icon: '💼', url: linkedin });
        if (instagram) socialLinks.push({ icon: '📷', url: instagram });

        const socialHTML = socialLinks.length ? `<div class="social-links">${socialLinks.map(l => `<a href="${l.url}" target="_blank" class="social-link">${l.icon}</a>`).join('')}</div>` : '';
        const mapHTML = showMap ? `<div class="map-container"><div class="map-placeholder"><p>🗺️ Map Location</p><small>Replace with map embed</small></div></div>` : '';
        const formHTML = showForm ? `<div class="contact-form-container"><h2>Send Us a Message</h2><form><div class="form-row"><div class="form-group"><label>Name</label><input type="text"></div><div class="form-group"><label>Email</label><input type="email"></div></div><div class="form-group"><label>Subject</label><input type="text"></div><div class="form-group"><label>Message</label><textarea rows="5"></textarea></div><button class="submit-btn">Send Message</button></form></div>` : '';

        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Contact Us - ${businessName}</title>
    <style>
        body { font-family: sans-serif; line-height: 1.6; color: #333; background: #f5f5f5; margin: 0; }
        .hero { background: linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%); color: white; padding: 80px 20px; text-align: center; }
        .hero h1 { font-size: 48px; margin: 0 0 15px; }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        .content-wrapper { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin: -60px auto 0; position: relative; }
        .info-section, .contact-form-container, .map-container { background: white; padding: 40px; border-radius: 15px; box-shadow: 0 5px 30px rgba(0,0,0,0.1); }
        .info-item { display: flex; gap: 15px; margin-bottom: 25px; }
        .info-icon { width: 40px; height: 40px; background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: white; flex-shrink: 0; }
        .social-links { display: flex; gap: 15px; margin-top: 30px; }
        .social-link { width: 45px; height: 45px; background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; text-decoration: none; font-size: 20px; }
        .map-container { grid-column: 1 / -1; margin-top: 20px; }
        .map-placeholder { background: #f0f0f0; height: 400px; border-radius: 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #666; border: 2px dashed #ddd; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .form-group { margin-bottom: 15px; display: flex; flex-direction: column; }
        .form-group label { margin-bottom: 5px; font-weight: 600; }
        .form-group input, .form-group textarea { padding: 10px; border: 1px solid #ddd; border-radius: 5px; }
        .submit-btn { background: linear-gradient(135deg, ${primaryColor}, ${secondaryColor}); color: white; padding: 12px 30px; border: none; border-radius: 5px; cursor: pointer; font-size: 16px; font-weight: 600; }
        @media (max-width: 768px) { .content-wrapper { grid-template-columns: 1fr; margin-top: -40px; } .form-row { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
    <div class="hero">
        <h1>${businessName}</h1>
        <p>${tagline}</p>
    </div>
    <div class="container">
        <div class="content-wrapper">
            <div class="info-section">
                <h2>Get In Touch</h2>
                <p>${description}</p>
                <div class="info-item"><div class="info-icon">📧</div><div><h3>Email</h3><p>${email}</p></div></div>
                <div class="info-item"><div class="info-icon">📞</div><div><h3>Phone</h3><p>${phone}</p></div></div>
                <div class="info-item"><div class="info-icon">📍</div><div><h3>Address</h3><p>${address.replace(/\n/g, '<br>')}</p></div></div>
                <div class="info-item"><div class="info-icon">🕐</div><div><h3>Business Hours</h3><p>${businessHours.replace(/\n/g, '<br>')}</p></div></div>
                ${socialHTML}
            </div>
            ${formHTML}
        </div>
        ${mapHTML}
    </div>
</body>
</html>`;
    }, [
        address,
        businessHours,
        businessName,
        description,
        email,
        facebook,
        instagram,
        linkedin,
        phone,
        primaryColor,
        secondaryColor,
        showForm,
        showMap,
        tagline,
        twitter,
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
        link.download = 'contact-us.html';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Business Name</Label>
                        <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Tagline</Label>
                        <Input value={tagline} onChange={(e) => setTagline(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Description</Label>
                        <textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" value={description} onChange={(e) => setDescription(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Phone</Label>
                            <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Address</Label>
                        <textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" value={address} onChange={(e) => setAddress(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Business Hours</Label>
                        <textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" value={businessHours} onChange={(e) => setBusinessHours(e.target.value)} />
                    </div>

                    <div className="border-t pt-4">
                        <h3 className="font-semibold mb-2">Social Media</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <Input placeholder="Facebook URL" value={facebook} onChange={(e) => setFacebook(e.target.value)} />
                            <Input placeholder="Twitter URL" value={twitter} onChange={(e) => setTwitter(e.target.value)} />
                            <Input placeholder="LinkedIn URL" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} />
                            <Input placeholder="Instagram URL" value={instagram} onChange={(e) => setInstagram(e.target.value)} />
                        </div>
                    </div>

                    <div className="border-t pt-4">
                        <h3 className="font-semibold mb-2">Colors & Options</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Primary Color</Label>
                                <div className="flex gap-2">
                                    <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-10 w-full cursor-pointer rounded-md border border-input" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Secondary Color</Label>
                                <div className="flex gap-2">
                                    <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="h-10 w-full cursor-pointer rounded-md border border-input" />
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col gap-2 mt-4">
                            <label className="flex items-center space-x-2">
                                <input type="checkbox" checked={showMap} onChange={(e) => setShowMap(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600" />
                                <span>Show Map Placeholder</span>
                            </label>
                            <label className="flex items-center space-x-2">
                                <input type="checkbox" checked={showForm} onChange={(e) => setShowForm(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-600" />
                                <span>Show Contact Form</span>
                            </label>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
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
