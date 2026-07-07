import React, { useState, useEffect } from 'react';
import Animated from './Animated';
import { api } from '../services/api';

const defaultContent = `<h2>1. Introduction</h2>
<p>Welcome to PAWIN PLC. We respect your privacy and are committed to protecting your personal data. This privacy policy will inform you about how we look after your personal data when you visit our website and tell you about your privacy rights and how the law protects you.</p>

<h2>2. The Data We Collect</h2>
<p>We may collect, use, store and transfer different kinds of personal data about you which we have grouped together as follows:</p>
<ul>
<li>Identity Data (name, username or similar identifier)</li>
<li>Contact Data (email address and telephone numbers)</li>
<li>Technical Data (IP address, browser type and version, time zone setting and location)</li>
<li>Usage Data (information about how you use our website)</li>
</ul>

<h2>3. How We Use Your Data</h2>
<p>We will only use your personal data when the law allows us to. Most commonly, we will use your personal data in the following circumstances:</p>
<ul>
<li>To register you as a new member or partner.</li>
<li>To manage our relationship with you.</li>
<li>To improve our website, services, and marketing.</li>
<li>To comply with a legal or regulatory obligation.</li>
</ul>

<h2>4. Data Security</h2>
<p>We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used or accessed in an unauthorized way, altered or disclosed.</p>

<h2>5. Contact Us</h2>
<p>If you have any questions about this privacy policy or our privacy practices, please contact us at: <a href="mailto:privacy@pawin.co.tz">privacy@pawin.co.tz</a></p>`;

const formatDate = (d: string | null | undefined) => {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const PrivacyPolicy: React.FC = () => {
  const [html, setHtml] = useState(defaultContent);
  const [lastUpdated, setLastUpdated] = useState('N/A');

  useEffect(() => {
    (async () => {
      try {
        const response = await api.getMedia();
        if (response.data) {
          const entry = response.data.find((d: any) => d.id === 'legal_privacy_policy');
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
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-8">Privacy Policy</h1>
          <p className="text-sm text-slate-500 mb-12 italic">Last Updated: {lastUpdated}</p>
          <div className="prose prose-invert max-w-none space-y-6 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mb-4 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:ml-6 [&_ul]:space-y-2 [&_li]:leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />
        </Animated>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
