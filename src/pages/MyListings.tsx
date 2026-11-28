import { Link } from "react-router";
import Navbar from "../components/Navbar";
import ListingCard from "../components/ListingCard";

const MyListings = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Mina annonser</h1>
            <p className="mt-2 text-gray-500">
              Hantera dina publicerade bostäder.
            </p>
          </div>

          <Link
            to="/create-listing"
            className="rounded-lg bg-gray-900 px-5 py-3 font-medium text-white transition hover:bg-gray-700"
          >
            + Skapa annons
          </Link>
        </div>

        {/* Här ska dina annonser visas */}

        {/* Här ska loading, error och tom lista hanteras */}
      </main>
    </div>
  );
};

export default MyListings;
