import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/prisma";

export async function GET() {

  try {

    const expiredReservations =
      await prisma.reservation.findMany({
        where: {
          status: "PENDING",
          expiresAt: {
            lte: new Date(),
          },
        },
      });

    for (const reservation of expiredReservations) {

      await prisma.$transaction(
        async (tx) => {

          const inventory =
            await tx.inventory.findUnique({
              where: {
                productId_warehouseId: {
                  productId:
                    reservation.productId,

                  warehouseId:
                    reservation.warehouseId,
                },
              },
            });

          if (!inventory) return;

          await tx.inventory.update({
            where: {
              id: inventory.id,
            },

            data: {
              reservedStock: {
                decrement:
                  reservation.quantity,
              },
            },
          });

          await tx.reservation.update({
            where: {
              id: reservation.id,
            },

            data: {
              status: "RELEASED",
            },
          });
        }
      );
    }

    return NextResponse.json({
      message:
        "Expired reservations released",
    });

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to release expired reservations",
      },
      {
        status: 500,
      }
    );
  }
}