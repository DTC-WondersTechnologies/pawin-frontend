'use client';

import Link from 'next/link';
import Head from 'next/head'; 
import Image from 'next/image';
import { title } from 'process';

const programs = [
  {
    title: 'Youth Strategy',
    description: 'impeas activitatie, siteminitas exemplca',
    icon: 'group_work'
  },
  {
    title: 'Digital Tools',
    description: 'Lorem oprare eccopere. profficitu nobis digitale.',
    icon: 'devices'
  },
  {
    title: 'Agribusiness',
    description: 'Lorem socore intiousque efficitat aroc macillia, ed.',
    icon: 'agriculture'
  },
  {
    title: 'Mentorship',
    description: 'Lorem mecto ships ni-droitur du tuscinst pias.',
    icon: 'school'
  }
];

const stats = [
  { number: 0, label: 'Graduates Mobilized' },
  { number: 0, label: 'Projects Executed' },
  { number: 0, label: 'International Partnerships' }
];

const teamMembers = [
  {
    title: 'Christopher Sinkamba',
    position: 'Chief Executive Officer - CEO'
  },
  {
    title: 'Johari Ally',
    position: 'Managing Director of Operations'
  },
  {
    title:'George George',
    position:'Director of Business Strategy, Innovation & Consultancy'
  },
  {
    title: 'Maria Said',
    position: ' Director of E-Commerce and Digital Ecosystems'
  },
  {
    title:'Irene Kalumna',
    position:'Director of Marketing, PR & International Relations'
  },
  {
    title: 'Ronaldo Kawawa & Jonas Bakari ',
    position: 'Directors of Entrepreneurship Mentorship & Coaching'
  },
  {
    title:'Oraph',
    position:'Director of Training & Capacity Development'
  },
  {
    title:'Kelvin ',
    position:'Director of Business Strategy & Innovation'
  }
  ,
  {
    title:'Baraka',
    position:'Director of Research, Monitoring & Impact Evaluation'
  },
  {
    title:'Ombeni ',
    position:'Director of Partnerships, Grants & Investment Mobilization'
  }
];


const blogPosts = [
  {
    title:'Pawin Event',
    description:'We’re building a powerful movement of 50,000 students and graduates across Tanzania—organized into WhatsApp networks, led by trained youth leaders, and empowered with knowledge, job alerts, training, and mentorship.'
  },
  {
    title:'Modern agriculture and agribusiness',
    description:'We’re building a powerful movement of 50,000 students and graduates across Tanzania—organized into WhatsApp networks, led by trained youth leaders, and empowered with knowledge, job alerts, training, and mentorship.'
  }
];

const footerStats = [
  { number: 0, label: 'Youth Mobilized' },
  { number: 0, label: 'Projects Executed' },
  { number: 0, label: 'Countries' }
];

const navLinks = [
  { href: '#', label: 'Home' },
  { href: '#', label: 'About Us' },
  { href: '#', label: 'Programs' },
  { href: '#', label: 'Blog/News' },
  { href: '#', label: 'Partners & Donors' },
  { href: '#', label: 'Contact Us' }
];

const footerLinks = {
  quickLinks: ['Home', 'About', 'Programs', 'Blog', 'Contact'],
  resources: ['Partner With Us', 'Volunteer', 'Donate', 'Media Kit']
};

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* <Head>
        <title>PAWIN - Unlocking Youth Potential</title>
        <meta name="description" content="PAWIN - Empowering youth through innovation and collaboration" />
      </Head> */}

      {/* Header */}
      <header className="bg-white shadow-md relative h-18  top-0 z-0" 
      style={
        {
          backgroundColor:'#011329'
        }
      }>
        <div className="container mx-auto p-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Image 
                alt="PAWIN Logo" 
                className="h-16 w-40 mr-1" 
                src="/logo-1.png" 
                width={400}
                height={100}
                priority
              />
              {/* <span className="text-xl font-bold text-gray-800">PAWIN</span> */}
            </div>
            
            <nav className="hidden md:flex items-center space-x-8">
              {navLinks.map((link, index) => (
                <Link 
                  key={index} 
                  href={link.href}
                  className="text-white hover:text-yellow-500 font-medium transition-colors duration-300"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center space-x-5">
              <div className="relative">
                <button className="flex items-center text-gray-600">
                  <span className="material-icons text-white">EN</span>
                </button>
              </div>
              <Link 
                href="/join" 
                className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded-md transition duration-300"
              >
                Join Now
              </Link>

              {/* Hii sehemu ya donation hapo ipo commented ukiiona please nambie ili tuchague kama itakuwepo au vipi */}
              {/* <Link 
                href="/donate" 
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition duration-300"
              >
                Donate
              </Link> */}
            </div>

            <div className="md:hidden">
              <button className="text-gray-800 focus:outline-none">
                <span className="material-icons">menu</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-[500px] bg-cover bg-center" style={{ backgroundImage: "url('/hero-bg.jpg')" }}>
        <div className="absolute inset-0 bg-black opacity-50"></div>
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center text-white p-4">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">Unlocking Youth Potential for a Transformed Africa</h1>
          {/* <p className="text-lg md:text-xl mb-8">Join the 50,000 Youth Strategy – Empowerment Through Innovation</p> */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Link 
              href="/join" 
              className="bg-gray-700 hover:bg-gray-800 text-white font-bold py-3 px-6 rounded-md transition duration-300"
            >
              Join Now
            </Link>
            <Link 
              href="/about" 
              className="bg-white hover:bg-gray-200 text-gray-800 font-bold py-3 px-6 rounded-md transition duration-300"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="py-16 bg-gray">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-start justify-center">
            <div className="w-full md:w-2/2 pr-0 md:pr-12 mb-8 md:mb-0">
              <h2
                 className="text-3xl font-bold text-gray-800 mb-4">
                “What if one idea, one platform, and one purpose could unlock the future of a generation?”
              </h2>
              <p className="text-gray-600 text-2xl font-bold leading-relaxed mb-4">

                  Welcome to PAWIN – Pamoja Winners – a bold, youth-driven movement transforming the face of Africa’s economy through innovation, entrepreneurship, and inclusive growth.

                  We are not just a company. We are a revolution in mindset. We are a catalyst for self-reliance. We are a gateway to impact.
                </p>
              
            </div>
            
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-start justify-center">
            <div className="w-full md:w-1/2 pr-0 md:pr-12 mb-8 md:mb-0">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">About PAWIN</h2>
              <div className=" p-6 rounded-lg bg-white ">
                <p className="text-gray-600 leading-relaxed mb-4">
                  PAWIN seeks to create a conducive environment for addressing youth unemployment, collaborating with stakeholders to foster innovation and entrepreneurship.
                </p>
                <Link 
                  href="/about" 
                  className="inline-block mt-4 bg-white text-gray-800 border border-gray-300 font-semibold py-2 px-4 rounded-md hover:bg-gray-100 transition duration-300"
                >
                  Read More
                </Link>
              </div>
            </div>
            <div className="w-full my-16 md:w-1/3">
              <div className="bg-gray-100 p-8 rounded-lg shadow-sm text-center">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Become a Member</h3>
                <Link 
                  href="/join" 
                  className="inline-block bg-white text-gray-800 border border-gray-300 font-semibold py-2 px-6 rounded-md hover:bg-gray-100 transition duration-300"
                >
                  Become a Member
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Programs Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center md:text-left">Programs & Projects Highlights</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {programs.map((program, index) => (
              <div key={index} className="bg-white p-6 rounded-lg border shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center mb-4">
                  <span className="material-icons text-3xl text-gray-600 mr-3">{program.icon}</span>
                  <h3 className="font-bold text-lg text-gray-800">{program.title}</h3>
                </div>
                <p className="text-gray-600 text-sm mb-4">{program.description}</p>
                <Link 
                  href={`/programs/${program.title.toLowerCase().replace(/\s+/g, '-')}`}
                  className="font-semibold text-gray-700 hover:text-gray-900 text-sm"
                >
                  Explore
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            {stats.map((stat, index) => (
              <div key={index} className="p-4">
                <h3 className="text-4xl font-bold text-gray-800">{stat.number}</h3>
                <p className="text-gray-600">{stat.label}</p>
              </div>
            ))}
            <div className="hidden md:flex items-center justify-center">
              <span className="material-icons text-5xl text-gray-500 mr-2">group</span>
              <div>
                <h3 className="text-4xl font-bold text-gray-800">0</h3>
                <p className="text-gray-600">International Partnerships</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Blog Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center md:text-left">Blog/News</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {blogPosts.map((post, index) => (
              <div key={index} className="bg-white p-6 rounded-lg border shadow-sm hover:shadow-md transition-shadow">
                <h3 className="font-bold text-lg text-gray-800 mb-2">{post.title}</h3>
                <p className="text-gray-600 text-sm mb-4">{post.description}</p>
                <Link 
                  href={`/blog/${post.title.toLowerCase().replace(/\s+/g, '-')}`}
                  className="font-semibold text-gray-700 hover:text-gray-900 text-sm"
                >
                  Read More
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-10 bg-gray-50">
        <div className="container mx-auto px-16">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center md:text-left">Our Team</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {teamMembers.map((post, index) => (
              <div key={index} className="bg-white p-4 rounded-lg border shadow-sm hover:shadow-md transition-shadow">
                <h3 className="font-bold text-lg text-gray-800 mb-2">{post.title}</h3>
                <p className="text-gray-600 text-sm mb-4">{post.position}</p>

                {/* Hapa ni Links za Members Pia hapa ukipaona nikumbushe /MrDino-Tz/ ili tujue tunaweka au vipi  */}
                {/* <Link 
                  href={`/blog/${post.title.toLowerCase().replace(/\s+/g, '-')}`}
                  className="font-semibold text-gray-700 hover:text-gray-900 text-sm"
                >
                  Read More
                </Link> */}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#3a0e0d] text-white">
        <div className="container mx-auto px-6 py-12">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center py-8 border-b border-gray-700 mb-8">
            {footerStats.map((stat, index) => (
              <div key={index}>
                <h4 className="text-3xl font-bold">{stat.number}</h4>
                <p className="text-gray-300">{stat.label}</p>
              </div>
            ))}
          </div>


          {/* Main Footer Content */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-10">
            {/* Quick Links */}
            <div>
              <h5 className="font-bold text-lg mb-4">Quick Links</h5>
              <ul className="space-y-3">
                {footerLinks.quickLinks.map((link, index) => (
                  <li key={index}>
                    <Link 
                      href={`/${link.toLowerCase() === 'home' ? '' : link.toLowerCase()}`}
                      className="text-gray-300 hover:text-white transition-colors"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h5 className="font-bold text-lg mb-4">Resources</h5>
              <ul className="space-y-3">
                {footerLinks.resources.map((link, index) => (
                  <li key={index}>
                    <Link 
                      href={`/${link.toLowerCase().replace(/\s+/g, '-')}`}
                      className="text-gray-300 hover:text-white transition-colors"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h5 className="font-bold text-lg mb-4">Contact Info</h5>
              <ul className="space-y-3 text-gray-300">
                <li>Email: contact@pawin.org</li>
                <li>Phone: +255 700 755 560</li>
                <li>Address: 66604 Kijitonyama, Dar es salaam, Tanzania</li>
              </ul>
              <div className="mt-6">
                <button className="flex items-center text-gray-300 hover:text-white transition-colors">
                  <span className="material-icons">language</span>
                  <span className="ml-2">Language</span>
                </button>
              </div>
            </div>

            {/* Newsletter */}
            <div>
              <h5 className="font-bold text-lg mb-4">Subscribe to our Newsletter</h5>
              <form className="space-y-3">
                <input 
                  type="email" 
                  placeholder="Your email address" 
                  className="w-full p-2 rounded-md bg-gray-700 text-white border border-gray-600 focus:outline-none focus:border-yellow-500"
                />
                <button 
                  type="submit" 
                  className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-800 font-bold py-2 px-4 rounded-md transition duration-300"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>

          {/* Bottom Footer */}
          <div className="border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <p>© 2025 PAWIN</p>
            
            {/* Social Icons */}
            <div className="flex space-x-5 my-4 md:my-0">
              {[
                { name: 'LinkedIn', icon: 'linkedin' },
                { name: 'Twitter', icon: 'twitter' },
                { name: 'Instagram', icon: 'instagram' },
                { name: 'YouTube', icon: 'youtube' },
                { name: 'Facebook', icon: 'facebook' }
              ].map((social, index) => (
                <a 
                  key={index} 
                  href="#" 
                  className="hover:opacity-80 transition-opacity"
                  aria-label={social.name}
                >
                  <span className="material-icons">{social.icon}</span>
                </a>
              ))}
            </div>

            {/* Legal Links */}
            <div className="flex space-x-6">
              <Link href="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-white transition-colors">
                Terms & Conditions
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
