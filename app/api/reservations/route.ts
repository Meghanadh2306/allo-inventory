import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../src/lib/prisma";

export async function POST(req: NextRequest) {

  try {

    const body = await req.json();

    const {
      productId,
      warehouseId,
      quantity,
    } = body;

    const result =
      await prisma.$transaction(
        async (tx) => {

          const inventory =
            await tx.inventory.findUnique({
              where: {
                productId_warehouseId: {
                  productId,
                  warehouseId,
                },
              },
            });

          if (!inventory) {

            throw new Error(
              "Inventory not found"
            );
          }

          const availableStock =
            inventory.totalStock -
            inventory.reservedStock;

          if (
            availableStock < quantity
          ) {

            return null;
          }

          const updatedInventory =
            await tx.inventory.updateMany({
              where: {
                id: inventory.id,

                reservedStock: {
                  lte:
                    inventory.totalStock -
                    quantity,
                },
              },

              data: {
                reservedStock: {
                  increment: quantity,
                },
              },
            });

          if (
            updatedInventory.count === 0
          ) {

            return null;
          }

          const expiresAt =
            new Date(
              Date.now() +
                10 * 60 * 1000
            );

          const reservation =
            await tx.reservation.create({
              data: {
                productId,
                warehouseId,
                quantity,
                status: "PENDING",
                expiresAt,
              },
            });

          return reservation;
        }
      );

    if (!result) {

      return NextResponse.json(
        {
          error:
            "Not enough stock",
        },
        {
          status: 409,
        }
      );
    }

    return NextResponse.json(
      result
    );

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to create reservation",
      },
      {
        status: 500,
      }
    );
  }
}