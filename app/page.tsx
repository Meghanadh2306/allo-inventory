"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Inventory = {
  warehouseId: string;
  warehouseName: string;
  totalStock: number;
  reservedStock: number;
  availableStock: number;
};

type Product = {
  id: string;
  name: string;
  inventories: Inventory[];
};

export default function Home() {

  const router = useRouter();

  const [products, setProducts] =
    useState<Product[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [reservingId, setReservingId] =
    useState<string | null>(null);

  const [message, setMessage] =
    useState<string | null>(null);

  function showMessage(text: string) {

    setMessage(text);

    setTimeout(() => {
      setMessage(null);
    }, 3000);
  }

  async function fetchProducts() {

    try {

      const res = await fetch(
        "http://localhost:3001/api/products"
      );

      const data = await res.json();

      setProducts(data);

    } catch (error) {

      console.error(error);

      showMessage(
        "Failed to load products"
      );

    } finally {

      setLoading(false);
    }
  }

  async function reserveProduct(
    productId: string,
    warehouseId: string
  ) {

    try {

      setReservingId(warehouseId);

      const res = await fetch(
        "http://localhost:3001/api/reservations",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            productId,
            warehouseId,
            quantity: 1,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {

        showMessage(data.error);

        return;
      }

      showMessage(
        "Reservation created successfully"
      );

      await fetchProducts();

      router.push(
        `/reservation/${data.id}`
      );

    } catch (error) {

      console.error(error);

      showMessage(
        "Something went wrong"
      );

    } finally {

      setReservingId(null);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  if (loading) {

    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-100">

        <div className="text-2xl font-semibold animate-pulse">
          Loading Inventory...
        </div>

      </div>
    );
  }

  if (!products.length) {

    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-100">

        <div className="text-2xl font-semibold">
          No products available
        </div>

      </div>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-100 p-8">

      {message && (

        <div className="fixed top-5 right-5 z-50">

          <div className="rounded-lg bg-black text-white px-4 py-3 shadow-lg">

            <p className="text-sm font-medium">
              {message}
            </p>

          </div>

        </div>

      )}

      <div className="max-w-6xl mx-auto">

        <div className="mb-10">

          <h1 className="text-5xl font-bold text-zinc-900">
            Allo Inventory System
          </h1>

          <p className="text-zinc-600 mt-3 text-lg">
            Multi-Warehouse Reservation Platform
          </p>

        </div>

        <div className="grid gap-8 md:grid-cols-2">

          {products.map((product) => (

            <div
              key={product.id}
              className="rounded-2xl bg-white p-6 shadow-lg border border-zinc-200 transition hover:shadow-xl"
            >

              <div className="flex items-center justify-between mb-6">

                <div>

                  <h2 className="text-2xl font-bold text-zinc-900">
                    {product.name}
                  </h2>

                  <p className="text-sm text-zinc-500 mt-1 break-all">
                    Product ID: {product.id}
                  </p>

                </div>

                <div className="bg-black text-white px-4 py-2 rounded-full text-sm font-semibold">

                  {product.inventories.reduce(
                    (acc, inventory) =>
                      acc +
                      inventory.availableStock,
                    0
                  )}{" "}
                  Units

                </div>

              </div>

              <div className="space-y-4">

                {product.inventories.map(
                  (inventory) => (

                    <div
                      key={
                        inventory.warehouseId
                      }

                      className="rounded-xl border border-zinc-200 p-5 bg-zinc-50"
                    >

                      <div className="flex items-center justify-between">

                        <div>

                          <h3 className="text-lg font-semibold text-zinc-800">

                            {
                              inventory.warehouseName
                            }

                          </h3>

                          <div className="mt-3 space-y-1 text-sm text-zinc-600">

                            <p>
                              Total Stock:{" "}

                              <span className="font-medium">

                                {
                                  inventory.totalStock
                                }

                              </span>

                            </p>

                            <p>
                              Reserved:{" "}

                              <span className="font-medium">

                                {
                                  inventory.reservedStock
                                }

                              </span>

                            </p>

                            <p>
                              Available:{" "}

                              <span className="font-bold text-green-600">

                                {
                                  inventory.availableStock
                                }

                              </span>

                            </p>

                          </div>

                        </div>

                        <button
                          onClick={() =>
                            reserveProduct(
                              product.id,
                              inventory.warehouseId
                            )
                          }

                          disabled={
                            inventory.availableStock ===
                              0 ||
                            reservingId ===
                              inventory.warehouseId
                          }

                          className="rounded-lg bg-black px-5 py-3 text-white font-medium transition hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed"
                        >

                          {reservingId ===
                          inventory.warehouseId
                            ? "Reserving..."
                            : inventory.availableStock ===
                              0
                            ? "Out of Stock"
                            : "Reserve"}

                        </button>

                      </div>

                    </div>
                  )
                )}

              </div>

            </div>
          ))}

        </div>

      </div>

    </main>
  );
}