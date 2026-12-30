
import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";

export default function InstapayProfile({ instaPayUrl }: { instaPayUrl: string }) {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Simulate QR code generation delay
        const timer = setTimeout(() => setLoading(false), 600);
        return () => clearTimeout(timer);
    }, [instaPayUrl]);

    return (
        <div className="p-6 border border-border-light rounded-lg shadow bg-bg-card max-w-md mx-auto flex flex-col items-center gap-4 min-h-[340px] justify-center">
            <h2 className="text-xl font-bold text-purple-700 mb-2">InstaPay QR</h2>
            {loading ? (
                <div className="flex flex-col items-center justify-center py-12">
                    <svg className="animate-spin h-12 w-12 text-purple-400 mb-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                    </svg>
                    <span className="text-purple-400 text-sm">Generating QR code...</span>
                </div>
            ) : (
                <>
                    <a href={instaPayUrl} target="_blank" rel="noopener noreferrer" className="hover:scale-105 transition-transform">
                        <QRCodeSVG
                            value={instaPayUrl}
                            size={192}
                            bgColor="#faf5ff"
                            fgColor="#7c3aed"
                            level="H"
                            includeMargin={true}
                            style={{ borderRadius: 16, boxShadow: "0 2px 12px #a78bfa33" }}
                        />
                    </a>
                    <p className="text-sm text-gray-600 break-all text-center">{instaPayUrl}</p>
                    <span className="text-xs text-purple-400">Tap the QR to open in app</span>
                </>
            )}
        </div>
    );
}
