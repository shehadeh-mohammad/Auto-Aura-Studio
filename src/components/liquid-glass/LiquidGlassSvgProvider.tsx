import React from 'react';
import {
  KubeFilter,
  kubePropsFromLiquidGlass,
  LIQUID_GLASS_FILTER_ID,
  LIQUID_GLASS_FILTER_LITE_ID,
} from './kube';

export interface LiquidGlassSvgProviderProps {
  children: React.ReactNode;
}

/**
 * Mounts the shared physical SVG refraction & specular highlight filters
 * (#lg-liquid-glass-filter and #lg-liquid-glass-filter-lite) from
 * ObaidQatan/liquid-glass-component-library so Liquid Glass surfaces bend
 * underlying volumetric sapphire/amber gradients in Chromium.
 */
export const LiquidGlassSvgProvider: React.FC<LiquidGlassSvgProviderProps> = ({
  children,
}) => {
  const kubeProps = kubePropsFromLiquidGlass({
    profile: 'convex-circle',
    bezel: 14,
    refraction: 92,
    thickness: 120,
    lightAngle: -145,
    specularOpacity: 24,
    blur: 14,
  });

  return (
    <div
      data-glass-mode="liquid-glass"
      style={{ position: 'relative', width: '100%', height: '100%' }}
    >
      <KubeFilter
        id={LIQUID_GLASS_FILTER_ID}
        liteId={LIQUID_GLASS_FILTER_LITE_ID}
        width={420}
        height={240}
        normalized
        {...kubeProps}
      />
      {children}
    </div>
  );
};
