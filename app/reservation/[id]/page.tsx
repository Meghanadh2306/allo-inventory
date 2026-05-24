"use client";

import { useEffect, useState } from "react";

type Reservation = {
  id: string;
  status: string;
  quantity: number;
  expiresAt: string;
};

export default function ReservationPage({
  params,
}: {
  params: Promise<{
    id: string;
  }>;
}) {

  const [reservation,
    setReservation] =
    useState<Reservation | null>(null);

  const [timeLeft,
    setTimeLeft] =
    useState("");

  const [message,
    setMessage] =
    useState("");

  useEffect(() => {

    async function loadReservation() {

      const { id } = await params;

      const res = await fetch(
        `http://localhost:3001/api/reservations/${id}`
      );

      const data = await res.json();

      setReservation(data);
    }

    loadReservation();

  }, [params]);

  useEffect(() => {

    if (!reservation) return;

    const interval = setInterval(() => {

      const diff =
        new Date(
          reservation.expiresAt
        ).getTime() -
        Date.now();

      if (diff <= 0) {

        setTimeLeft(
          "Reservation Expired"
        );

        setReservation((prev) =>
          prev
            ? {
                ...prev,
                status: "RELEASED",
              }
            : null
        );

        clearInterval(interval);

        return;
      }

      const minutes =
        Math.floor(diff / 1000 / 60);

      const seconds =
        Math.floor(
          (diff / 1000) % 60
        );

      setTimeLeft(
        `${minutes}m ${seconds}s`
      );

    }, 1000);

    return () =>
      clearInterval(interval);

  }, [reservation]);

  async function confirmReservation() {

    if (!reservation) return;

    const res = await fetch(
      `http://localhost:3001/api/reservations/${reservation.id}/confirm`,
      {
        method: "POST",
      }
    );

    const data = await res.json();

    if (!res.ok) {

      setMessage(data.error);

      return;
    }

    setMessage(
      "Purchase confirmed successfully"
    );

    setReservation({
      ...reservation,
      status: "CONFIRMED",
    });

    setTimeout(() => {
      window.location.href = "/";
    }, 2000);
  }

  async function cancelReservation() {

    if (!reservation) return;

    const res = await fetch(
      `http://localhost:3001/api/reservations/${reservation.id}/release`,
      {
        method: "POST",
      }
    );

    const data = await res.json();

    if (!res.ok) {

      setMessage(data.error);

      return;
    }

    setMessage(
      "Reservation cancelled"
    );

    setReservation({
      ...reservation,
      status: "RELEASED",
    });

    setTimeout(() => {
      window.location.href = "/";
    }, 2000);
  }

  if (!reservation) {

    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-100">

        <div className="text-2xl font-semibold animate-pulse">
          Loading Reservation...
        </div>

      </div>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-100 p-10">

      <div className="max-w-xl mx-auto bg-white rounded-2xl p-8 shadow-lg border border-zinc-200">

        <h1 className="text-4xl font-bold mb-8 text-zinc-900">
          Checkout
        </h1>

        {message && (

          <div className="mb-6 bg-black text-white p-4 rounded-lg">

            {message}

          </div>

        )}

        <div className="space-y-5">

          <div className="border rounded-lg p-4 bg-zinc-50">

            <p className="text-sm text-zinc-500">
              Reservation ID
            </p>

            <p className="font-medium break-all mt-1">
              {reservation.id}
            </p>

          </div>

          <div className="border rounded-lg p-4 bg-zinc-50">

            <p className="text-sm text-zinc-500">
              Status
            </p>

            <p
              className={`font-bold mt-1 text-lg ${
                reservation.status ===
                "CONFIRMED"
                  ? "text-green-600"
                  : reservation.status ===
                    "RELEASED"
                  ? "text-red-600"
                  : "text-yellow-600"
              }`}
            >

              {reservation.status}

            </p>

          </div>

          <div className="border rounded-lg p-4 bg-zinc-50">

            <p className="text-sm text-zinc-500">
              Quantity
            </p>

            <p className="font-bold mt-1 text-lg">

              {reservation.quantity}

            </p>

          </div>

          <div className="border rounded-lg p-4 bg-zinc-50">

            <p className="text-sm text-zinc-500">
              Time Remaining
            </p>

            <p className="font-bold text-red-600 text-xl mt-1">

              {timeLeft}

            </p>

          </div>

        </div>

        <div className="flex gap-4 mt-10">

          <button
            onClick={
              confirmReservation
            }

            disabled={
              reservation.status !==
              "PENDING"
            }

            className="flex-1 rounded-lg bg-black px-5 py-4 text-white font-medium transition hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >

            Confirm Purchase

          </button>

          <button
            onClick={
              cancelReservation
            }

            disabled={
              reservation.status !==
              "PENDING"
            }

            className="flex-1 rounded-lg bg-red-600 px-5 py-4 text-white font-medium transition hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >

            Cancel

          </button>

        </div>

      </div>

    </main>
  );
}