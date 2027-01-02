import React, { useState, useEffect } from 'react';
import { Plus, Minus } from 'lucide-react';
import SectionTitle from '../components/SectionTitle';
import ProjectCard from '../components/ProjectCard';
import { getInitialProjects, subscribeToProjects } from '../services/firebaseService';
import sortProjects from '../utils/sortProjects';
import asset_1 from '../assets/our_service.jpg';

const ACCORDIONS = [
  { id: 1, number: '1.', title: 'Interior Design', content: 'Comprehensive spatial planning, luxury material curation, tailored color palettes, and end-to-end styling.' },
  { id: 2, number: '2.', title: 'Architecture Design', content: 'Master planning, spatial articulation, facade development, and structural coordination blending classical proportions with modern sustainable engineering.' },
  { id: 3, number: '3.', title: 'Office Layouts', content: 'Transforming existing office architecture through structural remodeling, spatial flow optimization, and harmonized lighting schemas.' },
  { id: 4, number: '4.', title: 'Retail Space', content: 'Strategic acoustic appraisals, luxury FF&E procurement advisory, lighting design consultations, and spatial branding.' }
];

export default function ServicesPage({ onNavigate, onSelectProject }) {
  const [openIndex, setOpenIndex] = useState(3);
  const [projects, setProjects] = useState(() => sortProjects(getInitialProjects()));

  useEffect(() => {
    const unsub = subscribeToProjects((data) => Array.isArray(data) && setProjects(sortProjects(data)));
    return () => typeof unsub === 'function' && unsub();
  }, []);

  const recentProjects = projects.slice(0, 2);

  return (
    <div className="bg-[#FAF8F5] dark:bg-ashara-dark min-h-screen animate-fade-in transition-colors duration-300">
      {/* 1. HERO */}
      <section className="w-full">
        <div className="relative w-full h-screen supports-[height:100svh]:h-[100svh] min-h-[500px] bg-black flex flex-col items-center justify-center text-center px-6 overflow-hidden">
          <img
            src={asset_1}
            alt="Dramatically lit vaulted brick architectural arches"
            width={1312}
            height={811}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-80 brightness-110 select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/35 to-black/60" aria-hidden="true" />
          <div className="relative z-10 max-w-4xl mx-auto space-y-6">
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-white font-normal drop-shadow-sm">How We Work</h1>
            <p className="text-base sm:text-lg leading-relaxed text-white/95 font-light max-w-3xl mx-auto drop-shadow-sm">
              Ashara Interiors is an interior design, architecture, and build company passionate about creating inspiring spaces that radiate positivity and reflect our clients' unique identities.
              Specializing in governmental bureaus, commercial spaces, hotels, residential projects, and cultural landmarks, we offer comprehensive services ranging from stand-alone interior design to complete turnkey solutions. On larger projects, we seamlessly integrate with your existing team of architects and contractors, or provide end-to-end project management from concept to completion.
            </p>
          </div>
        </div>
      </section>

      {/* 2. ACCORDION */}
      <section aria-labelledby="how-we-can-help-heading" className="max-w-4xl mx-auto px-6 sm:px-10 pt-16 sm:pt-24 pb-16 space-y-12">
        <h2 id="how-we-can-help-heading" className="font-serif text-3xl sm:text-4xl text-center text-ashara-teal dark:text-white font-normal tracking-wide">
          How We Can Help
        </h2>

        <div className="divide-y divide-gray-200 dark:divide-white/10 max-w-2xl mx-auto border-t border-b border-gray-200 dark:border-white/10">
          {ACCORDIONS.map((item) => {
            const isOpen = openIndex === item.id;
            return (
              <div key={item.id} className="py-6 transition duration-200">
                <button
                  id={`accordion-header-${item.id}`}
                  aria-expanded={isOpen}
                  aria-controls={`accordion-panel-${item.id}`}
                  onClick={() => setOpenIndex(isOpen ? null : item.id)}
                  className="w-full flex items-center justify-between text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold rounded-sm"
                >
                  <div className="flex items-baseline gap-4 sm:gap-6">
                    <span className="font-serif text-xl sm:text-2xl text-ashara-teal dark:text-white font-light">{item.number}</span>
                    <span className="font-serif text-xl sm:text-2xl text-ashara-teal dark:text-white font-normal">{item.title}</span>
                  </div>
                  <span className="text-ashara-teal dark:text-white">
                    {isOpen ? <Minus className="w-4 h-4" aria-hidden="true" /> : <Plus className="w-4 h-4" aria-hidden="true" />}
                  </span>
                </button>
                {isOpen && (
                  <div id={`accordion-panel-${item.id}`} role="region" aria-labelledby={`accordion-header-${item.id}`} className="pt-4 pl-8 sm:pl-12 pr-4 animate-fade-in">
                    <p className="text-base leading-relaxed text-ashara-teal dark:text-white font-light">{item.content}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center pt-4">
          <button onClick={() => onNavigate && onNavigate('contact')} className="btn-ashara-outline">ENQUIRE NOW</button>
        </div>
      </section>

      {/* 3. RECENT PROJECTS */}
      {recentProjects.length > 0 && (
        <section aria-labelledby="services-recent-projects" className="max-w-[1700px] mx-auto px-6 sm:px-10 lg:px-16 pt-8 pb-24 space-y-12 text-center">
          <SectionTitle id="services-recent-projects">Recent Projects</SectionTitle>
          <div className="max-w-[1400px] mx-auto grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-16 text-left">
            {recentProjects.map((item) => (
              <ProjectCard key={item.id} work={item} onSelect={onSelectProject || (() => onNavigate && onNavigate('projects'))} variant="detail" />
            ))}
          </div>
          <div className="pt-12 text-center">
            <button type="button" onClick={() => onNavigate && onNavigate('projects')} className="text-[16px] uppercase tracking-[0.2em] font-bold transition-colors duration-200 text-ashara-teal/60 dark:text-white/60 hover:text-ashara-teal dark:hover:text-white pb-1 border-b border-transparent hover:border-ashara-teal dark:hover:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-ashara-gold">
              VIEW ALL PROJECTS
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
