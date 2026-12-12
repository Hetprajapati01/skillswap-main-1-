/** @type {import('tailwindcss').Config} */
export default { content: ['./index.html','./src/**/*.{js,jsx}'], theme: { extend: { colors: { ink:'#18231d', paper:'#f5f6f2', moss:'#426b50', lime:'#d3ee74', muted:'#748078' }, boxShadow:{ soft:'0 14px 40px rgba(24,35,29,.07)' }, fontFamily:{ sans:['Inter','ui-sans-serif','system-ui'] } } }, plugins: [] };
