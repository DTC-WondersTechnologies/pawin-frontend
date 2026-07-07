import React, { useState, useEffect } from 'react';
import Animated from './Animated';
import { api } from '../services/api';

const defaultContent = `<h2>1. Acceptance of Terms</h2>
<p>By accessing and using PAWIN PLC's platforms, services, and websites, you agree to comply with and be bound by the following terms and conditions. If you do not agree, please do not use our services.</p>

<h2>2. Use of Our Services</h2>
<p>You agree not to misuse our services. For example, do not interfere with our services or try to access them using a method other than the interface and instructions that we provide.</p>

<h2>3. Intellectual Property</h2>
<p>All content on our website and platforms, including graphics, text, logos, and software, is the property of PAWIN PLC or its content suppliers and is protected by international copyright laws.</p>

<h2>4. Limitation of Liability</h2>
<p>PAWIN PLC shall not be liable for any direct, indirect, incidental, special or consequential damages resulting from the use or inability to use our services.</p>

<h2>5. Modifications</h2>
<p>We reserve the right to change these terms from time to time as we see fit and your continued use of the site will signify your acceptance of any adjustment to these terms.</p>

<h2>6. Governing Law</h2>
<p>These terms are governed by the laws of the United Republic of Tanzania and any disputes will be subject to the exclusive jurisdiction of the Tanzanian courts.</p>`;

const formatDate = (d: string | null | undefined) => {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const TermsOfService: React.FC = () => {
  const [html, setHtml] = useState(defaultContent);
  const [lastUpdated, setLastUpdated] = useState('N/A');

  useEffect(() => {
    (async () => {
      try {
        const response = await api.getMedia();
        if (response.data) {
          const entry = response.data.find((d: any) => d.id === 'legal_terms_of_service');
          if (entry?.content_value) setHtml(entry.content_value);
          if (entry?.updated_at) setLastUpdated(formatDate(entry.updated_at));
        }
      } catch {}
    })();
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 py-24">
      <div className="container mx-auto px-6 max-w-4xl">
        <Animated>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-8">Terms of Service</h1>
          <p className="text-sm text-slate-500 mb-12 italic">Last Updated: {lastUpdated}</p>
          <div className="prose prose-invert max-w-none space-y-6 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mb-4 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:ml-6 [&_ul]:space-y-2 [&_li]:leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />
        </Animated>
      </div>
    </div>
  );
};

export default TermsOfService;
