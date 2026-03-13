export type LayoutMode = 'desktop' | 'tablet' | 'mobile';

export interface LayoutInfo {
  mode: LayoutMode;
  scaleFactor: number;
  defenseLineY: number;
  batteryPositions: { x: number; y: number }[];
  cityPositions: { x: number; y: number }[];
}

export class ResponsiveManager {
  private width: number = 0;
  private height: number = 0;

  // Breakpoints
  static readonly MOBILE_MAX_WIDTH = 480;
  static readonly TABLET_MAX_WIDTH = 768;

  update(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }

  getLayoutMode(): LayoutMode {
    if (this.width <= ResponsiveManager.MOBILE_MAX_WIDTH) return 'mobile';
    if (this.width <= ResponsiveManager.TABLET_MAX_WIDTH) return 'tablet';
    return 'desktop';
  }

  getScaleFactor(): number {
    const mode = this.getLayoutMode();
    switch (mode) {
      case 'mobile':
        return 0.6;
      case 'tablet':
        return 0.8;
      default:
        return 1.0;
    }
  }

  getDefenseLineY(): number {
    return this.height * 0.85;
  }

  getLayout(): LayoutInfo {
    const mode = this.getLayoutMode();
    const scaleFactor = this.getScaleFactor();
    const defenseLineY = this.getDefenseLineY();

    const batteryPositions = [
      { x: this.width * 0.125, y: defenseLineY },
      { x: this.width * 0.5, y: defenseLineY },
      { x: this.width * 0.875, y: defenseLineY },
    ];

    const leftStart = this.width * 0.125;
    const center = this.width * 0.5;
    const rightEnd = this.width * 0.875;

    const leftSpacing = (center - leftStart) / 4;
    const rightSpacing = (rightEnd - center) / 4;

    const cityPositions = [
      { x: leftStart + leftSpacing, y: defenseLineY },
      { x: leftStart + leftSpacing * 2, y: defenseLineY },
      { x: leftStart + leftSpacing * 3, y: defenseLineY },
      { x: center + rightSpacing, y: defenseLineY },
      { x: center + rightSpacing * 2, y: defenseLineY },
      { x: center + rightSpacing * 3, y: defenseLineY },
    ];

    return {
      mode,
      scaleFactor,
      defenseLineY,
      batteryPositions,
      cityPositions,
    };
  }

  getWidth(): number {
    return this.width;
  }

  getHeight(): number {
    return this.height;
  }
}
