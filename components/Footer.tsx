import React from 'react';
import { InstagramIcon, YouTubeIcon, FacebookIcon, TikTokIcon } from './icons';
import Logo from './Logo';

interface FooterProps {
  setCurrentPage: (page: string) => void;
}

const Footer: React.FC<FooterProps> = ({ setCurrentPage }) => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800">
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-1">
            <Logo className="h-12 w-auto" />
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Platform</h3>
            <ul className="space-y-2">
              <li><button onClick={() => setCurrentPage('innovators')} className="text-slate-400 hover:text-white transition-colors duration-200">For Innovators</button></li>
              <li><button onClick={() => setCurrentPage('investors')} className="text-slate-400 hover:text-white transition-colors duration-200">For Investors</button></li>
              <li><button onClick={() => setCurrentPage('community')} className="text-slate-400 hover:text-white transition-colors duration-200">For Community</button></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-2">
              <li><button onClick={() => setCurrentPage('about')} className="text-slate-400 hover:text-white transition-colors duration-200">About Us</button></li>
              <li><button onClick={() => setCurrentPage('careers')} className="text-slate-400 hover:text-white transition-colors duration-200">Careers</button></li>
              <li><button onClick={() => setCurrentPage('contact')} className="text-slate-400 hover:text-white transition-colors duration-200">Contact</button></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Legal</h3>
            <ul className="space-y-2">
              <li><a href="#" className="text-slate-400 hover:text-white">Privacy Policy</a></li>
              <li><a href="#" className="text-slate-400 hover:text-white">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-500 text-sm mb-4 md:mb-0">© 2025 PAWIN. All rights reserved.</p>
          <div><p>#PamojaWinners | #ThinkBeyond | #AfricaForward</p></div>
          <div className="flex space-x-4">
            <a href="#" className="text-slate-500 hover:text-white"><InstagramIcon /></a>
            <a href="#" className="text-slate-500 hover:text-white"><TikTokIcon /></a>
            <a href="#" className="text-slate-500 hover:text-white"><YouTubeIcon /></a>
            <a href="#" className="text-slate-500 hover:text-white"><FacebookIcon /></a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;