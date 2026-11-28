import type { VisualizerInstance } from './types';
import { visual1ExplodedTransformer } from './visual1ExplodedTransformer';
import { visual2InductionFlux } from './visual2InductionFlux';
import { visual3ThermalFiltration } from './visual3ThermalFiltration';
import { visual4BdvSparkTester } from './visual4BdvSparkTester';
import { visual5BuchholzRelay } from './visual5BuchholzRelay';
import { visual6VectorGroupTtr } from './visual6VectorGroupTtr';
import { visual7InsulationResistancePi } from './visual7InsulationResistancePi';

export const ALL_VISUALIZERS: VisualizerInstance[] = [
  visual1ExplodedTransformer,
  visual2InductionFlux,
  visual3ThermalFiltration,
  visual4BdvSparkTester,
  visual5BuchholzRelay,
  visual6VectorGroupTtr,
  visual7InsulationResistancePi,
];

export const CATEGORIES = [
  { id: 'all', label: 'All Visuals' },
  { id: '3d-anatomy', label: '3D Internal Anatomy' },
  { id: 'physics-induction', label: 'Electromagnetic Physics' },
  { id: 'thermal-fluid', label: 'Thermal & Oil Filtration' },
  { id: 'testing-diagnostics', label: 'Testing & Diagnostics' },
  { id: 'protection', label: 'Protective Accessories' },
] as const;

export function getVisualizerById(id: string): VisualizerInstance | undefined {
  return ALL_VISUALIZERS.find((v) => v.id === id);
}

export function getVisualizersByCategory(category: string): VisualizerInstance[] {
  if (category === 'all') return ALL_VISUALIZERS;
  return ALL_VISUALIZERS.filter((v) => v.category === category);
}
