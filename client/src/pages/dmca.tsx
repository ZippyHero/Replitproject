import Navigation from "@/components/navigation";
import AIAssistant from "@/components/ai-assistant";
import LegalFooter from "@/components/legal-footer";
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, FileText, AlertTriangle, Download, Mail, ExternalLink, Scale, MessageSquare } from "lucide-react";

export default function DMCAPage() {
  const dmcaTemplate = `DMCA TAKEDOWN NOTICE

Date: [INSERT DATE]

To Whom It May Concern:

I am writing to notify you of copyright infringement on your platform.

IDENTIFICATION OF COPYRIGHTED WORK:
- Title of Work: [DESCRIBE YOUR ORIGINAL ARTWORK]
- Date of Creation: [WHEN YOU CREATED IT]
- Registration Number (if applicable): [COPYRIGHT REGISTRATION NUMBER]

IDENTIFICATION OF INFRINGING MATERIAL:
- URL of Infringing Content: [PASTE THE LINK HERE]
- Description: [DESCRIBE HOW YOUR WORK IS BEING USED]

CONTACT INFORMATION:
- Full Legal Name: [YOUR NAME]
- Address: [YOUR ADDRESS]
- Phone: [YOUR PHONE NUMBER]
- Email: [YOUR EMAIL]

STATEMENTS:
I have a good faith belief that use of the copyrighted materials described above is not authorized by the copyright owner, its agent, or the law.

I swear, under penalty of perjury, that the information in this notification is accurate and that I am the copyright owner or am authorized to act on behalf of the owner.

Signature: _________________________
Date: [INSERT DATE]

---
Send this notice to the platform hosting the infringing content.
Keep a copy for your records.`;

  const downloadTemplate = () => {
    const blob = new Blob([dmcaTemplate], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'DMCA_Takedown_Template.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900">
      <Helmet>
        <title>DMCA & Copyright Protection - ArtConnect</title>
        <meta name="description" content="Learn about copyright protection for artists, how to report stolen work, and download DMCA takedown templates." />
      </Helmet>
      <AIAssistant />
      <Navigation />

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900 mb-4">
            <Shield className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-neutral-900 dark:text-white mb-4">
            Copyright & DMCA Protection
          </h1>
          <p className="text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
            Your artwork is protected by law. Here's everything you need to know about protecting your work and taking action against theft.
          </p>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Understanding Copyright Ownership
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>
                <strong>Good news:</strong> As soon as you create original artwork, you automatically own the copyright. You don't need to register it (though registration provides extra benefits).
              </p>
              <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">What Copyright Protects:</h4>
                <ul className="list-disc list-inside space-y-1">
                  <li>Your original drawings, paintings, and digital art</li>
                  <li>Photographs you take</li>
                  <li>Music and audio you compose</li>
                  <li>Videos and animations you create</li>
                  <li>Written content and descriptions</li>
                </ul>
              </div>
              <div className="bg-green-50 dark:bg-green-900/30 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Your Rights as a Creator:</h4>
                <ul className="list-disc list-inside space-y-1">
                  <li>Control who can copy your work</li>
                  <li>Decide how your work is distributed</li>
                  <li>Grant or deny permission for AI training</li>
                  <li>Take legal action against infringement</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                How to Report Stolen Work
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>If someone is using your artwork without permission, here's what to do:</p>
              
              <div className="space-y-4">
                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold">Step 1: Document Everything</h4>
                  <p className="text-sm">Take screenshots of the stolen work, save URLs, and note the date you discovered it. Keep your original files with creation dates.</p>
                </div>
                
                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold">Step 2: Contact the Infringer</h4>
                  <p className="text-sm">Sometimes people don't realize they're infringing. A polite message asking them to remove the content often works.</p>
                </div>
                
                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold">Step 3: File a DMCA Takedown</h4>
                  <p className="text-sm">If they don't respond, file a DMCA takedown notice with the platform hosting the stolen content.</p>
                </div>
                
                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold">Step 4: Report to Search Engines</h4>
                  <p className="text-sm">Use Google's Copyright Removal Tool to get infringing links removed from search results.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-blue-200 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5 text-blue-600" />
                DMCA Takedown Template
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-neutral-700 dark:text-neutral-300">
                Download our ready-to-use DMCA takedown template. Fill in the blanks and send it to the platform hosting your stolen work.
              </p>
              
              <div className="bg-neutral-100 dark:bg-neutral-800 p-4 rounded-lg font-mono text-sm max-h-64 overflow-y-auto whitespace-pre-wrap">
                {dmcaTemplate}
              </div>
              
              <Button onClick={downloadTemplate} className="w-full md:w-auto">
                <Download className="w-4 h-4 mr-2" />
                Download DMCA Template
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-purple-600" />
                Where to Send DMCA Notices
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>Most platforms have dedicated copyright/DMCA pages. Here are common ones:</p>
              
              <div className="grid md:grid-cols-2 gap-4">
                <a href="https://support.google.com/legal/answer/3110420" target="_blank" rel="noopener noreferrer" 
                   className="flex items-center gap-2 p-3 bg-neutral-100 dark:bg-neutral-800 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors">
                  <ExternalLink className="w-4 h-4" />
                  Google DMCA Form
                </a>
                <a href="https://help.instagram.com/contact/372592039493026" target="_blank" rel="noopener noreferrer"
                   className="flex items-center gap-2 p-3 bg-neutral-100 dark:bg-neutral-800 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors">
                  <ExternalLink className="w-4 h-4" />
                  Instagram Copyright
                </a>
                <a href="https://www.facebook.com/help/contact/634636770043106" target="_blank" rel="noopener noreferrer"
                   className="flex items-center gap-2 p-3 bg-neutral-100 dark:bg-neutral-800 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors">
                  <ExternalLink className="w-4 h-4" />
                  Facebook Copyright
                </a>
                <a href="https://help.twitter.com/forms/dmca" target="_blank" rel="noopener noreferrer"
                   className="flex items-center gap-2 p-3 bg-neutral-100 dark:bg-neutral-800 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors">
                  <ExternalLink className="w-4 h-4" />
                  Twitter/X DMCA
                </a>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-blue-600" />
                ArtConnect DMCA Takedown Procedure
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>If you believe your copyrighted work is being used on ArtConnect without authorization:</p>

              <div className="space-y-4">
                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold">1. Submit a Written DMCA Notice</h4>
                  <p className="text-sm">Send a written DMCA notice to our designated agent (see contact info below).</p>
                </div>

                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold">2. Include the Following Information</h4>
                  <ul className="list-disc list-inside text-sm space-y-1">
                    <li>Identification of the copyrighted work</li>
                    <li>URL of the infringing content</li>
                    <li>Your contact information</li>
                    <li>A good faith statement that the use is not authorized</li>
                    <li>A statement of accuracy under penalty of perjury</li>
                    <li>Your physical or electronic signature</li>
                  </ul>
                </div>

                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold">3. Review Within 48 Hours</h4>
                  <p className="text-sm">We will review your DMCA notice within 48 hours of receipt.</p>
                </div>

                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold">4. Content Removal & Notification</h4>
                  <p className="text-sm">If the notice is valid, the infringing content will be removed and the uploader notified.</p>
                </div>

                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold">5. Repeat Infringer Policy</h4>
                  <p className="text-sm">Repeat infringers will have their accounts terminated.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                Counter-Notification Process
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p>If your content was removed and you believe it was a mistake:</p>

              <div className="space-y-4">
                <div className="border-l-4 border-purple-500 pl-4">
                  <h4 className="font-semibold">1. Submit a Counter-Notification</h4>
                  <p className="text-sm">Send a counter-notification to our designated agent.</p>
                </div>

                <div className="border-l-4 border-purple-500 pl-4">
                  <h4 className="font-semibold">2. Include the Following Information</h4>
                  <ul className="list-disc list-inside text-sm space-y-1">
                    <li>Identification of the removed content</li>
                    <li>A statement under penalty of perjury that the removal was a mistake</li>
                    <li>Your name, address, and phone number</li>
                    <li>Consent to federal court jurisdiction</li>
                    <li>Your physical or electronic signature</li>
                  </ul>
                </div>

                <div className="border-l-4 border-purple-500 pl-4">
                  <h4 className="font-semibold">3. Forwarding to Original Complainant</h4>
                  <p className="text-sm">We will forward the counter-notification to the original complainant.</p>
                </div>

                <div className="border-l-4 border-purple-500 pl-4">
                  <h4 className="font-semibold">4. Content Restoration</h4>
                  <p className="text-sm">If the complainant does not file a court action within 10-14 business days, we may restore the content.</p>
                </div>
              </div>

              <div className="bg-orange-50 dark:bg-orange-900/30 p-4 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm font-medium">Filing a false counter-notification can result in legal liability.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-purple-200 dark:border-purple-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-purple-600" />
                Designated DMCA Agent
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-neutral-700 dark:text-neutral-300">
              <p className="font-semibold text-lg text-neutral-900 dark:text-white">ArtConnect Designated DMCA Agent</p>

              <div className="bg-purple-50 dark:bg-purple-900/30 p-4 rounded-lg space-y-2">
                <p><strong>Email:</strong> dmca@artconnect.com</p>
                <p><strong>Address:</strong> ArtConnect Legal Department, [Address to be updated]</p>
              </div>

              <p className="text-sm">All DMCA notices and counter-notifications should be sent to the designated agent listed above.</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
            <CardContent className="py-8 text-center">
              <Shield className="w-12 h-12 mx-auto mb-4 text-purple-600" />
              <h3 className="text-xl font-bold mb-2 text-neutral-900 dark:text-white">
                ArtConnect Protects Artists
              </h3>
              <p className="text-neutral-600 dark:text-neutral-400 max-w-lg mx-auto">
                We explicitly prohibit AI training on artwork uploaded to our platform. Your work is protected by our Terms of Service and technical measures including metadata embedding and crawler blocking.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <LegalFooter />
    </div>
  );
}
