import React, { forwardRef } from 'react';
import type { View } from 'react-native';
import { GlassSurface, type GlassSurfaceProps } from '../GlassSurface';
import { tokens } from '@studentos/design-tokens';

export interface GlassCardProps extends Omit<GlassSurfaceProps, 'tier'> {
  /** Card tier - primary or elevated */
  tier?: 'primary' | 'elevated';
  /** Padding size */
  padding?: keyof typeof tokens.space;
  /** Content alignment */
  align?: 'center' | 'flex-start' | 'flex-end';
  /** Children */
  children: React.ReactNode;
}

export const GlassCard = forwardRef<View, GlassCardProps>(
  (
    {
      tier = 'primary',
      padding = 4,
      align = 'flex-start',
      children,
      style,
      ...props
    },
    ref
  ) => {
    return (
      <GlassSurface
        ref={ref}
        tier={tier}
        style={[
          {
            padding: tokens.space[padding],
            alignItems: align,
          },
          style,
        ]}
        {...props}
      >
        {children}
      </GlassSurface>
    );
  }
);

GlassCard.displayName = 'GlassCard';