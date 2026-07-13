import React from 'react';
import { render } from '@testing-library/react';
import StrippedBranch from './StrippedBranch';

describe('StrippedBranch', () => {
  it('renders without crashing', () => {
    const { container } = render(<StrippedBranch />);
    expect(container.firstChild).toHaveClass('stripped-branch-container');
  });

  it('renders with custom props', () => {
    const { container } = render(
      <StrippedBranch 
        width={600} 
        height={300} 
        branchCount={8}
        gradientColor="cyan"
        className="custom-class"
      />
    );
    expect(container.firstChild).toHaveClass('custom-class');
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('viewBox', '0 0 600 300');
  });

  it('renders correct number of branch paths', () => {
    const { container } = render(<StrippedBranch branchCount={4} />);
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(4);
  });
});