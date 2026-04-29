import { Menu, Sparkles } from "lucide-react";

interface Props {
  onMenuClick: () => void;
  title?: string;
}

export default function Header({ onMenuClick, title }: Props) {
  return (
    <header className="flex items-center gap-3 px-4 py-3 border-b border-gray-800 bg-gray-950">
      <button onClick={onMenuClick} className="btn-ghost p-2 lg:hidden">
        <Menu className="w-5 h-5" />
      </button>
      <div className="flex items-center gap-2 lg:hidden">
        <Sparkles className="w-5 h-5 text-brand-500" />
        <span className="font-bold">AuraAI</span>
      </div>
      {title && (
        <span className="hidden lg:block text-sm text-gray-400 truncate max-w-md">
          {title}
        </span>
      )}
    </header>
  );
}
