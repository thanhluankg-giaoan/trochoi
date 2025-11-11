
import React, { useMemo } from 'react';

const Confetti: React.FC = () => {
    const confettiPieces = useMemo(() => {
        const pieces = [];
        const colors = ['#f97316', '#ec4899', '#8b5cf6', '#22c55e', '#06b6d4', '#eab308'];
        for (let i = 0; i < 100; i++) {
            pieces.push({
                id: i,
                style: {
                    left: `${Math.random() * 100}vw`,
                    backgroundColor: colors[Math.floor(Math.random() * colors.length)],
                    animationDuration: `${3 + Math.random() * 4}s`,
                    animationDelay: `${Math.random() * 5}s`,
                    transform: `rotate(${Math.random() * 360}deg)`,
                    opacity: Math.random()
                }
            });
        }
        return pieces;
    }, []);

    return (
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-50">
            {confettiPieces.map(piece => (
                <div key={piece.id} className="confetti" style={piece.style}></div>
            ))}
        </div>
    );
};

export default Confetti;
