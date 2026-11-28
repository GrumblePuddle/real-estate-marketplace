import { Link } from "react-router";
import type { Listing } from "../pages/Listings";
import { House } from "lucide-react";

type Props = {
  listing: Listing;
};

const ListingCard = ({ listing }: Props) => {
  return (
    <Link
      to={`/listings/${listing.id}`}
      className="group overflow-hidden rounded-xl border border-gray-200"
    >
      <div className="h-48 w-full overflow-hidden bg-gray-100">
        {listing.image ? (
          <img
            src={listing.image}
            alt={listing.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            <House size={48} strokeWidth={1.5} />
          </div>
        )}
      </div>

      <div className="p-4">
        <h2 className="font-semibold">{listing.title}</h2>

        <p className="mt-1 text-lg font-bold">
          {listing.price.toLocaleString("sv-SE")} kr
        </p>

        <p className="mt-2 text-sm text-gray-500">
          {listing.rooms} rum · {listing.area} m²
        </p>
      </div>
    </Link>
  );
};

export default ListingCard;
