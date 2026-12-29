import React, { useState, useEffect } from 'react';
import SectionTitle from '../components/SectionTitle';
import ProjectCard from '../components/ProjectCard';
import SkeletonCard from '../components/SkeletonCard';
import { getInitialProjects, subscribeToProjects } from '../services/firebaseService';
import sortProjects from '../utils/sortProjects';

const LOAD_STATE = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error'
};

export default function ProjectsPage({ onSelectProject }) {
  const [projects, setProjects] = useState(() => sortProjects(getInitialProjects()));
  const [loadState, setLoadState] = useState(LOAD_STATE.LOADING);

  useEffect(() => {
    // Start in loading state
    setLoadState(LOAD_STATE.LOADING);
    
    const unsub = subscribeToProjects((data) => {
      if (Array.isArray(data)) {
        setProjects(sortProjects(data));
        setLoadState(LOAD_STATE.SUCCESS);
      } else {
        setLoadState(LOAD_STATE.ERROR);
      }
    });
    
    // If we already have initial projects, mark as success
    if (projects.length > 0) {
      setLoadState(LOAD_STATE.SUCCESS);
    }
    
    return () => typeof unsub === 'function' && unsub();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="bg-[#FAF8F5] dark:bg-ashara-dark min-h-screen animate-fade-in transition-colors duration-300">
      {/* Visually hidden live region for screen readers */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {loadState === LOAD_STATE.LOADING && 'Loading projects...'}
        {loadState === LOAD_STATE.SUCCESS && `Loaded ${projects.length} projects`}
      </div>
      
      <section className="bg-[#DF6D27] text-white min-h-[100svh] px-6 lg:px-12 flex flex-col items-center justify-center text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-6 relative z-10 w-full">
          <blockquote className="font-serif italic text-3xl sm:text-4xl lg:text-[56px] font-light leading-snug">
            "Design with passion, authenticity, and positivity to create spaces that inspire and uplift the soul."
          </blockquote>
          <div className="space-y-2 pt-6">
            <p className="text-[12px] sm:text-sm uppercase tracking-[0.28em] font-bold text-white">Michael Dessalegn</p>
            <p className="text-[11px] sm:text-xs uppercase tracking-[0.32em] font-bold text-white/90">Founder, CEO and Architect</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="projects-page-heading" className="max-w-[1700px] mx-auto px-6 sm:px-10 lg:px-16 pt-16 pb-24">
        <SectionTitle as="h1" id="projects-page-heading">Projects</SectionTitle>
        <div className="max-w-[1400px] mx-auto grid grid-cols-1 sm:grid-cols-2 gap-x-6 sm:gap-x-10 gap-y-12 sm:gap-y-16">
          {loadState === LOAD_STATE.LOADING && projects.length === 0 ? (
            // Show 6 skeleton cards while loading
            Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={`skeleton-${i}`} variant="detail" />
            ))
          ) : (
            projects.map((item) => (
              <ProjectCard key={item.id} work={item} onSelect={onSelectProject} variant="detail" />
            ))
          )}
        </div>
      </section>
    </div>
  );
}
