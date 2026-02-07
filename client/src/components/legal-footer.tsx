import { Link } from "wouter";

export default function LegalFooter() {
  return (
    <footer className="bg-neutral-900 text-neutral-400 py-10 mt-16">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact & Support</Link></li>
              <li><Link href="/learn" className="hover:text-white transition-colors">Learn</Link></li>
              <li><Link href="/opportunities" className="hover:text-white transition-colors">Opportunities</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Community</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/portfolio" className="hover:text-white transition-colors">Gallery</Link></li>
              <li><Link href="/forum" className="hover:text-white transition-colors">Forum</Link></li>
              <li><Link href="/rules" className="hover:text-white transition-colors">Community Guidelines</Link></li>
              <li><Link href="/subscription" className="hover:text-white transition-colors">Subscription Plans</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/dmca" className="hover:text-white transition-colors">DMCA & Copyright</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li>support@artconnect.com</li>
              <li>dmca@artconnect.com</li>
              <li>privacy@artconnect.com</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-neutral-800 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm">&copy; {new Date().getFullYear()} ArtConnect. All rights reserved.</p>
          <p className="text-xs text-neutral-500">
            Artists retain full copyright of their work. No AI training permitted.
          </p>
        </div>
      </div>
    </footer>
  );
}
