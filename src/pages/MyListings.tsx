import { Link } from "react-router";
import Navbar from "../components/Navbar";
import ListingCard from "../components/ListingCard";
import { useEffect, useState } from "react";
import type { Listing } from "./Listings";
import { useAuth } from "../context/AuthContext";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase";

const MyListings = () => {
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    let cancelled = false;

    const fetchMyListings = async () => {
      if (authLoading) return;

      setIsLoading(true);
      setErrorMessage("");
      setMyListings([]);

      if (!user) {
        setIsLoading(false);
        return;
      }

      try {
        const listingsQuery = query(
          collection(db, "listings"),
          where("ownerId", "==", user.uid),
        );

        const querySnapshot = await getDocs(listingsQuery);

        if (cancelled) return;

        const listingsData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Listing[];

        setMyListings(listingsData);
      } catch (error) {
        if (!cancelled) {
          console.error(error);
          setErrorMessage("Kunde inte hämta dina annonser.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchMyListings();

    return () => {
      cancelled = true;
    };
  }, [user?.uid, authLoading]);

  const handleDelete = async (listingId: string) => {
    if (!user) return;

    const confirmed = window.confirm(
      "Är du säker på att du vill radera annonsen?",
    );

    if (!confirmed) return;

    setErrorMessage("");

    try {
      await deleteDoc(doc(db, "listings", listingId));

      setMyListings((prevListings) =>
        prevListings.filter((listing) => listing.id !== listingId),
      );
    } catch (error) {
      console.error("Error deleting listing:", error);
      setErrorMessage("Kunde inte radera annonsen.");
    }
  };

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

        {isLoading || authLoading ? (
          <p>Laddar annonser...</p>
        ) : errorMessage ? (
          <p className="text-red-500">{errorMessage}</p>
        ) : !user ? (
          <p className="text-gray-500">
            Du måste vara inloggad för att se dina annonser.
          </p>
        ) : myListings.length === 0 ? (
          <p className="text-gray-500">Du har inga publicerade annonser.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {myListings.map((listing) => (
              <div className="relative">
                <ListingCard listing={listing} />

                <button
                  type="button"
                  onClick={() => handleDelete(listing.id)}
                  className="mt-3 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                >
                  Radera annons
                </button>
                <Link
                  to={`/listings/${listing.id}/edit`}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                  Redigera
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyListings;
