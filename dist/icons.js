const paths={
play:'M2 2l4 1 13 13-3 3L3 6zM14 21l7-7m-3 4 4 4M15 9l6-6 1-1-1 4-5 5M3 14l7 7m-1-5-6 6m9-9-3 3',
book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M5 9l4 .5M15 9.5l4-.5M5 13l4 .5M15 13.5l4-.5',
gear:'M10 2h4l.6 2.6 2.3 1.2 2.4-.8 2 3.4-1.8 2v3.2l1.8 2-2 3.4-2.4-.8-2.3 1.2L14 22h-4l-.6-2.6-2.3-1.2-2.4.8-2-3.4 1.8-2v-3.2l-1.8-2 2-3.4 2.4.8 2.3-1.2zM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
pad:'M8 6h8q4-1 5 4l1 7q-1 5-5 1l-2-2H9l-2 2q-4 4-5-1l1-7q1-5 5-4M5.5 11h5M8 8.5v5M15 12h.3M18 10h.3',
moon:'M20.9 13.5A9 9 0 0 1 10.5 3.1 9 9 0 1 0 20.9 13.5Z M17 3v5 M14.5 5.5h5',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19',
sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
resume:'M6 3v18l14-9z',x:'M5 5l14 14m0-14L5 19',map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',pause:'M8 4v16M16 4v16',bag:'M4 20V9q0-4 4-4h8q4 0 4 4v11H4zM9 5V2h6v3M4 12h16m-9-1h2v3h-2z',shield:'M12 2L3 6q0 12 9 16 9-4 9-16z'}
export const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
