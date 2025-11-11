import React, { useState, useRef, useEffect } from 'react';

interface ThemeSelectorProps {
    setTheme: (theme: string) => void;
    currentTheme: string;
    themes: Record<string, Record<string, string>>;
}

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ setTheme, currentTheme, themes }) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);
    
    const getThemeName = (name: string): string => {
        switch (name) {
            case 'slate': return 'Mặc Định';
            case 'forest': return 'Rừng Xanh';
            case 'royal': return 'Hoàng Gia';
            case 'ocean': return 'Đại Dương';
            case 'sunset': return 'Hoàng Hôn';
            case 'minty': return 'Bạc Hà';
            case 'sakura': return 'Anh Đào';
            default: return name;
        }
    }


    return (
        <div className="relative" ref={wrapperRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-10 h-10 p-2 rounded-full bg-[var(--color-bg-secondary)] hover:bg-[var(--color-bg-tertiary)] flex items-center justify-center transition-colors"
                aria-label="Chọn giao diện"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-[var(--color-text-primary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-[var(--color-bg-secondary)] border border-[var(--color-border)] rounded-lg shadow-xl z-20 animate-fade-in-up">
                    <p className="p-3 text-sm font-semibold text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">Chọn Giao Diện</p>
                    <div className="p-2 space-y-1">
                        {Object.entries(themes).map(([themeName, themeColors]) => (
                             <button
                                key={themeName}
                                onClick={() => {
                                    setTheme(themeName);
                                    setIsOpen(false);
                                }}
                                className={`w-full text-left flex items-center gap-3 p-2 rounded-md transition-colors ${
                                    currentTheme === themeName
                                        ? 'bg-[var(--color-bg-tertiary)]'
                                        : 'hover:bg-[var(--color-bg-tertiary)]'
                                }`}
                            >
                                <span className="flex items-center gap-1">
                                    <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: themeColors['--color-bg-primary'] }}></span>
                                    <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: themeColors['--color-accent-primary'] }}></span>
                                    <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: themeColors['--color-accent-secondary'] }}></span>
                                </span>
                                <span className="capitalize">{getThemeName(themeName)}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ThemeSelector;