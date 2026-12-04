interface SocialButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
}

export function SocialButton({ children, onClick }: SocialButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface-1 px-4 text-[14.5px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink-1 cursor-pointer"
    >
      {children}
    </button>
  );
}
