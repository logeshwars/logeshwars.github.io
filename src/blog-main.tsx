import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BlogPost } from './Blog';
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import './styles.css';
import './blog.css';

const root = document.getElementById('root')!;
createRoot(root).render(
  <StrictMode>
    <BlogPost slug={root.dataset.slug ?? ''} />
  </StrictMode>,
);
