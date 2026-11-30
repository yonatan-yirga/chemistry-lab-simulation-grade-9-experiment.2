// app/context/AvatarGuidanceContext.js
import React, { createContext, useContext, useState, useCallback } from 'react';

/**
 * guidance shape:
 * {
 *   targetItemType: string | null  – e.g. "battery", "distH2O"
 *   section: 'equipment' | 'solutions' | 'workspace'
 *            equipment  → avatar sits in the equipment row of the left panel (rendered inside central panel)
 *            solutions  → avatar sits in the solutions row of the left panel
 *            workspace  → avatar sits inside the workbench (drag/connect steps)
 *   phase:   'panel' | 'workspace' | 'connect' | 'none'
 * }
 */

const AvatarGuidanceContext = createContext(null);

export const AvatarGuidanceProvider = ({ children }) => {
  const [guidance, setGuidance] = useState({
    targetItemType: null,
    section: 'equipment',
    phase: 'none',
  });

  const updateGuidance = useCallback((next) => {
    setGuidance(prev => {
      if (
        prev.targetItemType === next.targetItemType &&
        prev.section       === next.section &&
        prev.phase         === next.phase
      ) return prev;
      return { ...prev, ...next };
    });
  }, []);

  const hideGuidance = useCallback(() => {
    setGuidance({ targetItemType: null, section: 'equipment', phase: 'none' });
  }, []);

  return (
    <AvatarGuidanceContext.Provider value={{ guidance, updateGuidance, hideGuidance }}>
      {children}
    </AvatarGuidanceContext.Provider>
  );
};

export const useAvatarGuidance = () => {
  const ctx = useContext(AvatarGuidanceContext);
  if (!ctx) throw new Error('useAvatarGuidance must be used inside AvatarGuidanceProvider');
  return ctx;
};
