import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Target, Compass, FileText, BarChart3, Users, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Animated from './Animated';

const projectData: Record<string, {
  title: string;
  category: string;
  description: string;
  image: string;
  features: string[];
  longDescription?: string[];
  offerings?: { title: string; description: string }[];
  approach?: { title: string; description: string }[];
  deliverables?: string[];
  outcomes?: string[];
  sectors?: string[];
}> = {
  'research-consultancy': {
    title: 'Research Consultancy',
    category: 'Research',
    description: 'We turn evidence into actionable insight. Our research practice delivers market studies, feasibility assessments, and data-driven analysis that help organizations understand opportunities and make confident decisions across African markets.',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
    features: [
      'Market & Industry Research',
      'Feasibility Studies',
      'Data Collection & Analysis',
      'Policy & Competitor Intelligence'
    ],
    longDescription: [
      'PAWIN’s research practice exists to replace guesswork with evidence. We design and execute studies that reveal how markets actually work — who the buyers are, what they value, where the gaps sit, and what it will realistically take to succeed.',
      'Every engagement starts with the decision you need to make. We then build a methodology around that decision: primary fieldwork where it adds certainty, rigorous secondary analysis where it adds speed, and transparent modelling where the numbers matter.',
      'Our team works across agriculture, mining, construction, technology, financial services, and the public sector, with a particular focus on pan-African market entry, SME growth, and programme evaluation.'
    ],
    offerings: [
      {
        title: 'Market & Industry Research',
        description: 'Market sizing, segmentation, demand assessment, and trend analysis that show where real opportunity exists — and where it does not.'
      },
      {
        title: 'Feasibility & Business Case Studies',
        description: 'Independent viability testing covering demand, cost structure, operating model, and risk, so investment decisions rest on evidence rather than assumption.'
      },
      {
        title: 'Consumer & Stakeholder Insight',
        description: 'Surveys, in-depth interviews, and focus groups that capture how customers, partners, and communities actually experience a product or market.'
      },
      {
        title: 'Policy & Regulatory Analysis',
        description: 'Clear mapping of the legal, licensing, tax, and compliance landscape in each target market, including practical implications for entry and operations.'
      },
      {
        title: 'Competitor & Landscape Mapping',
        description: 'Structured profiles of competitors, substitutes, and value-chain players, revealing positioning gaps and realistic routes to differentiation.'
      },
      {
        title: 'Monitoring, Evaluation & Learning',
        description: 'Baseline, midline, and endline studies that measure programme outcomes and turn findings into improvements for the next cycle.'
      }
    ],
    approach: [
      {
        title: 'Frame the decision',
        description: 'We clarify the decision at stake, agree the scope, and define the questions the research must answer.'
      },
      {
        title: 'Design the methodology',
        description: 'We select the right mix of qualitative and quantitative methods, sample sizes, and data sources for the budget and timeline.'
      },
      {
        title: 'Collect the evidence',
        description: 'Field teams gather primary data through surveys, interviews, and observation, supported by structured secondary research.'
      },
      {
        title: 'Analyse and triangulate',
        description: 'We clean, code, and cross-check the data, then model the findings so conclusions hold up under scrutiny.'
      },
      {
        title: 'Recommend and brief',
        description: 'Findings are delivered as a clear report and an executive briefing, with prioritised, practical recommendations.'
      }
    ],
    deliverables: [
      'Research brief and methodology note',
      'Data collection instruments (questionnaires, guides)',
      'Cleaned datasets and codebook',
      'Full analysis report',
      'Executive summary and slide deck',
      'Prioritised recommendations roadmap',
      'Findings workshop with your team'
    ],
    outcomes: [
      'Confident market-entry and expansion decisions',
      'Evidence-backed funding and grant proposals',
      'Reduced commercial and regulatory risk',
      'Clearer product, pricing, and positioning choices',
      'Measurable programme and social impact'
    ],
    sectors: [
      'Agriculture',
      'Mining & Extractives',
      'Construction & Infrastructure',
      'Technology & Digital',
      'Financial Services',
      'SMEs & Entrepreneurship',
      'Public Sector & Development'
    ]
  },
  'business-strategy-consultancy': {
    title: 'Business Strategy & Consultancy',
    category: 'Strategy',
    description: 'We deliver excellence with international standards, helping organizations navigate complex market dynamics. Our strategic advisory services focus on long-term sustainability, operational optimization, and competitive positioning within the pan-African landscape.',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
    features: [
      'Strategic Market Analysis',
      'Operational Excellence Audits',
      'Business Model Innovation',
      'Change Management & Scaling'
    ],
    longDescription: [
      'Great strategy is not a document — it is a set of clear choices about where to play, how to win, and what to stop doing. We work alongside leadership teams to turn ambition into a practical, resourced plan.',
      'Our advisory combines market evidence, financial reality, and operational insight. We stress-test assumptions, surface the trade-offs, and help you commit to a direction the whole organisation can execute.',
      'Engagements range from focused market-entry studies to full operating-model redesigns, always measured against the outcomes that matter to your business.'
    ],
    offerings: [
      {
        title: 'Strategic Planning',
        description: 'A clear, prioritised strategy covering vision, market position, growth pillars, and the trade-offs required to win.'
      },
      {
        title: 'Market Entry Strategy',
        description: 'Evidence-based analysis of new markets, customers, channels, and partners, with a phased entry plan and risk controls.'
      },
      {
        title: 'Operational Excellence',
        description: 'Diagnostics of processes, cost structure, and capacity, followed by improvements that lift quality and margin.'
      },
      {
        title: 'Business Model Innovation',
        description: 'Redesign of revenue models, value propositions, and delivery models to unlock new growth or defend existing ground.'
      },
      {
        title: 'Organisational Design & Change',
        description: 'Structures, roles, and change programmes that make the strategy executable and keep teams aligned.'
      },
      {
        title: 'Growth & Scaling Advisory',
        description: 'Hands-on support for expansion — from pilot to scale — including governance, systems, and performance management.'
      }
    ],
    approach: [
      {
        title: 'Diagnose',
        description: 'We assess the market, the business, and the numbers to establish a shared fact base and the real constraints.'
      },
      {
        title: 'Prioritise',
        description: 'We identify the few choices that create the most value and agree what will be deprioritised.'
      },
      {
        title: 'Design',
        description: 'We shape the strategy, operating model, and initiatives, with financial and operational implications made explicit.'
      },
      {
        title: 'Implement',
        description: 'We build the roadmap, governance, and KPIs, and support delivery through the first critical milestones.'
      },
      {
        title: 'Measure',
        description: 'We track results against agreed metrics and adjust the plan as evidence accumulates.'
      }
    ],
    deliverables: [
      'Strategy diagnostic and fact base',
      'Market and competitive assessment',
      'Strategic options with trade-offs',
      'Operating model blueprint',
      'Implementation roadmap and milestones',
      'KPI framework and dashboard',
      'Board-ready presentation'
    ],
    outcomes: [
      'A clear, shared strategic direction',
      'Better resource allocation and cost control',
      'Faster, more disciplined execution',
      'A resilient, scalable business model',
      'Confident decisions supported by evidence'
    ],
    sectors: [
      'Financial Services',
      'Technology & Digital',
      'Retail & Consumer',
      'Agriculture & Agribusiness',
      'Construction & Infrastructure',
      'SMEs & Entrepreneurship',
      'Public Sector & Development'
    ]
  },
  'ecommerce-digital-transformation': {
    title: 'E-Commerce & Digital Transformation',
    category: 'Digital',
    description: 'Connecting Africa to the global economy through robust digital infrastructure. We specialize in transforming traditional business models into digital-first powerhouses, leveraging e-commerce, cloud computing, and data-driven insights.',
    image: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
    features: [
      'Full-stack E-commerce Deployment',
      'Digital Payment Integration',
      'Supply Chain Digitization',
      'Omnichannel Strategy'
    ],
    longDescription: [
      'Digital transformation is not about buying software — it is about changing how a business sells, operates, and learns. We help organisations move from manual, fragmented processes to connected digital operations that scale.',
      'Our team designs and builds e-commerce storefronts, integrates payments and logistics, and puts the data in place to make better commercial decisions. For traditional businesses, we sequence the transition so operations keep running while the digital channel grows.',
      'As an operator in e-commerce ourselves, we bring practical delivery experience, not just advisory slides — from storefront launch to fulfilment and retention.'
    ],
    offerings: [
      {
        title: 'E-commerce Platform Build',
        description: 'Design and deployment of online storefronts — product catalogues, checkout, and content — built to convert and scale.'
      },
      {
        title: 'Payments & Checkout',
        description: 'Integration of cards, mobile money, and bank transfer providers, with reconciliation and fraud controls.'
      },
      {
        title: 'Supply Chain & Fulfilment',
        description: 'Inventory systems, order routing, and delivery partnerships that make the digital promise operationally real.'
      },
      {
        title: 'Omnichannel Strategy',
        description: 'A coherent experience across shop, web, marketplaces, and social channels, with consistent pricing and stock.'
      },
      {
        title: 'Data, Analytics & Automation',
        description: 'Tracking, dashboards, and automated workflows that turn transactions into usable insight.'
      },
      {
        title: 'Digital Transformation Roadmap',
        description: 'A phased, prioritised plan to digitise core processes without disrupting day-to-day operations.'
      }
    ],
    approach: [
      {
        title: 'Assess',
        description: 'We review your digital maturity, customers, operations, and systems to find the highest-value gaps.'
      },
      {
        title: 'Design',
        description: 'We define the target architecture, channel strategy, and a delivery plan sized to your budget.'
      },
      {
        title: 'Build',
        description: 'We configure or develop the platform, integrate payments and logistics, and prepare content and data.'
      },
      {
        title: 'Launch',
        description: 'We test end-to-end, train your team, and go live with monitoring and support in place.'
      },
      {
        title: 'Optimise',
        description: 'We track conversion, fulfilment, and retention, and continuously improve the experience.'
      }
    ],
    deliverables: [
      'Digital maturity assessment',
      'Platform and architecture blueprint',
      'Live e-commerce storefront',
      'Payment and checkout integrations',
      'Analytics and tracking setup',
      'Team training and documentation',
      'Post-launch optimisation plan'
    ],
    outcomes: [
      'A working online sales channel',
      'Faster, more reliable payments',
      'Real-time visibility of stock and orders',
      'Lower cost to serve and fewer errors',
      'A scalable foundation for future growth'
    ],
    sectors: [
      'Retail & Consumer Goods',
      'Fashion & Lifestyle',
      'Electronics & Technology',
      'Agribusiness & Fresh Produce',
      'B2B Distribution',
      'Services & Bookings',
      'Cross-border Trade'
    ]
  },
  'training-mentorship-capacity-building': {
    title: 'Training, Mentorship & Capacity Building',
    category: 'Education',
    description: 'Unlocking hidden potential through structured guidance and professional development. Our programs are designed to equip the next generation of African leaders and entrepreneurs with the technical and soft skills required for global success.',
    image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
    features: [
      'Executive Leadership Coaching',
      'Entrepreneurship Bootcamps',
      'Technical Skill Workshops',
      'Corporate Training Programs'
    ],
    longDescription: [
      'Capability is the constraint that most organisations underestimate. We build it deliberately — through structured training, practical mentorship, and programmes that connect learning to real work.',
      'Our facilitators combine professional experience with adult-learning methods, so participants leave with skills they can apply immediately rather than notes they never revisit.',
      'We work with founders, teams, and institutions, tailoring content to the sector, maturity, and goals of each group.'
    ],
    offerings: [
      {
        title: 'Executive Leadership Coaching',
        description: 'One-to-one and team coaching for leaders navigating growth, change, and complex stakeholder environments.'
      },
      {
        title: 'Entrepreneurship Bootcamps',
        description: 'Intensive programmes covering business models, finance, sales, and pitching, with real deliverables each week.'
      },
      {
        title: 'Technical Skills Workshops',
        description: 'Practical sessions in digital tools, data, e-commerce operations, project management, and other in-demand skills.'
      },
      {
        title: 'Corporate Training',
        description: 'Custom programmes aligned to organisational goals, delivered on-site or remotely for teams at any level.'
      },
      {
        title: 'Mentorship Programmes',
        description: 'Structured matching, goals, and check-ins that turn informal advice into measurable progress.'
      },
      {
        title: 'Curriculum Design',
        description: 'Learning paths, materials, and assessment frameworks built for institutions and development programmes.'
      }
    ],
    approach: [
      {
        title: 'Assess needs',
        description: 'We identify the capability gaps and the business outcomes the programme must support.'
      },
      {
        title: 'Design',
        description: 'We build the curriculum, format, and assessment approach around the participants and their context.'
      },
      {
        title: 'Deliver',
        description: 'Workshops and coaching are facilitated by practitioners, with exercises tied to real work.'
      },
      {
        title: 'Mentor',
        description: 'Participants are matched with mentors and given goals and check-ins to sustain momentum.'
      },
      {
        title: 'Evaluate',
        description: 'We measure capability and application, then refine the programme for the next cohort.'
      }
    ],
    deliverables: [
      'Training needs assessment',
      'Custom curriculum and materials',
      'Facilitated workshops or bootcamp',
      'Mentor matching and guidance',
      'Participant assessments and feedback',
      'Certificates of completion',
      'Impact and evaluation report'
    ],
    outcomes: [
      'Stronger practical skills across teams',
      'More confident, capable leaders',
      'Founders progressing from idea to revenue',
      'Improved retention and internal mobility',
      'Measurable capability and performance gains'
    ],
    sectors: [
      'Entrepreneurship & Startups',
      'SMEs & Family Business',
      'Corporate Teams',
      'Youth & Graduates',
      'Public Sector',
      'NGOs & Development Programmes'
    ]
  },
  'agriculture-mining-construction': {
    title: 'Agriculture, Mining & Construction',
    category: 'Development',
    description: "Driving Africa's sustainable development by modernizing core industries. We integrate technology and sustainable practices into agriculture, extraction, and infrastructure to create value that lasts for generations.",
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
    features: [
      'Agri-Tech Implementation',
      'Sustainable Mining Solutions',
      'Smart Construction Tech',
      'Resource Efficiency Management'
    ],
    longDescription: [
      'Africa’s core industries — agriculture, mining, and construction — carry much of the continent’s growth, yet often operate below their potential. We help modernise them with appropriate technology and sustainable practice.',
      'Our work spans production, processing, and infrastructure: improving yields and quality, reducing waste and safety risk, and strengthening the standards and systems that make enterprises investable.',
      'We combine technical assessment with commercial reality, so improvements are practical, costed, and sustained by local teams.'
    ],
    offerings: [
      {
        title: 'Agri-Tech Implementation',
        description: 'Precision farming, irrigation, post-harvest handling, and digital tools that raise yields and reduce losses.'
      },
      {
        title: 'Sustainable Mining Solutions',
        description: 'Environmental management, safety systems, and responsible extraction practices that protect people and licence to operate.'
      },
      {
        title: 'Smart Construction Tech',
        description: 'Digital project controls, materials optimisation, and modern methods that improve quality and timelines.'
      },
      {
        title: 'Resource Efficiency',
        description: 'Audits of energy, water, and materials use, with measures that cut cost and environmental footprint.'
      },
      {
        title: 'Value Chain Development',
        description: 'Strengthening linkages from producers to processors and markets, including aggregation and off-take models.'
      },
      {
        title: 'Compliance & Standards',
        description: 'Gap assessments and systems aligned to local and international standards, certification, and ESG expectations.'
      }
    ],
    approach: [
      {
        title: 'Assess',
        description: 'Site and enterprise assessment covering operations, technology, sustainability, and commercial performance.'
      },
      {
        title: 'Design',
        description: 'Technical and financial design of interventions, with clear costs, risks, and expected returns.'
      },
      {
        title: 'Pilot',
        description: 'Controlled implementation on a defined scope to prove the approach before wider investment.'
      },
      {
        title: 'Scale',
        description: 'Roll-out supported by training, standard operating procedures, and local ownership.'
      },
      {
        title: 'Monitor',
        description: 'Ongoing measurement of productivity, safety, cost, and environmental indicators.'
      }
    ],
    deliverables: [
      'Baseline operational assessment',
      'Technical recommendations and costing',
      'Implementation and phasing plan',
      'Pilot results and lessons',
      'Standards and compliance checklist',
      'Team training and SOPs',
      'Impact monitoring framework'
    ],
    outcomes: [
      'Higher yields and better product quality',
      'Safer, more compliant operations',
      'Lower waste and resource costs',
      'Improved access to markets and finance',
      'Sustainable value for host communities'
    ],
    sectors: [
      'Agriculture & Agribusiness',
      'Mining & Extractives',
      'Construction & Infrastructure',
      'Energy & Utilities',
      'Logistics & Transport',
      'Environmental Services'
    ]
  },
  'partnerships-grants-investment': {
    title: 'Partnerships, Grants & Investment',
    category: 'Growth',
    description: 'Building bridges for growth and impact by connecting high-potential projects with strategic capital. We facilitate international partnerships, manage grant acquisitions, and prepare organizations for multi-stage investment rounds.',
    image: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
    features: [
      'Investment Readiness Prep',
      'Grant Writing & Management',
      'Strategic Global Partnerships',
      'Impact Investment Sourcing'
    ],
    longDescription: [
      'Capital follows clarity. We help high-potential projects become fundable — with a credible story, defensible numbers, and the governance investors and donors expect.',
      'Our work connects enterprises and programmes to the right partners, grants, and investors, then supports the diligence and reporting that turn a first conversation into a lasting relationship.',
      'We are equally comfortable preparing an SME for its first external round and helping a development programme structure a multi-year partnership.'
    ],
    offerings: [
      {
        title: 'Investment Readiness',
        description: 'Assessment and preparation of strategy, financial model, governance, and documentation needed to raise capital.'
      },
      {
        title: 'Grant Writing & Management',
        description: 'Identification of relevant funding calls, proposal development, budgeting, and compliant grant reporting.'
      },
      {
        title: 'Strategic Partnerships',
        description: 'Partner mapping and facilitation for corporates, institutions, and international organisations.'
      },
      {
        title: 'Investor Sourcing',
        description: 'Curated introductions to angels, impact funds, DFIs, and family offices aligned to your stage and sector.'
      },
      {
        title: 'Due Diligence Support',
        description: 'Data rooms, KPI packs, and management preparation to make diligence faster and smoother.'
      },
      {
        title: 'Impact Measurement',
        description: 'Frameworks and reporting that evidence social and environmental outcomes credibly.'
      }
    ],
    approach: [
      {
        title: 'Position',
        description: 'We clarify the funding need, the value proposition, and the right type of capital or partner.'
      },
      {
        title: 'Package',
        description: 'We build the pitch, financial model, data room, and supporting documents.'
      },
      {
        title: 'Connect',
        description: 'We make targeted introductions and manage outreach to relevant funders and partners.'
      },
      {
        title: 'Negotiate',
        description: 'We support term discussions, diligence responses, and alignment of expectations.'
      },
      {
        title: 'Close & report',
        description: 'We help finalise agreements and set up reporting that keeps relationships strong.'
      }
    ],
    deliverables: [
      'Investment readiness assessment',
      'Pitch deck and financial model',
      'Grant proposals and budgets',
      'Partner and funder mapping',
      'Data room and diligence pack',
      'Term sheet and negotiation support',
      'Impact and reporting framework'
    ],
    outcomes: [
      'Funding secured on fair terms',
      'Credible, long-term partnerships',
      'Faster, smoother due diligence',
      'Compliant, confident donor reporting',
      'A stronger platform for growth'
    ],
    sectors: [
      'SMEs & Startups',
      'Impact Ventures',
      'Development Programmes',
      'Agribusiness',
      'Technology & Innovation',
      'Public-Private Partnerships',
      'NGOs & Foundations'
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
    <motion.div 
      key={name}
      initial={{ opacity: 0, filter: "blur(10px)", scale: 0.98 }}
      animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen bg-slate-900 text-white"
    >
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

      {/* Overview + Key Areas */}
      <div className="container mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 gap-16">
          <Animated>
            <h2 className="text-3xl font-bold mb-6">Overview</h2>
            <p className="text-lg text-slate-400 leading-relaxed mb-6">
              {project.description}
            </p>
            {project.longDescription?.map((paragraph, i) => (
              <p key={i} className="text-base text-slate-400 leading-relaxed mb-4">
                {paragraph}
              </p>
            ))}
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

      {/* What We Offer */}
      {project.offerings && project.offerings.length > 0 && (
        <div className="border-t border-slate-800/60">
          <div className="container mx-auto px-6 py-20">
            <Animated className="max-w-3xl mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">What We Offer</h2>
              <p className="text-lg text-slate-400">
                Practical services designed around the outcomes our clients actually need.
              </p>
            </Animated>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {project.offerings.map((item, i) => (
                <Animated key={item.title} delay={i * 80}>
                  <div className="h-full p-6 bg-slate-800/40 rounded-2xl border border-slate-800 hover:border-[#ffae1f]/40 transition-colors">
                    <div className="w-11 h-11 rounded-xl bg-[#ffae1f]/10 flex items-center justify-center mb-4">
                      {i === 0 && <BarChart3 className="w-5 h-5 text-[#ffae1f]" />}
                      {i === 1 && <Target className="w-5 h-5 text-[#ffae1f]" />}
                      {i === 2 && <Users className="w-5 h-5 text-[#ffae1f]" />}
                      {i === 3 && <FileText className="w-5 h-5 text-[#ffae1f]" />}
                      {i === 4 && <Compass className="w-5 h-5 text-[#ffae1f]" />}
                      {i === 5 && <CheckCircle2 className="w-5 h-5 text-[#ffae1f]" />}
                    </div>
                    <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{item.description}</p>
                  </div>
                </Animated>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Our Approach */}
      {project.approach && project.approach.length > 0 && (
        <div className="border-t border-slate-800/60 bg-slate-950/40">
          <div className="container mx-auto px-6 py-20">
            <Animated className="max-w-3xl mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Approach</h2>
              <p className="text-lg text-slate-400">
                A disciplined five-step process that keeps the work tied to the outcome it is meant to deliver.
              </p>
            </Animated>
            <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
              {project.approach.map((step, i) => (
                <Animated key={step.title} delay={i * 90}>
                  <div className="h-full p-6 bg-slate-900/70 rounded-2xl border border-slate-800">
                    <span className="text-3xl font-black text-[#ffae1f]/40">0{i + 1}</span>
                    <h3 className="text-base font-bold mt-3 mb-2">{step.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{step.description}</p>
                  </div>
                </Animated>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Deliverables + Outcomes */}
      {(project.deliverables || project.outcomes) && (
        <div className="border-t border-slate-800/60">
          <div className="container mx-auto px-6 py-20">
            <div className="grid md:grid-cols-2 gap-16">
              {project.deliverables && (
                <Animated>
                  <h2 className="text-3xl font-bold mb-6">What You Receive</h2>
                  <div className="grid gap-3">
                    {project.deliverables.map((item, i) => (
                      <div key={i} className="flex items-start gap-3 p-4 bg-slate-800/40 rounded-xl border border-slate-800">
                        <FileText className="text-[#ffae1f] w-5 h-5 shrink-0 mt-0.5" />
                        <span className="text-slate-300">{item}</span>
                      </div>
                    ))}
                  </div>
                </Animated>
              )}
              {project.outcomes && (
                <Animated delay={200}>
                  <h2 className="text-3xl font-bold mb-6">Outcomes</h2>
                  <div className="grid gap-3">
                    {project.outcomes.map((item, i) => (
                      <div key={i} className="flex items-start gap-3 p-4 bg-slate-800/40 rounded-xl border border-slate-800">
                        <CheckCircle2 className="text-[#ffae1f] w-5 h-5 shrink-0 mt-0.5" />
                        <span className="text-slate-300">{item}</span>
                      </div>
                    ))}
                  </div>
                </Animated>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sectors */}
      {project.sectors && project.sectors.length > 0 && (
        <div className="border-t border-slate-800/60 bg-slate-950/40">
          <div className="container mx-auto px-6 py-20">
            <Animated className="max-w-3xl mb-8">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Sectors We Cover</h2>
              <p className="text-lg text-slate-400">
                Cross-sector experience that lets us compare models, benchmarks, and lessons from adjacent industries.
              </p>
            </Animated>
            <div className="flex flex-wrap gap-3">
              {project.sectors.map((sector) => (
                <span
                  key={sector}
                  className="px-4 py-2 rounded-full bg-slate-800/60 border border-slate-700 text-sm font-medium text-slate-300"
                >
                  {sector}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="border-t border-slate-800/60">
        <div className="container mx-auto px-6 py-20">
          <Animated>
            <div className="rounded-3xl border border-[#ffae1f]/30 bg-gradient-to-br from-[#ffae1f]/10 via-slate-900 to-slate-900 p-10 md:p-14 flex flex-col md:flex-row md:items-center gap-8 justify-between">
              <div className="max-w-2xl">
                <h2 className="text-2xl md:text-3xl font-bold mb-3">Ready to move forward?</h2>
                <p className="text-slate-400">
                  Tell us what you are trying to achieve and we will scope an approach around it.
                </p>
              </div>
              <button
                onClick={() => navigate('/contact')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#ffae1f] text-slate-950 px-6 py-3 font-bold hover:bg-[#ffbe4d] transition-all shrink-0"
              >
                Talk to Us
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </Animated>
        </div>
      </div>
    </motion.div>
  );
};

export default ProjectDetail;
