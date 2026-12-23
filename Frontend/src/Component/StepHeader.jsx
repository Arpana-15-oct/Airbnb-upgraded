import { FaArrowLeftLong } from "react-icons/fa6";

// Shared header for the 3-step "list your home" flow
export default function StepHeader({ step, label, onBack }) {
  return (
    <div className="w-full max-w-3xl mx-auto flex items-center justify-between px-4 pt-6 pb-4">
      <button
        type="button"
        onClick={onBack}
        className="w-11 h-11 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors shrink-0"
        aria-label="Back"
      >
        <FaArrowLeftLong className="w-5 h-5 text-white" />
      </button>
      <div className="flex-1 mx-4">
        <div className="text-xs text-gray-500 mb-1">Step {step} of 3 · {label}</div>
        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-red-500 rounded-full transition-all" style={{ width: `${(step / 3) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
