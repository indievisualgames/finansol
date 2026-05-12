import type Phaser from 'phaser';

let phaserModule: typeof Phaser | null = null;

export async function getPhaserModule(): Promise<typeof Phaser> {
  if (!phaserModule) {
    phaserModule = (await import('phaser')).default;
  }
  return phaserModule;
}

/**
 * Creates a Phaser game config for a specific scene key.
 * Dynamically imports scene classes to avoid SSR issues.
 */
export async function createPhaserGame(
  containerId: string,
  sceneKey: string
): Promise<Phaser.Game> {
  const Phaser = await getPhaserModule();

  let SceneClass: any;
  switch (sceneKey) {
    case 'MarketplaceScene':
      SceneClass = (await import('./scenes/MarketplaceScene')).default;
      break;
    case 'PhishingScene':
      SceneClass = (await import('./scenes/PhishingScene')).default;
      break;
    case 'QuizScene':
      SceneClass = (await import('./scenes/QuizScene')).default;
      break;
    case 'BarterScene':
      SceneClass = (await import('./scenes/BarterScene')).default;
      break;
    case 'CareerScene':
      SceneClass = (await import('./scenes/CareerScene')).default;
      break;
    case 'SpendingScene':
      SceneClass = (await import('./scenes/SpendingScene')).default;
      break;
    case 'DigitizerScene':
      SceneClass = (await import('./scenes/DigitizerScene')).default;
      break;
    case 'BlockchainScene':
      SceneClass = (await import('./scenes/BlockchainScene')).default;
      break;
    default:
      throw new Error(`Unknown scene: ${sceneKey}`);
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: containerId,
    backgroundColor: '#0a0e1a',
    scene: [SceneClass],
    physics: {
      default: 'arcade',
      arcade: { gravity: { x: 0, y: 0 }, debug: false },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 800,
      height: 600,
    },
    render: {
      antialias: true,
      pixelArt: false,
      roundPixels: false,
    },
  };

  return new Phaser.Game(config);
}
