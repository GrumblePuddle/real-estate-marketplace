import { useSearchParams } from "react-router";
import Navbar from "../components/Navbar";
import ListingCard from "../components/ListingCard";

import { useState, type SubmitEvent, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";
import type { Timestamp } from "firebase/firestore";

export type Listing = {
  id: string;
  title: string;
  city: string;
  price: number;
  rooms: number;
  area: number;
  description: string;
  ownerId: string;
  createdAt: Timestamp;
  image?: string;
};

const Listings = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [firestoreListings, setFirestoreListings] = useState<Listing[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const city = searchParams.get("ort") || "";

  const price = searchParams.get("pris") || "";

  const filteredListings = firestoreListings
    .filter((listing) =>
      listing.city.toLowerCase().includes(city.toLowerCase()),
    )
    .filter((listing) => (price ? listing.price <= Number(price) : true));

  useEffect(() => {
    const fetchListingsFromFirestore = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "listings"));
        const listingsData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Listing[];
        setFirestoreListings(listingsData);
        setIsLoading(false);
      } catch (error) {
        setErrorMessage("Ett fel uppstod när bostäderna skulle hämtas.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchListingsFromFirestore();
    // Här kan du lägga till logik för att hämta data från Firestore och uppdatera state
    // Exempel:
    // fetchListingsFromFirestore().then((data) => setFirestoreListings(data));
  }, []);

  const handleSearch = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const search = String(formData.get("ort") || "").trim();
    const maxPrice = String(formData.get("pris") || "").trim();

    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);

      if (search) {
        next.set("ort", search);
      } else {
        next.delete("ort");
      }

      if (maxPrice) {
        next.set("pris", maxPrice);
      } else {
        next.delete("pris");
      }

      return next;
    });
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-12">
        <h1 className="mb-8 text-3xl font-bold">Bostäder till salu</h1>

        <form onSubmit={handleSearch} className="mb-10 flex gap-3">
          <input
            key={`ort-${city}`}
            name="ort"
            type="search"
            defaultValue={city}
            placeholder="Sök ort..."
            className="w-full max-w-md rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-500"
          />

          <input
            key={`price-${price}`}
            name="pris"
            type="number"
            defaultValue={price}
            placeholder="Max pris"
            className="w-full max-w-md rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-500"
          />

          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-gray-900 px-6 py-3 text-white hover:bg-gray-700"
          >
            Sök
          </button>
        </form>

        <p className="mb-6 text-sm text-gray-500">
          {filteredListings.length} bostäder
        </p>

        {isLoading ? (
          <p className="text-gray-500">Laddar bostäder...</p>
        ) : filteredListings.length === 0 ? (
          <p className="text-gray-500">
            {errorMessage || "Inga bostäder matchar din sökning."}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredListings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Listings;
