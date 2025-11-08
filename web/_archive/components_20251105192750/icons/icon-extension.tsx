interface IconProps {
  className?: string
}

export default function IconExtension({ className = "w-6 h-6" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 2v8M2 12h8M14 12h8M12 14v8" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}
