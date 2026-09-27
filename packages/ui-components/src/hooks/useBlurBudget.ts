import { useEffect, useRef } from 'react';
import { tokens } from '@studentos/design-tokens';

let activeBlurLayers = 0;

export function useBlurBudget(componentName: string): void {
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;

    activeBlurLayers += 1;

    if (activeBlurLayers > tokens.blurBudget.maxConcurrentLayers) {
      console.warn(
        `[BlurBudget] ${componentName} mounted: ${activeBlurLayers} concurrent blurred layers ` +
        `(max: ${tokens.blurBudget.maxConcurrentLayers}). Consider reducing blur usage.`
      );
    }

    return () => {
      activeBlurLayers -= 1;
    };
  }, [componentName]);
}

export function getActiveBlurLayers(): number {
  return activeBlurLayers;
}

export function resetBlurBudget(): void {
  activeBlurLayers = 0;
}