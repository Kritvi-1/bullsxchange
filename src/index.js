console.log('INDEX.JS IS RUNNING');

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

console.log('ABOUT TO RENDER APP');

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

console.log('APP RENDERED');