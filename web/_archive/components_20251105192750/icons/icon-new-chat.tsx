interface IconProps {
  className?: string
}

export default function IconNewChat({ className = "w-6 h-6" }: IconProps) {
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
      <path d="M12 5v14M5 12h14" />
      <path d="M21 15a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  )
}
