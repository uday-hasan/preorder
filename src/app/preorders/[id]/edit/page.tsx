import { notFound } from "next/navigation";
import { PreorderForm } from "@/components/preorders/preorder-form";
import { getPreorderById } from "@/lib/preorders";

export default async function EditPreorderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const preorder = await getPreorderById(id);

  if (!preorder) {
    notFound();
  }

  return (
    <PreorderForm
      mode="edit"
      preorderId={preorder.id}
      initialData={{
        ...preorder,
        startsAt: preorder.startsAt.toISOString(),
        endsAt: preorder.endsAt ? preorder.endsAt.toISOString() : null,
        createdAt: preorder.createdAt.toISOString(),
        updatedAt: preorder.updatedAt.toISOString(),
      }}
    />
  );
}
