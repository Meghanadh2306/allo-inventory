import { NextResponse } from "next/server";
import { prisma } from "../../../../../src/lib/prisma";

export async function POST(
  req: Request,
  context: {
    params: Promise<{
      id: string;
    }>;
  }
) {
  try {

    const { id } = await context.params;

    const reservation =
      await prisma.reservation.findUnique({
        where: { id },
      });

    if (!reservation) {
      return NextResponse.json(
        {
          error: "Reservation not found",
        },
        {
          status: 404,
        }
      );
    }

    if (
      reservation.status === "RELEASED"
    ) {
      return NextResponse.json(
        {
          error: "Already released",
        },
        {
          status: 400,
        }
      );
    }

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

        if (!inventory) {
          throw new Error(
            "Inventory not found"
          );
        }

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
          where: { id },

          data: {
            status: "RELEASED",
          },
        });
      }
    );

    return NextResponse.json({
      message:
        "Reservation released successfully",
    });

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to release reservation",
      },
      {
        status: 500,
      }
    );
  }
}