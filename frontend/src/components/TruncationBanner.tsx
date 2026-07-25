interface TruncationBannerProps {
  shown: number;
  total: number;
}

function TruncationBanner({ shown, total }: TruncationBannerProps) {
  if (total <= shown) return null;

  return (
    <div className="absolute top-4 right-4 z-1000 rounded bg-white px-3 py-1.5 text-xs text-gray-600 shadow">
      Showing {shown} out of {total} results
    </div>
  );
}

export default TruncationBanner;
