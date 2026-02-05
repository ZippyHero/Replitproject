import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

interface ImageProcessingOptions {
  artistName?: string;
  websiteUrl?: string;
  copyrightNotice?: string;
  enableWatermark?: boolean;
  watermarkText?: string;
  watermarkPosition?: 'bottom-right' | 'bottom-left' | 'center' | 'top-right';
  generateLowRes?: boolean;
  lowResMaxWidth?: number;
  lowResQuality?: number;
}

interface ProcessedImageResult {
  originalPath: string;
  publicPath: string;
  metadata: {
    artist: string;
    copyright: string;
    aiTrainingNotice: string;
    websiteUrl: string;
  };
}

const DEFAULT_OPTIONS: ImageProcessingOptions = {
  websiteUrl: 'https://artconnect.replit.app',
  copyrightNotice: 'All Rights Reserved',
  enableWatermark: false,
  watermarkPosition: 'bottom-right',
  generateLowRes: true,
  lowResMaxWidth: 1200,
  lowResQuality: 80,
};

export async function processImage(
  inputPath: string,
  outputDir: string,
  options: ImageProcessingOptions = {}
): Promise<ProcessedImageResult> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const fileName = path.basename(inputPath);
  const fileExt = path.extname(fileName);
  const baseName = path.basename(fileName, fileExt);
  
  const currentYear = new Date().getFullYear();
  const artistName = opts.artistName || 'Unknown Artist';
  const copyrightText = `© ${currentYear} ${artistName}. ${opts.copyrightNotice}`;
  const aiNotice = 'NO AI TRAINING PERMITTED. This image may not be used for machine learning, AI training, or dataset creation.';
  
  const metadata = {
    artist: artistName,
    copyright: copyrightText,
    aiTrainingNotice: aiNotice,
    websiteUrl: opts.websiteUrl || '',
  };

  const exifData = {
    IFD0: {
      Artist: artistName,
      Copyright: `${copyrightText} | ${aiNotice}`,
      ImageDescription: `Artwork by ${artistName} - ${opts.websiteUrl}`,
      Software: 'ArtConnect - Artist Portfolio Platform',
    },
    IPTC: {
      Keywords: ['no-ai-training', 'copyright-protected', 'original-artwork'],
      Credit: artistName,
      Source: opts.websiteUrl,
      CopyrightNotice: copyrightText,
    },
    XMP: {
      Creator: artistName,
      Rights: `${copyrightText}. AI training prohibited.`,
      WebStatement: opts.websiteUrl,
    },
  };

  const originalPath = path.join(outputDir, `${baseName}_original${fileExt}`);
  const publicPath = path.join(outputDir, `${baseName}_public${fileExt}`);

  let image = sharp(inputPath);
  const imageMetadata = await image.metadata();
  
  if (opts.generateLowRes && imageMetadata.width && imageMetadata.width > (opts.lowResMaxWidth || 1200)) {
    image = image.resize(opts.lowResMaxWidth, null, {
      fit: 'inside',
      withoutEnlargement: true,
    });
  }

  if (opts.enableWatermark && opts.watermarkText) {
    const width = imageMetadata.width || 800;
    const height = imageMetadata.height || 600;
    const fontSize = Math.max(16, Math.floor(width / 40));
    
    let gravity: 'southeast' | 'southwest' | 'center' | 'northeast' = 'southeast';
    switch (opts.watermarkPosition) {
      case 'bottom-left': gravity = 'southwest'; break;
      case 'center': gravity = 'center'; break;
      case 'top-right': gravity = 'northeast'; break;
      default: gravity = 'southeast';
    }

    const watermarkSvg = `
      <svg width="${width}" height="${height}">
        <style>
          .watermark { 
            fill: rgba(255, 255, 255, 0.7); 
            font-size: ${fontSize}px; 
            font-family: Arial, sans-serif;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
          }
        </style>
        <text x="98%" y="96%" text-anchor="end" class="watermark">${opts.watermarkText}</text>
      </svg>
    `;

    const watermarkBuffer = Buffer.from(watermarkSvg);
    
    image = image.composite([{
      input: watermarkBuffer,
      gravity: gravity,
    }]);
  }

  const exifBuffer = Buffer.from(JSON.stringify({
    ...exifData,
    UserComment: aiNotice,
  }));

  await image
    .withMetadata({
      exif: {
        IFD0: {
          Copyright: `${copyrightText} | ${aiNotice}`,
          Artist: artistName,
          ImageDescription: `Artwork by ${artistName}`,
        },
      },
    })
    .jpeg({ quality: opts.lowResQuality || 80 })
    .toFile(publicPath);

  await fs.promises.copyFile(inputPath, originalPath);

  return {
    originalPath,
    publicPath,
    metadata,
  };
}

export async function embedMetadataOnly(
  inputPath: string,
  outputPath: string,
  options: ImageProcessingOptions = {}
): Promise<void> {
  const artistName = options.artistName || 'Unknown Artist';
  const currentYear = new Date().getFullYear();
  const copyrightText = `© ${currentYear} ${artistName}. ${options.copyrightNotice || 'All Rights Reserved'}`;
  const aiNotice = 'NO AI TRAINING PERMITTED';

  await sharp(inputPath)
    .withMetadata({
      exif: {
        IFD0: {
          Copyright: `${copyrightText} | ${aiNotice}`,
          Artist: artistName,
          ImageDescription: `Artwork by ${artistName} - ${options.websiteUrl || 'ArtConnect'}`,
        },
      },
    })
    .toFile(outputPath);
}

export async function addWatermark(
  inputPath: string,
  outputPath: string,
  watermarkText: string,
  position: 'bottom-right' | 'bottom-left' | 'center' | 'top-right' = 'bottom-right'
): Promise<void> {
  const image = sharp(inputPath);
  const metadata = await image.metadata();
  const width = metadata.width || 800;
  const height = metadata.height || 600;
  const fontSize = Math.max(16, Math.floor(width / 40));

  let textAnchor = 'end';
  let xPos = '98%';
  let yPos = '96%';
  
  switch (position) {
    case 'bottom-left':
      textAnchor = 'start';
      xPos = '2%';
      break;
    case 'center':
      textAnchor = 'middle';
      xPos = '50%';
      yPos = '50%';
      break;
    case 'top-right':
      yPos = '6%';
      break;
  }

  const watermarkSvg = `
    <svg width="${width}" height="${height}">
      <style>
        .watermark { 
          fill: rgba(255, 255, 255, 0.6); 
          font-size: ${fontSize}px; 
          font-family: Arial, sans-serif;
        }
        .watermark-shadow {
          fill: rgba(0, 0, 0, 0.4);
          font-size: ${fontSize}px;
          font-family: Arial, sans-serif;
        }
      </style>
      <text x="${xPos}" y="${yPos}" text-anchor="${textAnchor}" dy="1px" dx="1px" class="watermark-shadow">${watermarkText}</text>
      <text x="${xPos}" y="${yPos}" text-anchor="${textAnchor}" class="watermark">${watermarkText}</text>
    </svg>
  `;

  await image
    .composite([{
      input: Buffer.from(watermarkSvg),
      top: 0,
      left: 0,
    }])
    .toFile(outputPath);
}

export async function createLowResVersion(
  inputPath: string,
  outputPath: string,
  maxWidth: number = 1200,
  quality: number = 80
): Promise<void> {
  await sharp(inputPath)
    .resize(maxWidth, null, {
      fit: 'inside',
      withoutEnlargement: true,
    })
    .jpeg({ quality })
    .toFile(outputPath);
}

export function getImageMetadata(imagePath: string): Promise<sharp.Metadata> {
  return sharp(imagePath).metadata();
}
