import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <Settings />
  </StrictMode>,
)

function Settings() {
  return(
    <>
      <h1>Hello World!</h1>
    </>
  );
}

