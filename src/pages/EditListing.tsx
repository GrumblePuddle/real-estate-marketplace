import React from "react";
import Navbar from "../components/Navbar";
import { Link } from "react-router";
import { ImagePlus } from "lucide-react";
import { useParams } from "react-router";
import type { Listing } from "./Listings";
import { useEffect } from "react";
import { db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

const EditListing = () => {
  const { id } = useParams<{ id: string }>();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Listing | null>(null);
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  useEffect(() => {
    if (!id) {
      setErrorMessage("Ogiltigt annons-ID.");
      return;
    }
    const fetchListing = async () => {
      try {
        const docRef = doc(db, "listings", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const listingData = {
            id: docSnap.id,
            ...docSnap.data(),
          } as Listing;

          if (listingData.ownerId !== user?.uid) {
            setErrorMessage("Du har inte behörighet att redigera annonsen.");
            return;
          }

          setFormData(listingData);
        } else {
          setErrorMessage("Annonsen kunde inte hittas.");
        }
      } catch (error) {
        console.error("Error fetching listing:", error);
        setErrorMessage("Det gick inte att hämta annonsinformationen.");
      }
    };
    fetchListing();
  }, [id]);

  const updateForm = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage(null);
    const data = new FormData(e.currentTarget);
    const title = String(data.get("title") || "");
    const city = String(data.get("ort") || "");
    const price = Number(data.get("price"));
    const rooms = Number(data.get("rooms"));
    const area = Number(data.get("area"));
    const description = String(data.get("description") || "");
    if (price <= 0 || rooms <= 0 || area <= 0) {
      setErrorMessage("Ange giltiga värden för bostaden.");
      return;
    }
    if (!id) {
      setErrorMessage("Ogiltigt annons-ID.");
      setIsSaving(false);
      return;
    }
    try {
      if (
        !title.trim() ||
        !city.trim() ||
        !Number.isFinite(price) ||
        !Number.isFinite(rooms) ||
        !Number.isFinite(area) ||
        price <= 0 ||
        rooms <= 0 ||
        area <= 0
      ) {
        setErrorMessage("Kontrollera att alla fält innehåller giltiga värden.");
        return;
      }
      if (!formData) {
        setErrorMessage("Annonsinformationen har inte laddats.");
        return;
      }
      const docRef = doc(db, "listings", id);
      await updateDoc(docRef, {
        title,
        city,
        price,
        rooms,
        area,
        description,
      });
      navigate(`/listings/${id}`);
    } catch (error) {
      console.error("Error updating listing:", error);
      setErrorMessage("Det gick inte att uppdatera annonsinformationen.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <p>Laddar annons...</p>;
  }

  if (!formData) {
    return <p>Annonsen kunde inte hittas.</p>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-10">
          <h1 className="mb-3 text-3xl font-bold tracking-tight">
            Redigera annons
          </h1>
          <p className="text-gray-500">
            Fyll i informationen om bostaden du vill sälja.
          </p>
        </div>

        <form
          className="space-y-8 rounded-2xl border border-gray-200 bg-white p-8 shadow-sm"
          onSubmit={updateForm}
        >
          <section className="space-y-5">
            <h2 className="text-lg font-semibold">Bostadsinformation</h2>

            <div>
              <label htmlFor="title" className="mb-2 block text-sm font-medium">
                Titel
              </label>
              <input
                defaultValue={formData?.title || ""}
                id="title"
                name="title"
                type="text"
                placeholder="Ex. Modern villa nära havet"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="city"
                  className="mb-2 block text-sm font-medium"
                >
                  Ort
                </label>
                <input
                  defaultValue={formData?.city || ""}
                  id="city"
                  name="city"
                  type="text"
                  placeholder="Ex. Västervik"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                />
              </div>

              <div>
                <label
                  htmlFor="price"
                  className="mb-2 block text-sm font-medium"
                >
                  Pris (kr)
                </label>
                <input
                  defaultValue={formData?.price || ""}
                  id="price"
                  name="price"
                  type="number"
                  min="1"
                  placeholder="2500000"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                />
              </div>

              <div>
                <label
                  htmlFor="rooms"
                  className="mb-2 block text-sm font-medium"
                >
                  Antal rum
                </label>
                <input
                  defaultValue={formData?.rooms || ""}
                  id="rooms"
                  name="rooms"
                  type="number"
                  min="1"
                  step="0.5"
                  placeholder="4"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                />
              </div>

              <div>
                <label
                  htmlFor="area"
                  className="mb-2 block text-sm font-medium"
                >
                  Boyta (m²)
                </label>
                <input
                  defaultValue={formData?.area || ""}
                  id="area"
                  name="area"
                  type="number"
                  min="1"
                  placeholder="120"
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium"
              >
                Beskrivning
              </label>
              <textarea
                defaultValue={formData?.description || ""}
                id="description"
                name="description"
                rows={5}
                placeholder="Beskriv bostaden, området och vad som gör den speciell..."
                required
                className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-gray-900"
              />
            </div>
          </section>

          <section className="space-y-4 border-t border-gray-200 pt-8">
            <h2 className="text-lg font-semibold">Bostadsbild</h2>

            <label
              htmlFor="image"
              className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-gray-300 px-6 py-12 text-center transition hover:border-gray-500 hover:bg-gray-50"
            >
              <ImagePlus size={32} className="text-gray-400" />
              <span className="text-sm font-medium">
                Klicka för att välja en bild
              </span>
              <span className="text-xs text-gray-400">JPG, PNG eller WebP</span>
            </label>

            <input
              id="image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
            />

            {/* TODO: Visa förhandsvisning av vald bild */}
          </section>

          {errorMessage && (
            <div className="rounded-lg bg-red-100 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-200 pt-6 sm:flex-row">
            <Link
              to="/listings"
              className="rounded-lg border border-gray-300 px-6 py-3 text-center text-sm font-medium transition hover:bg-gray-50"
            >
              Avbryt
            </Link>

            <button
              type="submit"
              disabled={isLoading}
              className="cursor-pointer rounded-lg bg-gray-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Sparar annons..." : "Uppdatera annons"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default EditListing;
