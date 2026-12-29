import React, { useState, useEffect, useMemo } from 'react';
import { Layers, Plus, Edit3, Trash2, Image as ImageIcon } from 'lucide-react';
import { toOrderNumber } from '../../utils/sortProjects';

function OrderInput({ label, value, projectTitle, isDuplicate, onCommit }) {
  const saved = toOrderNumber(value);
  const [draft, setDraft] = useState(saved !== null ? String(saved) : '');

  useEffect(() => {
    setDraft(saved !== null ? String(saved) : '');
  }, [saved]);

  const commit = () => {
    const trimmed = draft.trim();
    const next = trimmed === '' ? null : toOrderNumber(trimmed);
    if (trimmed !== '' && next === null) {
      setDraft(saved !== null ? String(saved) : '');
      return;
    }
    if (next !== saved) {
      onCommit(next);
    }
  };

  return (
    <label className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-semibold text-ashara-teal/80 dark:text-white/80">
      <span>{label}</span>
      <input
        type="number"
        min="1"
        step="1"
        value={draft}
        placeholder="—"
        aria-label={`${label} order for ${projectTitle}`}
        title={isDuplicate ? `Duplicate ${label} number` : `Set ${label} number (press Enter or click away to save)`}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            e.currentTarget.blur();
          } else if (e.key === 'Escape') {
            setDraft(saved !== null ? String(saved) : '');
            e.currentTarget.blur();
          }
        }}
        className={`w-12 px-1.5 py-0.5 text-center text-[11px] font-mono font-bold rounded-sm border bg-gray-50 dark:bg-white/5 text-ashara-teal dark:text-white focus:outline-none transition ${
          isDuplicate
            ? 'border-amber-500 ring-1 ring-amber-500/40'
            : 'border-gray-200 dark:border-white/15 focus:border-ashara-teal dark:focus:border-ashara-gold'
        }`}
      />
    </label>
  );
}

export default function AdminProjectsTab({
  filteredProjects,
  allProjects = [],
  searchQuery,
  hasActiveFilter = false,
  onOpenNew,
  onOpenEdit,
  onDelete,
  onQuickOrderUpdate,
}) {
  const sourceProjects = allProjects.length > 0 ? allProjects : filteredProjects;

  const { duplicateDisplayOrders, duplicateHeroOrders } = useMemo(() => {
    const displayCounts = new Map();
    const heroCounts = new Map();
    sourceProjects.forEach((p) => {
      const d = toOrderNumber(p.displayOrder);
      if (d !== null) displayCounts.set(d, (displayCounts.get(d) || 0) + 1);
      if (p.isHero) {
        const h = toOrderNumber(p.heroOrder);
        if (h !== null) heroCounts.set(h, (heroCounts.get(h) || 0) + 1);
      }
    });
    const dupDisplay = new Set();
    const dupHero = new Set();
    displayCounts.forEach((count, num) => { if (count > 1) dupDisplay.add(num); });
    heroCounts.forEach((count, num) => { if (count > 1) dupHero.add(num); });
    return { duplicateDisplayOrders: dupDisplay, duplicateHeroOrders: dupHero };
  }, [sourceProjects]);

  return (
    <div className="space-y-6">
      {filteredProjects.length === 0 ? (
        <div className="p-16 text-center bg-white dark:bg-[#0C1726] border border-gray-200 dark:border-white/10 rounded-sm space-y-4">
          <div className="w-14 h-14 rounded-full bg-ashara-teal/10 dark:bg-ashara-gold/15 text-ashara-teal dark:text-white flex items-center justify-center mx-auto">
            <Layers className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-xl text-ashara-teal dark:text-white">
              {searchQuery || hasActiveFilter ? 'No matching architectural projects found' : 'No projects in CMS yet'}
            </h3>
            <p className="text-xs text-ashara-teal dark:text-white max-w-md mx-auto">
              {searchQuery
                ? `Try adjusting your search term "${searchQuery}" or clear the filters.`
                : hasActiveFilter
                  ? 'No projects match the selected placement or category filter.'
                  : 'Click the button below to add your first curated project showcase.'}
            </p>
          </div>
          {!searchQuery && !hasActiveFilter && (
            <button onClick={onOpenNew}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-ashara-teal dark:bg-ashara-gold text-white dark:text-ashara-dark text-xs uppercase tracking-wider font-semibold rounded-sm">
              <Plus className="w-4 h-4" /><span>Create First Project</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((proj) => {
            const displayOrder = toOrderNumber(proj.displayOrder);
            const heroOrder = toOrderNumber(proj.heroOrder);
            const isDisplayDup = displayOrder !== null && duplicateDisplayOrders.has(displayOrder);
            const isHeroDup = Boolean(proj.isHero) && heroOrder !== null && duplicateHeroOrders.has(heroOrder);

            return (
              <div key={proj.id} className="bg-white dark:bg-[#0C1726] border border-gray-200 dark:border-white/10 rounded-sm overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col group">
                <div className="aspect-[16/10] bg-gray-100 dark:bg-gray-800 relative overflow-hidden">
                  <img src={proj.image} alt={proj.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'; }} />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
                    <span className="bg-black/75 backdrop-blur-sm text-white text-[9px] uppercase tracking-wider px-2.5 py-1 font-semibold rounded-sm border border-white/15">
                      {proj.category || proj.tag || 'GOVERNMENTAL'}
                    </span>
                    {displayOrder !== null && (
                      <span className={`text-[9px] font-mono font-bold px-2 py-1 rounded-sm backdrop-blur-sm ${isDisplayDup ? 'bg-amber-500 text-ashara-dark' : 'bg-ashara-teal/95 text-white border border-white/15'}`}>
                        #{displayOrder}
                      </span>
                    )}
                    {proj.isHero && (
                      <span className={`text-[9px] uppercase tracking-wider px-2 py-1 font-bold rounded-sm backdrop-blur-sm ${isHeroDup ? 'bg-amber-500 text-ashara-dark ring-1 ring-white/50' : 'bg-ashara-gold/90 text-ashara-dark'}`}>
                        {heroOrder !== null ? `Hero #${heroOrder}` : 'Hero'}
                      </span>
                    )}
                    {proj.isOurWorks && (
                      <span className="bg-emerald-600/90 text-white text-[9px] uppercase tracking-wider px-2 py-1 font-bold rounded-sm backdrop-blur-sm">
                        Our Works
                      </span>
                    )}
                  </div>
                  <button onClick={() => onOpenEdit(proj)}
                    className="absolute bottom-3 right-3 p-2 bg-white/90 dark:bg-ashara-charcoal/90 text-ashara-teal dark:text-white rounded-sm shadow-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-ashara-teal hover:text-white dark:hover:bg-ashara-gold dark:hover:text-ashara-dark"
                    title="Edit Project">
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-[10px] uppercase tracking-[0.25em] font-semibold text-ashara-teal dark:text-white">
                      {proj.subtitle || 'BESPOKE ARCHITECTURE'}
                    </p>
                    <h3 className="font-serif text-xl font-bold text-ashara-teal dark:text-white line-clamp-1">{proj.title}</h3>
                    <p className="text-xs text-ashara-teal dark:text-white font-light line-clamp-3 leading-relaxed">{proj.description}</p>
                  </div>

                  <div className="space-y-3">
                    {onQuickOrderUpdate && (
                      <div className="flex flex-wrap items-center gap-3 px-2.5 py-2 bg-gray-50/80 dark:bg-white/[0.03] border border-gray-100 dark:border-white/10 rounded-sm">
                        <OrderInput
                          label="Project #"
                          value={proj.displayOrder}
                          projectTitle={proj.title}
                          isDuplicate={isDisplayDup}
                          onCommit={(val) => onQuickOrderUpdate(proj.id, 'displayOrder', val)}
                        />
                        {proj.isHero && (
                          <OrderInput
                            label="Hero #"
                            value={proj.heroOrder}
                            projectTitle={proj.title}
                            isDuplicate={isHeroDup}
                            onCommit={(val) => onQuickOrderUpdate(proj.id, 'heroOrder', val)}
                          />
                        )}
                      </div>
                    )}

                    <div className="pt-3 border-t border-gray-100 dark:border-white/5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-ashara-teal/70 dark:text-white/70">ID: {String(proj.id).slice(-8)}</span>
                        <span className="text-[10px] text-gray-300 dark:text-white/20">•</span>
                        <span className="text-[10px] text-ashara-teal/80 dark:text-white/80 flex items-center gap-1 font-medium">
                          <ImageIcon className="w-3 h-3 text-ashara-teal/60 dark:text-ashara-gold" />
                          {(proj.gallery?.length || 0) + (proj.image ? 1 : 0)} photos
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => onOpenEdit(proj)}
                          className="p-1.5 text-ashara-teal hover:text-ashara-teal dark:text-white dark:hover:text-white transition rounded-sm hover:bg-gray-100 dark:hover:bg-white/5"
                          title="Edit Project"><Edit3 className="w-4 h-4" /></button>
                        <button onClick={() => onDelete({ type: 'project', id: proj.id, title: proj.title })}
                          className="p-1.5 text-rose-500 hover:text-rose-700 transition rounded-sm hover:bg-rose-50 dark:hover:bg-rose-500/10"
                          title="Delete Project"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
