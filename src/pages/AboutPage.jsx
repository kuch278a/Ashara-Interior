import React, { useState, useEffect } from 'react';
import SectionTitle from '../components/SectionTitle';
import ProjectCard from '../components/ProjectCard';
import { getInitialProjects, subscribeToProjects } from '../services/firebaseService';
import sortProjects from '../utils/sortProjects';
import { handleImageError } from '../utils/imageFallback';
import asset_1 from '../assets/p6_revenues.jpg';
import aboutHeroImg from '../assets/about_hero.jpg';
import ceoImage from '../assets/michael_dessalegn.jpg';
import ourServiceImg from '../assets/our_service.jpg';
import visionImg from '../assets/projects/stitched_adama_lounge.jpeg';

export default function AboutPage({ onNavigate, onSelectProject }) {
  const [projects, setProjects] = useState(() => sortProjects(getInitialProjects()));

  useEffect(() => {
    const unsub = subscribeToProjects((data) => Array.isArray(data) && setProjects(sortProjects(data)));
    return () => typeof unsub === 'function' && unsub();
  }, []);

  const recentProjects = projects.slice(0, 2);

  return (
    <div className="bg-white dark:bg-ashara-dark min-h-screen animate-fade-in transition-colors duration-300">
      {/* 1. HERO */}
      <section className="w-full">
        <div className="relative w-full h-screen supports-[height:100svh]:h-[100svh] min-h-[500px] bg-ashara-sky dark:bg-ashara-dark flex flex-col items-center justify-center text-center overflow-hidden">
          <img
            src={aboutHeroImg}
            alt="Minimalist white louvered architectural facade against a clear sky"
            width={1344}
            height={756}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover object-left-bottom select-none"
          />
          <div className="absolute inset-0 bg-ashara-sky/10 dark:bg-ashara-dark/65 transition-colors duration-300" aria-hidden="true" />
          <div className="relative z-10 space-y-2.5 text-ashara-charcoal dark:text-white px-4">
            <span className="block text-[11px] sm:text-xs uppercase tracking-[0.28em] font-semibold text-ashara-charcoal/85 dark:text-white/90">
              THE COMPANY
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight">
              About Us
            </h1>
          </div>
        </div>
      </section>

      {/* 2. INTRO */}
      <section className="max-w-6xl mx-auto px-5 sm:px-10 lg:px-16 py-12 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12 lg:gap-20 items-start">
          <div className="md:col-span-5">
            <h2 className="font-serif italic text-2xl sm:text-3xl lg:text-4xl text-ashara-teal dark:text-white font-light leading-tight">
              We create luxury interiors that stand the test of time.
            </h2>
          </div>
          <div className="md:col-span-7 space-y-5 text-[13px] leading-relaxed text-ashara-teal dark:text-white font-normal">
            <p>
              Ashara Interiors is a company based in Addis Ababa, Ethiopia since 2021, that specializes in customizing spaces to enhance both their functionality and aesthetic quality. Our approach involves utilizing cutting-edge technology and modern materials to elevate the innovative and creative aspects of a space and enhance the overall experience.
            </p>
            <p>
              At Ashara Workshop, we specialize in designing master plans, interior designs, and architectural designs for a wide range of buildings, including residential, commercial, mixed-use, governmental bureaus, and hotels.
            </p>
          </div>
        </div>
      </section>

      {/* 3. HERO IMAGE */}
      <section className="w-full px-8 sm:px-12 pt-8 pb-24">
        <div className="w-full h-[360px] sm:h-[480px] lg:h-[600px] overflow-hidden bg-gray-200">
          <img src={asset_1} alt="Interior View" className="w-full h-full object-cover" />
        </div>
      </section>

      {/* 4. CEO STATEMENT */}
      <section className="max-w-[1700px] mx-auto px-6 sm:px-10 lg:px-16 pb-12">
        <div className="bg-[#EBF2F2] dark:bg-white/5 grid grid-cols-1 md:grid-cols-2">
          <div className="flex flex-col items-center justify-center p-8 sm:p-12 lg:p-14 order-last md:order-first">
            <div className="w-full">
              <img src={ceoImage} alt="Michael Dessalegn - Founder, CEO and Architect" className="w-full h-auto object-contain select-none" />
              <div className="mt-5 text-left space-y-1">
                <p className="text-base sm:text-lg font-bold tracking-wider text-ashara-teal dark:text-white uppercase font-sans">Michael Dessalegn</p>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-light">Founder, CEO and Architect</p>
              </div>
            </div>
          </div>
          <div className="p-10 lg:p-16 flex flex-col justify-center">
            <div className="flex items-center gap-6 mb-4">
              <h2 className="font-serif text-2xl text-ashara-teal dark:text-white font-normal whitespace-nowrap">CEO Statement</h2>
              <div className="h-[1px] bg-gray-300 dark:bg-white/15 flex-1" aria-hidden="true" />
            </div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-ashara-teal/70 dark:text-ashara-gold font-medium mb-6">&lsquo;We Customise Your Identity&rsquo;</p>
            <div className="space-y-4 text-[15px] leading-relaxed text-ashara-teal dark:text-white font-normal">
              <p>Welcome to our world of design and construction magic! As the founder, CEO, and Architect of Ashara interior design and build firm, I am thrilled to share our passion for creating inspiring spaces that reflect your unique style and personality.</p>
              <p>Our team of talented professionals works tirelessly to bring your vision to life, combining creativity and expertise to deliver exceptional results.</p>
              <p className="italic text-ashara-teal/90 dark:text-white/90">Join us on this exciting journey of transformation and let&rsquo;s create something truly extraordinary together.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MISSION & VISION */}
      {[
        { title: 'Our Mission', img: ourServiceImg, alt: 'Our Mission — Architectural Craftsmanship', imgFirst: false, paras: [
          'Our mission is to design and create spaces that radiate positivity, evoke emotions of happiness and wellbeing, and reflect the individuality of our clients through customized solutions.',
          'We strive to inspire and uplift those who interact with our designs, transforming spaces into meaningful and transformative environments.'
        ]},
        { title: 'Our Vision', img: visionImg, alt: 'Our Vision — Monumental Spaces', imgFirst: true, paras: [
          'Our vision is to be a leading interior design firm known for our commitment to positivity, customization, and creativity. We aim to continue creating spaces that bring joy, fulfillment, and inspiration to our clients.',
          'Through our work, we aspire to make a positive impact on the lives of those who experience our designs, fostering connections and enhancing well-being through the power of thoughtful and intentional spaces.'
        ]}
      ].map((item, idx) => (
        <section key={idx} className="max-w-[1700px] mx-auto px-6 sm:px-10 lg:px-16 pb-12">
          <div className="bg-[#EBF2F2] dark:bg-white/5 grid grid-cols-1 md:grid-cols-2 rounded-sm overflow-hidden group">
            <div className={`p-10 lg:p-16 flex flex-col justify-center ${item.imgFirst ? 'order-first md:order-last' : ''}`}>
              <div className="flex items-center gap-6 mb-6">
                <h2 className="font-serif text-2xl text-ashara-teal dark:text-white font-normal whitespace-nowrap">{item.title}</h2>
                <div className="h-[1px] bg-gray-300 dark:bg-white/15 flex-1" aria-hidden="true" />
              </div>
              <div className="space-y-4 text-[15px] leading-relaxed text-ashara-teal dark:text-white font-normal">
                {item.paras.map((p, pIdx) => <p key={pIdx}>{p}</p>)}
              </div>
            </div>
            <div className="h-[300px] md:h-auto overflow-hidden">
              <img src={item.img} alt={item.alt} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" onError={(e) => handleImageError(e, asset_1)} />
            </div>
          </div>
        </section>
      ))}

      {/* 6. RECENT PROJECTS */}
      {recentProjects.length > 0 && (
        <section aria-labelledby="about-recent-projects" className="max-w-[1700px] mx-auto px-6 sm:px-10 lg:px-16 pt-8 pb-24 space-y-12 text-center">
          <SectionTitle id="about-recent-projects">Recent Projects</SectionTitle>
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
