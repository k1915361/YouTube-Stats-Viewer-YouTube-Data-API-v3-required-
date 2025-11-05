
import React from 'react';

export const TableIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg 
        {...props}
        xmlns="http://www.w3.org/2000/svg" 
        fill="none" 
        viewBox="0 0 24 24" 
        strokeWidth={1.5} 
        stroke="currentColor"
    >
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125v-12.75c0-.621.504-1.125 1.125-1.125h17.25c.621 0 1.125.504 1.125 1.125v12.75c0 .621-.504 1.125-1.125 1.125M3.375 19.5v-1.125c0-.621.504-1.125 1.125-1.125h1.5c.621 0 1.125.504 1.125 1.125v1.125m-3.75 0h3.75m-3.75 0a1.125 1.125 0 01-1.125-1.125M20.625 19.5v-1.125c0-.621-.504-1.125-1.125-1.125h-1.5c-.621 0-1.125.504-1.125 1.125v1.125m3.75 0h-3.75m3.75 0a1.125 1.125 0 001.125-1.125M3.375 4.5h17.25M3.375 9h17.25m-17.25 0v4.5m17.25-4.5v4.5m0 0v4.5m-17.25-4.5v4.5" />
    </svg>
);
