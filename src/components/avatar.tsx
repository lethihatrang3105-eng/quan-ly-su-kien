export function Avatar({
  name,
  src,
  className = "h-8 w-8 rounded-full text-sm",
}: {
  name: string;
  src?: string | null;
  className?: string;
}) {
  const base = `shrink-0 overflow-hidden object-cover ${className}`;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className={base} />;
  }
  return (
    <span className={`flex items-center justify-center bg-gradient-to-br from-indigo-600 to-fuchsia-600 font-bold text-white ${base}`}>
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}