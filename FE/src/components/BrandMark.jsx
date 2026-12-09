export default function BrandMark({ className = 'brand-mark' }) {
  return (
    <span className={className} aria-hidden="true">
      <img className="brand-mark-svg" src="/prep-loop.svg" width="29" height="29" alt="" />
    </span>
  );
}
