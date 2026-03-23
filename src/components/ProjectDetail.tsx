import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import Animated from './Animated';

const projectData: Record<string, {
  title: string;
  category: string;
  description: string;
  image: string;
  features: string[];
}> = {
  'expert-consultancy-services': {
    title: 'Expert Consultancy Services',
    category: 'Consultancy',
    description: 'Our consultancy services bridge the gap between complex problems and sustainable solutions. We provide high-level strategic guidance for startups, NGOs, and established corporations looking to scale in the African market.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
    features: [
      'Market Entry Strategy',
      'Operational Efficiency Audit',
      'Financial Modeling & Forecasting',
      'Sustainability Consulting'
    ]
  },
  'e-commerce-solutions': {
    title: 'E-commerce Solutions',
    category: 'Digital Commerce',
    description: 'Transforming traditional businesses into digital powerhouses. We build robust, scalable e-commerce ecosystems including custom platforms, payment gateway integrations, and logistics management.',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
    features: [
      'Custom Web Storefronts',
      'Mobile Commerce Optimization',
      'Integrated Payment Solutions',
      'Inventory Management Systems'
    ]
  },
  'entrepreneur-business-mentorship': {
    title: 'Entrepreneur & Business Mentorship',
    category: 'Capacity Building',
    description: 'Empowering individual founders with the mental models and technical skills required to lead. Our mentorship programs pair upcoming African innovators with seasoned industry veterans.',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
    features: [
      'One-on-One Mentorship',
      'Leadership Development',
      'Fundraising Foundations',
      'Lean Startup Methodology'
    ]
  }
};

const ProjectDetail: React.FC = () => {
  const { name } = useParams<{ name: string }>();
  const navigate = useNavigate();
  const project = name ? projectData[name] : null;

  if (!project) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Project Not Found</h1>
          <button onClick={() => navigate('/')} className="text-[#ffae1f] hover:underline">Return Home</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Hero Section */}
      <div className="relative h-[60vh] w-full">
        <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-slate-900/40 to-slate-900"></div>
        <div className="absolute bottom-10 left-0 w-full px-6">
          <div className="container mx-auto">
            <button 
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-white/80 hover:text-[#ffae1f] transition-colors mb-6 group"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              Back to Overview
            </button>
            <span className="bg-[#ffae1f]/20 text-[#ffae1f] px-3 py-1 rounded-full text-sm font-semibold mb-4 inline-block">
              {project.category}
            </span>
            <h1 className="text-4xl md:text-6xl font-black mb-4">{project.title}</h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 gap-16">
          <Animated>
            <h2 className="text-3xl font-bold mb-6">Overview</h2>
            <p className="text-lg text-slate-400 leading-relaxed mb-8">
              {project.description}
            </p>
          </Animated>
          
          <Animated delay={200}>
            <h2 className="text-3xl font-bold mb-6">Key Areas</h2>
            <div className="grid gap-4">
              {project.features.map((feature, i) => (
                <div key={i} className="flex items-center gap-3 p-4 bg-slate-800/40 rounded-xl border border-slate-800">
                  <CheckCircle2 className="text-[#ffae1f] w-6 h-6 shrink-0" />
                  <span className="font-semibold text-slate-200">{feature}</span>
                </div>
              ))}
            </div>
          </Animated>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
