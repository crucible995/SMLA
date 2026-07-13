// Run this in the browser console when the map is loaded to inspect the DOM structure of the controls
console.log('Mapbox Controls Inspector');

// Find all Mapbox control elements
const mapboxControls = document.querySelectorAll('.mapboxgl-ctrl-group');
console.log('Found mapbox controls:', mapboxControls.length);

// Inspect each control group in detail
mapboxControls.forEach((control, index) => {
  console.log(`Control Group ${index}:`, control);
  
  // Look for the zoom in/out buttons
  const zoomIn = control.querySelector('.mapboxgl-ctrl-zoom-in');
  const zoomOut = control.querySelector('.mapboxgl-ctrl-zoom-out');
  
  console.log('Zoom In button:', zoomIn);
  console.log('Zoom Out button:', zoomOut);
  
  // Check the DOM structure inside the zoom buttons
  if (zoomIn) {
    console.log('Zoom In button children:', zoomIn.innerHTML);
    console.log('Zoom In button computed style:', window.getComputedStyle(zoomIn));
    
    // Try to find SVG elements
    const svg = zoomIn.querySelector('svg');
    if (svg) {
      console.log('SVG in Zoom In:', svg);
      console.log('SVG paths in Zoom In:', svg.querySelectorAll('path'));
    } else {
      console.log('No SVG found in Zoom In button');
    }
  }
  
  if (zoomOut) {
    console.log('Zoom Out button children:', zoomOut.innerHTML);
    console.log('Zoom Out button computed style:', window.getComputedStyle(zoomOut));
    
    // Try to find SVG elements
    const svg = zoomOut.querySelector('svg');
    if (svg) {
      console.log('SVG in Zoom Out:', svg);
      console.log('SVG paths in Zoom Out:', svg.querySelectorAll('path'));
    } else {
      console.log('No SVG found in Zoom Out button');
    }
  }
  
  // Try to force the style directly via JS
  console.log('Attempting to force style via JavaScript...');
  
  // Try different styling approaches to see what works
  if (zoomIn) {
    // Method 1: Try to select any svg elements
    const svgElements = zoomIn.querySelectorAll('svg');
    console.log('Found SVG elements in zoom in:', svgElements.length);
    svgElements.forEach(svg => {
      console.log('Setting SVG fill and stroke');
      svg.style.fill = '#ADD8E6';
      svg.style.stroke = '#ADD8E6';
      
      // Also try to style paths
      const paths = svg.querySelectorAll('path');
      paths.forEach(path => {
        path.style.fill = '#ADD8E6';
        path.style.stroke = '#ADD8E6';
      });
    });
    
    // Method 2: Try to style any potential icon fonts or background images
    zoomIn.style.color = '#ADD8E6';
    zoomIn.style.filter = 'hue-rotate(180deg) brightness(1.5)';
    
    // Method 3: Style the button icon
    const icon = zoomIn.querySelector('.mapboxgl-ctrl-icon');
    if (icon) {
      console.log('Found icon element:', icon);
      icon.style.filter = 'hue-rotate(180deg) brightness(1.5)';
      icon.style.color = '#ADD8E6';
    }
  }
  
  if (zoomOut) {
    // Apply similar styling to zoom out
    const svgElements = zoomOut.querySelectorAll('svg');
    svgElements.forEach(svg => {
      svg.style.fill = '#ADD8E6';
      svg.style.stroke = '#ADD8E6';
      
      const paths = svg.querySelectorAll('path');
      paths.forEach(path => {
        path.style.fill = '#ADD8E6';
        path.style.stroke = '#ADD8E6';
      });
    });
    
    zoomOut.style.color = '#ADD8E6';
    zoomOut.style.filter = 'hue-rotate(180deg) brightness(1.5)';
    
    const icon = zoomOut.querySelector('.mapboxgl-ctrl-icon');
    if (icon) {
      icon.style.filter = 'hue-rotate(180deg) brightness(1.5)';
      icon.style.color = '#ADD8E6';
    }
  }
});

console.log('Mapbox Controls Inspection Complete');
