#!/bin/bash

# Script to generate PNG versions of the favicon from SVG
# Requires: ImageMagick (brew install imagemagick on macOS)

echo "Generating PNG favicons from sitelogo-2.svg..."

# Generate logo192.png
convert -background none -resize 192x192 public/sitelogo-2.svg public/logo192.png
echo "✓ Generated logo192.png"

# Generate logo512.png
convert -background none -resize 512x512 public/sitelogo-2.svg public/logo512.png
echo "✓ Generated logo512.png"

# Generate multiple sizes for favicon.ico
convert -background none public/sitelogo-2.svg -resize 16x16 public/favicon-16.png
convert -background none public/sitelogo-2.svg -resize 32x32 public/favicon-32.png
convert -background none public/sitelogo-2.svg -resize 48x48 public/favicon-48.png

# Combine into favicon.ico
convert public/favicon-16.png public/favicon-32.png public/favicon-48.png public/favicon.ico
echo "✓ Generated favicon.ico"

# Clean up temporary files
rm public/favicon-16.png public/favicon-32.png public/favicon-48.png

echo "Done! All favicon files have been generated."