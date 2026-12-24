import React from 'react';

// Same palette as the logo (public/images/logo/logo.svg): teal orbits, and
// electrons that fade from near-white to light teal with a teal glow.
const ORBIT_COLOR = '#00D4C8';
const ELECTRON_FILL = 'radial-gradient(circle at 35% 35%, #E9FFFD 0%, #7DFFF5 45%, #3CF0E4 100%)';
const ELECTRON_GLOW = '0 0 15px rgba(0, 212, 200, 0.85)';

const ORBITS = [
    { angle: 0, delay: '0s' },
    { angle: 60, delay: '-1s' },
    { angle: 120, delay: '-2s' },
];

const AtomLoader = () => {
    return (
        <div className="relative w-24 h-24 flex items-center justify-center">
            {/* Center Core */}
            <div
                className="w-4 h-4 rounded-full z-10"
                style={{ background: ELECTRON_FILL, boxShadow: ELECTRON_GLOW }}
            ></div>

            <div className="absolute w-full h-full atom-spinner">
                {ORBITS.map(({ angle, delay }) => (
                    <div
                        key={angle}
                        className="absolute top-0 left-0 w-full h-full"
                        style={{ transform: `rotateZ(${angle}deg) rotateX(66deg)`, transformStyle: 'preserve-3d' }}
                    >
                        <div
                            className="absolute w-full h-full border-[3px] rounded-full opacity-80"
                            style={{ borderColor: ORBIT_COLOR }}
                        ></div>
                        <div
                            className="absolute w-full h-full rounded-full"
                            style={{ animation: 'electron-orbit 3s linear infinite', animationDelay: delay }}
                        >
                            <div
                                className="absolute top-[-5px] left-1/2 -translate-x-1/2 w-3 h-3 rounded-full"
                                style={{ transform: 'rotateX(-66deg)', background: ELECTRON_FILL, boxShadow: ELECTRON_GLOW }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AtomLoader;
