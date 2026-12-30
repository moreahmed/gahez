import React, { useState, useRef } from "react";
import { Icon } from "@iconify/react";

const CODE_LENGTH = 6;

const AuthCodeInput: React.FC<{ onSubmit: (code: string) => void }> = ({ onSubmit }) => {

  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  // Focus next input on input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
    const val = e.target.value;
    if (!/^\d*$/.test(val)) return; // Only digits allowed

    const newCode = [...code];
    newCode[idx] = val.slice(-1);
    setCode(newCode);

    if (val && idx < CODE_LENGTH - 1) {
      inputsRef.current[idx + 1]?.focus();
    }
  };

  // Handle backspace to move focus back
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === "Backspace" && !code[idx] && idx > 0) {
      const prevInput = inputsRef.current[idx - 1];
      prevInput?.focus();
      const newCode = [...code];
      newCode[idx - 1] = "";
      setCode(newCode);
      e.preventDefault();
    }
  };

  return (
    <div className="bg-bg-card border border-border-light rounded-xl shadow p-4 max-w-sm mx-auto">
      <div className="flex flex-col items-center mb-4">

        <div className="flex items-center gap-1">
          <Icon icon="solar:shield-keyhole-minimalistic-linear" className="w-6 h-6 text-primary mb-1" />
          <h1 className="text-lg font-bold text-text-primary mb-1 font-heading">Verification</h1>
        </div>
        
        <p className="text-text-secondary text-center text-sm mb-1">Enter the 6-digit code sent to your device.</p>
      </div>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(code.join(""));
        }}
      >
        <div className="flex justify-center gap-2">
          {code.map((digit, idx) => (
            <input
              key={idx}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(e, idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              ref={(el) => (inputsRef.current[idx] = el)}
              className="w-10 h-12 text-center text-xl font-semibold rounded border border-border-light bg-bg-secondary focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all duration-150 shadow-sm"
              autoComplete="one-time-code"
              style={{ fontFamily: "monospace", letterSpacing: "2px" }}
            />
          ))}
        </div>
        <button
          type="submit"
          disabled={code.some((d) => d === "")}
          className={`w-full py-2 rounded-md text-white font-semibold text-base shadow-sm transition-all duration-150 ${
            code.some((d) => d === "")
              ? "bg-primary/40 cursor-not-allowed"
              : "bg-primary hover:bg-primary-light"
          }`}
        >
          Verify
        </button>
      </form>
    </div>
  );
};

export default AuthCodeInput;
