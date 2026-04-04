type Props = {
  count?: number
  className?: string
}

export default function LoadingSkeleton({
  count = 4,
  className = "h-24",
}: Props) {
  return (
    <div className="space-y-3">
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className={`${className} rounded-xl bg-muted animate-pulse`}
        />
      ))}
    </div>
  )
}