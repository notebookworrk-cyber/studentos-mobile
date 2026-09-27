import type { ReactNode} from 'react';
import React, { createContext, useContext, useState } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { tokens } from '@studentos/design-tokens';

export type WallpaperType = 'gradient' | 'image' | 'solid';

export interface WallpaperContextValue {
  type: WallpaperType;
  source: ImageSourcePropType | null;
  gradientColors: string[];
  dominantColor: string | null;
  setWallpaper: (type: WallpaperType, source?: ImageSourcePropType, colors?: string[]) => void;
  setDominantColor: (color: string | null) => void;
}

const WallpaperContext = createContext<WallpaperContextValue | null>(null);

interface WallpaperProviderProps {
  children: ReactNode;
  defaultType?: WallpaperType;
  defaultGradientColors?: string[];
}

export const WallpaperProvider = ({
  children,
  defaultType = 'gradient',
  defaultGradientColors = tokens.background.stops,
}: WallpaperProviderProps) => {
  const [type, setTypeState] = useState<WallpaperType>(defaultType);
  const [source, setSource] = useState<ImageSourcePropType | null>(null);
  const [gradientColors, setGradientColors] = useState<string[]>(defaultGradientColors);
  const [dominantColor, setDominantColor] = useState<string | null>(null);

  const setWallpaper = (newType: WallpaperType, newSource?: ImageSourcePropType, newColors?: string[]) => {
    setTypeState(newType);
    if (newSource) setSource(newSource);
    if (newColors) setGradientColors(newColors);
  };

  const value: WallpaperContextValue = {
    type,
    source,
    gradientColors,
    dominantColor,
    setWallpaper,
    setDominantColor,
  };

  return (
    <WallpaperContext.Provider value={value}>
      {children}
    </WallpaperContext.Provider>
  );
};

export const useWallpaper = (): WallpaperContextValue => {
  const context = useContext(WallpaperContext);
  if (!context) {
    throw new Error('useWallpaper must be used within a WallpaperProvider');
  }
  return context;
};