export interface VisualizerInstance {
  id: string;
  title: string;
  category: '3d-anatomy' | 'physics-induction' | 'thermal-fluid' | 'testing-diagnostics' | 'protection';
  subtitle: string;
  description: string;
  standards?: string[];
  ampleService: string;
  mount: (container: HTMLElement) => () => void; // returns cleanup/destroy function
}

export interface AnnotationHotspot {
  id: string;
  title: string;
  position: [number, number, number];
  summary: string;
  details: string;
  ampleBenefit: string;
}
