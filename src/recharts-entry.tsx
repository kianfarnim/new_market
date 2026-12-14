import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { AluminiumFxCorrelationChart } from './components/AluminiumFxCorrelationChart.tsx';
import { MetalChartsAluminiumChart } from './components/MetalChartsAluminiumChart.tsx';

declare global {
  interface Window {
    ALX_RECHARTS?: {
      mount: (containerId?: string, fxContainerId?: string) => void;
    };
  }
}

let mountedRoot: Root | null = null;
let mountedEl: HTMLElement | null = null;
let mountedFxRoot: Root | null = null;
let mountedFxEl: HTMLElement | null = null;

function mountChart(containerId = 'mcRechartsRoot', fxContainerId = 'mcFxRechartsRoot') {
  const el = document.getElementById(containerId);
  if (el && !(mountedRoot && mountedEl === el)) {
    mountedEl = el;
    mountedRoot = createRoot(el);
    mountedRoot.render(
      <React.StrictMode>
        <MetalChartsAluminiumChart />
      </React.StrictMode>,
    );
  }

  const fxEl = document.getElementById(fxContainerId);
  if (fxEl && !(mountedFxRoot && mountedFxEl === fxEl)) {
    mountedFxEl = fxEl;
    mountedFxRoot = createRoot(fxEl);
    mountedFxRoot.render(
      <React.StrictMode>
        <AluminiumFxCorrelationChart />
      </React.StrictMode>,
    );
  }
}

window.ALX_RECHARTS = { mount: mountChart };

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => mountChart());
} else {
  mountChart();
}
